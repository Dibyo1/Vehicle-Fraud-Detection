"use client";

  import { useState, useEffect, useCallback } from "react";
  import { PredictionForm } from "@/components/PredictionForm";
import { CarAnimation } from "@/components/CarAnimation";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ShieldAlert, Info, LogIn, UserPlus, LogOut, User } from "lucide-react";
import { AuthModal } from "@/components/AuthModal";

export default function Home() {
  const [result, setResult] = useState<{ isFraud: boolean, probability: number } | null>(null);
  const [vehicleType, setVehicleType] = useState<string>("Sport");
  const [make, setMake] = useState<string>("Honda");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authType, setAuthType] = useState<"signin" | "signup">("signin");
  const [currentUser, setCurrentUser] = useState<{ username: string, token: string } | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Initialize auth from localStorage
  useEffect(() => {
    setIsMounted(true);
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem("user");
      }
    }
  }, []);

  const handleResult = (isFraud: boolean, probability: number) => {
    setResult({ isFraud, probability });
  };

  const handleVehicleChange = useCallback((type: string, make: string) => {
    setVehicleType(type);
    setMake(make);
  }, []);

  const handleAuthSuccess = (token: string, username: string) => {
    const user = { token, username };
    setCurrentUser(user);
    localStorage.setItem("user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("user");
  };

  const openAuth = (type: "signin" | "signup") => {
    setAuthType(type);
    setIsAuthModalOpen(true);
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-500 pb-20">
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        type={authType}
        onSuccess={handleAuthSuccess}
      />
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/30">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              FRAUD<span className="text-slate-900 dark:text-white">GUARD</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-500">
            {!currentUser ? (
              <>
                <button 
                  onClick={() => openAuth("signin")}
                  className="hover:text-blue-600 transition-colors flex items-center gap-2"
                >
                  <LogIn size={18} />
                  Sign In
                </button>
                <button 
                  onClick={() => openAuth("signup")}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-full hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
                >
                  <UserPlus size={18} />
                  Sign Up
                </button>
              </>
            ) : (
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-900 dark:text-white font-bold border border-slate-200 dark:border-slate-700">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-[10px] text-white">
                    {currentUser.username[0].toUpperCase()}
                  </div>
                  {currentUser.username}
                </div>
                <button 
                  onClick={handleLogout}
                  className="hover:text-red-500 transition-colors flex items-center gap-2"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 pt-12">
        {/* Hero Section */}
        <div className="text-center mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-bold border border-blue-100 dark:border-blue-800"
          >
            <Info size={16} />
            AI-Powered Vehicle Fraud Detection
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight"
          >
            Detect Fraud <br />
            <span className="text-blue-600">Instantly.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg text-slate-500 dark:text-slate-400"
          >
            Our advanced machine learning model analyzes policy details, accident reports, and historical data to identify potential insurance fraud with high accuracy.
          </motion.p>
        </div>

        {/* Animation Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <CarAnimation 
            isFraud={result?.isFraud ?? null} 
            vehicleType={vehicleType} 
            make={make} 
          />
        </motion.div>

        {/* Prediction Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-12 overflow-hidden"
            >
              <div className={`p-8 rounded-2xl border-2 flex flex-col md:flex-row items-center gap-6 ${
                result.isFraud 
                  ? "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30" 
                  : "bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-900/30"
              }`}>
                <div className={`p-4 rounded-full ${result.isFraud ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                  {result.isFraud ? <ShieldAlert size={40} /> : <ShieldCheck size={40} />}
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className={`text-2xl font-black ${result.isFraud ? "text-red-900 dark:text-red-400" : "text-green-900 dark:text-green-400"}`}>
                    {result.isFraud ? "Potential Fraud Detected" : "Low Risk - Claim Verified"}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 font-medium mt-1">
                    Confidence Level: <span className="font-bold">{(result.probability * 100).toFixed(2)}%</span>
                  </p>
                </div>
                <button 
                  onClick={() => setResult(null)}
                  className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-6 py-2.5 rounded-xl font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Clear Results
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Section */}
        <PredictionForm 
          onResult={handleResult} 
          onVehicleChange={handleVehicleChange} 
          isLoggedIn={!!currentUser}
          token={currentUser?.token}
          onOpenAuth={openAuth}
        />

        {/* Footer info */}
        <div className="mt-20 text-center text-slate-400 dark:text-slate-600 text-sm">
          <p>© 2026 FraudGuard AI. Built with Next.js and FastAPI.</p>
        </div>
      </div>
    </main>
  );
}
