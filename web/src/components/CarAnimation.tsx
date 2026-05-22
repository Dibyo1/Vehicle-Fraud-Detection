"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

// --- Sub-components for Car parts ---

const Wheel = ({ isRotating }: { isRotating: boolean }) => (
  <motion.div 
    animate={isRotating ? { rotate: 360 } : {}}
    transition={isRotating ? { repeat: Infinity, duration: 0.6, ease: "linear" } : {}}
    className="w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-700 relative overflow-hidden flex items-center justify-center shadow-lg"
  >
    <div className="absolute w-full h-1 bg-slate-400 opacity-50" />
    <div className="absolute h-full w-1 bg-slate-400 opacity-50" />
    <div className="w-3 h-3 rounded-full bg-slate-300 z-10 border border-slate-500" />
  </motion.div>
);

const SedanBody = ({ color, make }: { color: string, make?: string }) => (
  <div className="relative group">
    {/* Car body */}
    <div className={`w-48 h-12 ${color} rounded-t-3xl relative shadow-md transition-colors duration-700`}>
      {/* Windows */}
      <div className="absolute top-1 left-6 w-14 h-8 bg-blue-200/50 rounded-tl-xl border-t border-l border-white/30" />
      <div className="absolute top-1 right-12 w-16 h-8 bg-blue-200/50 rounded-tr-xl border-t border-r border-white/30" />
      
      {/* Headlight */}
      <div className="absolute top-4 right-0 w-4 h-5 bg-yellow-200 rounded-l-md shadow-[0_0_15px_rgba(253,224,71,0.9)]" />
      
      {/* Tail light */}
      <div className="absolute top-4 left-0 w-3 h-5 bg-red-500 rounded-r-md shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
      
      {/* Door handles */}
      <div className="absolute top-7 left-1/3 w-5 h-1.5 bg-slate-800/30 rounded-full" />
      <div className="absolute top-7 left-2/3 w-5 h-1.5 bg-slate-800/30 rounded-full" />
      
      {/* Brand logo (simplified) */}
      <div className="absolute top-8 right-8 flex items-center justify-center scale-75 opacity-60">
        {make?.toLowerCase() === 'mercedes' && (
          <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
            <div className="w-0.5 h-full bg-white absolute rotate-0" />
            <div className="w-0.5 h-full bg-white absolute rotate-[120deg]" />
            <div className="w-0.5 h-full bg-white absolute rotate-[240deg]" />
          </div>
        )}
        {make?.toLowerCase() === 'bmw' && (
          <div className="w-5 h-5 rounded-full border-2 border-white bg-blue-600 overflow-hidden relative">
            <div className="absolute inset-0 bg-white w-1/2 h-1/2" />
            <div className="absolute bottom-0 right-0 bg-white w-1/2 h-1/2" />
          </div>
        )}
      </div>
    </div>
    {/* Cabin */}
    <div className={`absolute -top-10 left-8 w-28 h-12 ${color} rounded-t-[50px] border-b-0 -z-10 transition-colors duration-700`} />
  </div>
);

const SUVBody = ({ color, make }: { color: string, make?: string }) => (
  <div className="relative">
    <div className={`w-52 h-20 ${color} rounded-t-2xl relative shadow-lg transition-colors duration-700`}>
      <div className="absolute top-3 left-6 w-16 h-12 bg-blue-200/50 rounded-tl-lg border-t border-l border-white/30" />
      <div className="absolute top-3 right-14 w-18 h-12 bg-blue-200/50 rounded-tr-lg border-t border-r border-white/30" />
      <div className="absolute top-6 right-0 w-5 h-8 bg-yellow-200 rounded-l-lg shadow-xl" />
      <div className="absolute top-6 left-0 w-4 h-8 bg-red-500 rounded-r-lg shadow-xl" />
      {/* Roof rack */}
      <div className="absolute -top-3 left-12 w-28 h-3 bg-slate-800/50 rounded-full flex gap-4 px-4 items-center">
        <div className="w-full h-1 bg-slate-800/80 rounded-full" />
      </div>
      {/* Brand logo (simplified) */}
      <div className="absolute top-12 right-12 flex items-center justify-center scale-75 opacity-60">
        {make?.toLowerCase() === 'mercedes' && (
          <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
            <div className="w-0.5 h-full bg-white absolute rotate-0" />
            <div className="w-0.5 h-full bg-white absolute rotate-[120deg]" />
            <div className="w-0.5 h-full bg-white absolute rotate-[240deg]" />
          </div>
        )}
        {make?.toLowerCase() === 'bmw' && (
          <div className="w-5 h-5 rounded-full border-2 border-white bg-blue-600 overflow-hidden relative">
            <div className="absolute inset-0 bg-white w-1/2 h-1/2" />
            <div className="absolute bottom-0 right-0 bg-white w-1/2 h-1/2" />
          </div>
        )}
      </div>
    </div>
  </div>
);

