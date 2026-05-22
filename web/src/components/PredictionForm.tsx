"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { Loader2, Search, Car, AlertTriangle, CheckCircle2, LogIn } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface UniqueValues {
  [key: string]: (string | number)[];
}

interface PredictionResponse {
  fraud_found: number;
  probability: number;
}

interface PredictionFormProps {
  onResult: (isFraud: boolean, prob: number) => void;
  onVehicleChange: (type: string, make: string) => void;
  isLoggedIn: boolean;
  token?: string;
  onOpenAuth?: (type: "signin" | "signup") => void;
}

export function PredictionForm({ onResult, onVehicleChange, isLoggedIn, token, onOpenAuth }: PredictionFormProps) {
  const [uniqueValues, setUniqueValues] = useState<UniqueValues | null>(null);
  const [formData, setFormData] = useState<any>({
    Make: "Honda",
    VehicleCategory: "Sport",
    VehiclePrice: "more than 69000",
    AgeOfVehicle: "3 years",
    BasePolicy: "Liability",
    PolicyType: "Sport - Liability",
    Deductible: 300,
    Age: 21,
    Sex: "Female",
    MaritalStatus: "Single",
    AgeOfPolicyHolder: "26 to 30",
    DriverRating: 1,
    AccidentArea: "Urban",
    Fault: "Policy Holder",
    DayOfWeek: "Wednesday",
    Month: "Dec",
    DayOfWeekClaimed: "Tuesday",
    MonthClaimed: "Jan",
    WeekOfMonth: 5,
    WeekOfMonthClaimed: 1,
    PoliceReportFiled: "No",
    WitnessPresent: "No",
    AgentType: "External",
    PastNumberOfClaims: "none",
    NumberOfSuppliments: "none",
    AddressChange_Claim: "1 year",
    Days_Policy_Accident: "more than 30",
    Days_Policy_Claim: "more than 30"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUniqueValues = async () => {
      try {
        const response = await axios.get("http://localhost:8000/unique-values");
        setUniqueValues(response.data);
      } catch (err) {
        console.error("Failed to fetch unique values", err);
      }
    };
    fetchUniqueValues();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === "number" ? Number(value) : value;
    
    setFormData((prev: any) => ({
      ...prev,
      [name]: newValue
    }));

    // Notify parent during the event handler
    if (name === "Make" || name === "VehicleCategory") {
      const nextMake = name === "Make" ? (newValue as string) : formData.Make;
      const nextCategory = name === "VehicleCategory" ? (newValue as string) : formData.VehicleCategory;
      onVehicleChange(nextCategory, nextMake);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post<PredictionResponse>(
        "http://localhost:8000/predict", 
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      onResult(response.data.fraud_found === 1, response.data.probability);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError("Your session has expired. Please sign in again.");
      } else {
        setError(err.response?.data?.detail || "An error occurred during prediction.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!uniqueValues) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Initializing FraudGuard AI engine...</p>
      </div>
    );
  }

  const sections = [
    {
      title: "Vehicle Details",
      icon: <Car className="w-5 h-5" />,
      fields: ["Make", "VehicleCategory", "VehiclePrice", "AgeOfVehicle"]
    },
    {
      title: "Policy Details",
      icon: <Search className="w-5 h-5" />,
      fields: ["BasePolicy", "PolicyType", "Deductible", "AgeOfPolicyHolder", "PastNumberOfClaims"]
    },
    {
      title: "Driver Details",
      icon: <Search className="w-5 h-5" />,
      fields: ["Age", "Sex", "MaritalStatus", "DriverRating"]
    },
    {
      title: "Accident Details",
      icon: <AlertTriangle className="w-5 h-5" />,
      fields: ["AccidentArea", "Fault", "DayOfWeek", "Month", "DayOfWeekClaimed", "MonthClaimed", "WeekOfMonth", "WeekOfMonthClaimed"]
    },
    {
      title: "Other Info",
      icon: <CheckCircle2 className="w-5 h-5" />,
      fields: ["PoliceReportFiled", "WitnessPresent", "AgentType", "NumberOfSuppliments", "AddressChange_Claim", "Days_Policy_Accident", "Days_Policy_Claim"]
    }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {sections.map((section) => (
          <div key={section.title} className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-slate-100">
              <span className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                {section.icon}
              </span>
              {section.title}
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {section.fields.map((field) => (
                <div key={field} className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {field.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  {uniqueValues[field] ? (
                    <select
                      name={field}
                      value={formData[field]}
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-transparent rounded-lg p-2.5 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-700 transition-all outline-none"
                    >
                      {uniqueValues[field].map((val) => (
                        <option key={val} value={val}>{val}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      name={field}
                      value={formData[field]}
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-transparent rounded-lg p-2.5 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-700 transition-all outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pt-4">
        {!isLoggedIn ? (
          <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
            <LogIn className="w-8 h-8 text-blue-600 mx-auto mb-3 opacity-50" />
            <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Prediction Restricted</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Please sign in to your account to use the AI Fraud Detection engine.</p>
            <button
              type="button"
              onClick={() => onOpenAuth?.("signin")}
              className="bg-blue-600 text-white px-8 py-3 rounded-full font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 mb-4 inline-flex items-center gap-2"
            >
              <LogIn size={18} />
              Sign In Now
            </button>
            <div className="flex justify-center gap-3 text-xs font-black uppercase tracking-widest text-blue-600">
              <span>Secure Access</span>
              <span>•</span>
              <span>AI Engine Lock</span>
            </div>
          </div>
        ) : (
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black py-4 px-6 rounded-xl shadow-lg shadow-blue-500/30 transform active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Analyzing patterns...
              </>
            ) : (
              <>
                Check for Fraud
                <Search className="w-5 h-5" />
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
