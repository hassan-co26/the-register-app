import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Clock, Users, MapPin, User, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { PatientTicket } from '../types';
import { cn } from '../lib/utils';

export const TicketScreen: React.FC<{ 
  ticket: PatientTicket;
  onBack: () => void;
}> = ({ ticket, onBack }) => {
  const { t, language, isRtl } = useLanguage();

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col font-sans">
      <header className="p-6 flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft className={cn("w-6 h-6", isRtl && "rotate-180")} />
        </button>
        <h2 className="text-xl font-display font-bold text-slate-900">{t('ticketTitle')}</h2>
      </header>

      <main className="flex-1 p-6 flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-sm bg-white rounded-[3rem] shadow-2xl shadow-brand-200/50 overflow-hidden border border-brand-100"
        >
          <div className="bg-brand-600 p-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10" />
            </div>
            <p className="text-brand-100 font-medium uppercase tracking-widest text-sm mb-2">{t('ticketTitle')}</p>
            <h1 className="text-7xl font-display font-black tracking-tighter tabular-nums">
              {ticket.ticketNumber}
            </h1>
          </div>

          <div className="p-8 space-y-6">
            <div className={cn("grid grid-cols-2 gap-6", isRtl && "flex-row-reverse")}>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <User className="w-3 h-3" /> {t('doctor')}
                </p>
                <p className="text-lg font-bold text-slate-900">{ticket.doctorName[language]}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {t('room')}
                </p>
                <p className="text-lg font-bold text-slate-900">{ticket.roomNumber}</p>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            <div className={cn("grid grid-cols-2 gap-6", isRtl && "flex-row-reverse")}>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {t('waitTime')}
                </p>
                <p className="text-lg font-bold text-brand-600">{ticket.estimatedWaitMinutes} {t('minutes')}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3 h-3" /> {t('patientsAhead')}
                </p>
                <p className="text-lg font-bold text-slate-900">{ticket.patientsAhead}</p>
              </div>
            </div>

            <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
              <p className="text-sm font-medium text-slate-600">
                {t('confirmAtReception')}
              </p>
            </div>
          </div>
        </motion.div>

        <button
          onClick={onBack}
          className="mt-12 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold active:scale-95 transition-transform"
        >
          {t('backToHome')}
        </button>
      </main>
    </div>
  );
};