const SportsBody = ({ color, make }: { color: string, make?: string }) => (
  <div className="relative">
    <div className={`w-56 h-10 ${color} rounded-t-full relative shadow-md transform skew-x-[-10deg] transition-colors duration-700`}>
      <div className="absolute top-1 left-16 w-16 h-6 bg-blue-200/60 rounded-tl-full transform skew-x-[20deg] border-t border-white/40" />
      <div className="absolute top-5 right-0 w-8 h-4 bg-yellow-300 rounded-l-full shadow-2xl" />
      <div className="absolute top-5 left-0 w-3 h-4 bg-red-600 rounded-r-sm" />
      {/* Spoiler */}
      <div className="absolute -top-6 left-2 w-14 h-2 bg-slate-800 rounded-full shadow-lg" />
      <div className="absolute -top-6 left-4 w-1.5 h-6 bg-slate-800" />
      <div className="absolute -top-6 left-12 w-1.5 h-6 bg-slate-800" />
      
      {/* Brand logo (simplified) */}
      <div className="absolute top-6 right-16 flex items-center justify-center scale-75 opacity-60">
        {make?.toLowerCase() === 'mercedes' && (
          <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
            <div className="w-0.5 h-full bg-white absolute rotate-0" />
            <div className="w-0.5 h-full bg-white absolute rotate-[120deg]" />
            <div className="w-0.5 h-full bg-white absolute rotate-[240deg]" />
          </div>
        )}
        {make?.toLowerCase() === 'bmw' && (
          <div className="w-5 h-5 rounded-full border-2 border-white bg-blue-600 overflow-hidden relative">
            <div className="absolute inset-0 bg-white w-1/2 h-1/2" />
            <div className="absolute bottom-0 right-0 bg-white w-1/2 h-1/2" />
          </div>
        )}
      </div>
    </div>
  </div>
);

