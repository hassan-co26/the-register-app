import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Hospital } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export const SplashScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { t } = useLanguage();

  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-brand-600 flex flex-col items-center justify-center text-white z-50">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-6"
      >
        <Hospital className="w-12 h-12" />
      </motion.div>
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="text-4xl font-display font-black tracking-tight"
      >
        {t('appName')}
      </motion.h1>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: 120 }}
        transition={{ delay: 0.8, duration: 1.5 }}
        className="h-1 bg-white/30 rounded-full mt-8 overflow-hidden"
      >
        <motion.div
          animate={{ x: [-120, 120] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-full h-full bg-white"
        />
      </motion.div>
    </div>
  );
};
