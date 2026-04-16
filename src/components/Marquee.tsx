import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../LanguageContext';

export const Marquee: React.FC = () => {
  const { language } = useLanguage();
  
  const text = language === 'ar' 
    ? "صلي علي محمد • نرحب بكم في مستشفانا ونتمنى لكم الشفاء العاجل"
    : "Salli Ala Muhammad • Welcome to our hospital, we wish you a speedy recovery";

  return (
    <div className="bg-pink-600 py-3 overflow-hidden whitespace-nowrap relative z-50 shadow-md">
      <motion.div
        animate={{ x: [0, -1500] }}
        transition={{
          duration: 30, // Normal speed
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop"
        }}
        className="inline-block"
      >
        <span className="text-white font-bold text-2xl px-20 uppercase tracking-widest">
          {text}
        </span>
        <span className="text-white font-bold text-2xl px-20 uppercase tracking-widest">
          {text}
        </span>
        <span className="text-white font-bold text-2xl px-20 uppercase tracking-widest">
          {text}
        </span>
      </motion.div>
    </div>
  );
};