const ATVBody = ({ color }: { color: string }) => (
  <div className="relative">
    <div className={`w-32 h-14 ${color} rounded-xl relative shadow-lg border-b-8 border-slate-900 transition-colors duration-700`}>
      <div className="absolute -top-10 left-10 w-2.5 h-12 bg-slate-800 rounded-full rotate-[15deg] border-t-8 border-slate-700" /> {/* Handlebar */}
      <div className="absolute -top-12 left-5 w-14 h-3 bg-slate-800 rounded-full shadow-md" /> {/* Handlebar top */}
      <div className="absolute top-3 right-0 w-5 h-5 bg-yellow-200 rounded-full shadow-lg border-2 border-white/30" />
      <div className="absolute top-3 left-0 w-3 h-5 bg-red-500 rounded-full shadow-lg" />
      {/* Engine area */}
      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-8 bg-slate-800 rounded-b-xl border-x-4 border-slate-700" />
    </div>
  </div>
);

  export function CarAnimation({ isFraud, vehicleType, make }: { isFraud: boolean | null, vehicleType?: string, make?: string }) {
    const [isDriving, setIsDriving] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
  
    useEffect(() => {
      setIsMounted(true);
      if (isFraud !== null) {
        setIsDriving(false);
      } else {
        setIsDriving(true);
      }
    }, [isFraud]);

  const getBody = () => {
    const type = vehicleType?.toLowerCase() || "";
    const lowerMake = make?.toLowerCase() || "";
    
    let color = "bg-blue-600";
    if (isFraud === true) color = "bg-red-600";
    else if (isFraud === false) color = "bg-green-600";
    else {
      if (lowerMake === 'mercedes') color = "bg-slate-400";
      else if (lowerMake === 'bmw') color = "bg-blue-800";
      else if (type.includes('sport')) color = "bg-yellow-500";
      else if (type.includes('utility') || type.includes('suv')) color = "bg-indigo-700";
    }

    if (type.includes('atv') || type.includes('motorcycle') || type.includes('bike')) return <ATVBody color={color} />;
    if (type.includes('utility') || type.includes('suv')) return <SUVBody color={color} make={make} />;
    if (type.includes('sport')) return <SportsBody color={color} make={make} />;
    return <SedanBody color={color} make={make} />;
  };

  return (
    <div className="relative w-full h-[400px] flex flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-blue-400 via-blue-200 to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-950 rounded-[40px] mb-8 border-b-[12px] border-slate-300 dark:border-slate-900 shadow-2xl transition-all duration-1000 group/container">
      
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 opacity-40">
        {/* Mountains */}
        <div className="absolute bottom-32 w-full flex gap-0">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ x: isDriving ? [0, -400] : 0 }}
              transition={{ repeat: Infinity, duration: 20, ease: "linear", delay: i * -4 }}
              className="min-w-[400px] h-64 bg-slate-300 dark:bg-slate-800 rounded-t-full relative -bottom-20"
              style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }}
            />
          ))}
        </div>
      </div>

      {/* Sun/Glow */}
      <div className="absolute top-12 right-20 w-32 h-32 bg-yellow-100 rounded-full blur-[60px] opacity-40 dark:opacity-20" />

      {/* Parallax Trees */}
      <div className="absolute bottom-24 w-full flex justify-around pointer-events-none opacity-60">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ x: isDriving ? [800, -1200] : 0 }}
            transition={{ repeat: Infinity, duration: 4, ease: "linear", delay: i * 0.8 }}
            className="flex flex-col items-center z-10"
          >
            <div className="w-12 h-12 bg-green-700 rounded-full shadow-lg" />
            <div className="w-3 h-8 bg-amber-950 rounded-sm" />
          </motion.div>
        ))}
      </div>

      {/* The Car Group */}
      <motion.div
        animate={{
          y: isDriving ? [0, -6, 0] : 0,
          rotate: isDriving ? [0, -1.5, 0, 1.5, 0] : 0,
          scale: isFraud !== null ? 1.25 : 1.1,
          transition: {
            y: { repeat: Infinity, duration: 0.12, ease: "easeInOut" },
            rotate: { repeat: Infinity, duration: 0.25, ease: "easeInOut" },
            scale: { duration: 0.6, type: "spring", bounce: 0.4 }
          }
        }}
        className="relative z-30 mb-12 flex flex-col items-center"
      >
        {/* Ground Shadow */}
        <motion.div 
          animate={{ scaleX: isDriving ? [1, 1.05, 1] : 1 }}
          transition={{ repeat: Infinity, duration: 0.25 }}
          className="absolute -bottom-4 left-4 right-4 h-3 bg-black/20 rounded-full blur-xl -z-10" 
        />
        
        {/* Body */}
        {getBody()}

        {/* Wheels */}
        <div className="absolute -bottom-5 left-4">
          <Wheel isRotating={isDriving} />
        </div>
        <div className="absolute -bottom-5 right-10">
          <Wheel isRotating={isDriving} />
        </div>

        {/* Status Bubble */}
        <AnimatePresence mode="wait">
          {isFraud !== null && (
            <motion.div 
              initial={{ scale: 0, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: "spring", damping: 12 }}
              className="absolute -top-24 left-1/2 -translate-x-1/2 flex flex-col items-center z-50 pointer-events-none"
            >
              <div className={`
                px-6 py-4 rounded-[24px] shadow-2xl border-4 border-white dark:border-slate-800 flex items-center gap-4
                ${isFraud ? "bg-red-500 text-white" : "bg-green-500 text-white"}
              `}>
                <div className="bg-white/20 p-2 rounded-xl">
                  {isFraud ? <ShieldAlert size={32} /> : <ShieldCheck size={32} />}
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-lg leading-tight uppercase tracking-tighter">
                    {isFraud ? "FRAUD DETECTED" : "CLAIM VERIFIED"}
                  </span>
                  <span className="text-xs font-bold opacity-80">
                    {isFraud ? "HIGH RISK PROFILE" : "SECURE TRANSACTION"}
                  </span>
                </div>
              </div>
              <div className={`w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[15px] ${isFraud ? "border-t-red-500" : "border-t-green-500"}`} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Road Background */}
      <div className="w-full h-24 bg-slate-800 relative z-20 flex items-center overflow-hidden border-t-8 border-slate-700/50">
        <div className="absolute w-full flex justify-around">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ x: isDriving ? [0, -400] : 0 }}
              transition={{ repeat: Infinity, duration: 0.35, ease: "linear" }}
              className="w-20 h-3 bg-yellow-400/80 rounded-full shadow-[0_0_10px_rgba(250,204,21,0.4)]"
            />
          ))}
        </div>
      </div>

      {/* Front Road Detail */}
      <div className="absolute bottom-0 w-full h-4 bg-slate-900/50 z-30 backdrop-blur-sm" />

      {/* Loading/Scanning Overlay */}
      <AnimatePresence>
        {isDriving && isFraud === null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 pointer-events-none"
          >
            {/* Speed Particles */}
            {isMounted && [...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ x: 1200, y: Math.random() * 400, opacity: 0 }}
                animate={{ x: -200, opacity: [0, 0.5, 0] }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 0.5 + Math.random(), 
                  delay: Math.random() * 2,
                  ease: "linear" 
                }}
                className="absolute w-20 h-0.5 bg-white/40 rounded-full blur-[1px]"
              />
            ))}
            {/* Scan beam */}
            <motion.div 
              animate={{ x: [-200, 1200] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="h-full w-40 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent skew-x-[30deg]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
