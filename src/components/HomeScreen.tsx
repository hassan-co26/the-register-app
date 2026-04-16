import React from 'react';
import { motion } from 'motion/react';
import { UserPlus, Monitor, ShieldCheck, Globe } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { cn } from '../lib/utils';

export const HomeScreen: React.FC<{ 
  onStart: () => void; 
  onMonitor: () => void; 
  onReception: () => void;
}> = ({ onStart, onMonitor, onReception }) => {
  const { t, language, setLanguage, isRtl } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="p-6 flex justify-between items-center">
        <div className={cn("flex items-center gap-3", isRtl && "flex-row-reverse")}>
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-xl">R</span>
          </div>
          <h1 className="text-xl font-display font-black text-slate-900">{t('appName')}</h1>
        </div>
        <button 
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-600"
        >
          <Globe className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-sm"
        >
          <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">{t('welcome')}</h2>
          <p className="text-slate-500">{t('enterDetails')}</p>
        </motion.div>

        <div className="w-full max-w-sm space-y-4">
          <button
            onClick={onStart}
            className="w-full py-6 bg-brand-600 text-white rounded-[2rem] text-xl font-bold shadow-xl shadow-brand-200 flex items-center justify-center gap-3 active:scale-95 transition-transform"
          >
            <UserPlus className="w-6 h-6" />
            {t('start')}
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onMonitor}
              className="py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold flex flex-col items-center gap-2 shadow-sm active:scale-95 transition-transform"
            >
              <Monitor className="w-6 h-6" />
              <span className="text-sm">{t('monitorTitle')}</span>
            </button>
            <button
              onClick={onReception}
              className="py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold flex flex-col items-center gap-2 shadow-sm active:scale-95 transition-transform"
            >
              <ShieldCheck className="w-6 h-6" />
              <span className="text-sm">{t('receptionTitle')}</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="p-8 text-center text-slate-400 text-sm">
        {t('branch')}
      </footer>
    </div>
  );
};
