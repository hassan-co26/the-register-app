import React from 'react';
import { motion } from 'motion/react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export const LanguageSelection: React.FC<{ onSelect: () => void }> = ({ onSelect }) => {
  const { setLanguage, t } = useLanguage();

  const handleSelect = (lang: 'en' | 'ar') => {
    setLanguage(lang);
    onSelect();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center mb-8 text-brand-600">
        <Globe className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-display font-bold text-slate-900 mb-12">{t('selectLanguage')}</h2>
      
      <div className="grid grid-cols-1 gap-4 w-full max-w-xs">
        <button
          onClick={() => handleSelect('ar')}
          className="w-full py-6 bg-white border-2 border-slate-100 rounded-3xl text-2xl font-display font-bold text-slate-900 hover:border-brand-500 hover:bg-brand-50 transition-all shadow-sm"
        >
          العربية
        </button>
        <button
          onClick={() => handleSelect('en')}
          className="w-full py-6 bg-white border-2 border-slate-100 rounded-3xl text-2xl font-display font-bold text-slate-900 hover:border-brand-500 hover:bg-brand-50 transition-all shadow-sm"
        >
          English
        </button>
      </div>
    </div>
  );
};
