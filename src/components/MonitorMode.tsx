import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Monitor, Clock, Users, ArrowLeft, Volume2 } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { PatientTicket } from '../types';
import { cn } from '../lib/utils';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const MonitorMode: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t, language, isRtl } = useLanguage();
  const [callingTickets, setCallingTickets] = useState<PatientTicket[]>([]);
  const [waitingTickets, setWaitingTickets] = useState<PatientTicket[]>([]);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const qCalling = query(
      collection(db, 'tickets'),
      where('status', '==', 'calling')
    );

    const qWaiting = query(
      collection(db, 'tickets'),
      where('status', '==', 'waiting')
    );

    const unsubCalling = onSnapshot(qCalling, (snapshot) => {
      const tickets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PatientTicket));
      const sorted = [...tickets].sort((a, b) => {
        const timeA = a.calledAt?.seconds || 0;
        const timeB = b.calledAt?.seconds || 0;
        return timeB - timeA;
      });
      setCallingTickets(sorted.slice(0, 3));
    });

    const unsubWaiting = onSnapshot(qWaiting, (snapshot) => {
      const tickets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PatientTicket));
      // Sort in memory: Priority first, then by creation time
      const sorted = [...tickets].sort((a, b) => {
        if (a.priority && !b.priority) return -1;
        if (!a.priority && b.priority) return 1;
        
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeA - timeB;
      });
      setWaitingTickets(sorted.slice(0, 10));
    });

    return () => {
      unsubCalling();
      unsubWaiting();
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans overflow-hidden">
      <header className="p-6 flex justify-between items-center border-b border-slate-100">
        <div className={cn("flex items-center gap-6", isRtl && "flex-row-reverse")}>
          <button onClick={onBack} className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl transition-colors">
            <ArrowLeft className={cn("w-6 h-6", isRtl && "rotate-180")} />
          </button>
          <div className={cn("flex items-center gap-4", isRtl && "flex-row-reverse")}>
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white">
              <Monitor className="w-6 h-6" />
            </div>
            <div className={isRtl ? "text-right" : "text-left"}>
              <h1 className="text-xl font-display font-black tracking-tight text-slate-900">{t('appName')}</h1>
              <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">{t('monitorTitle')}</p>
            </div>
          </div>
        </div>
        
        <div className={cn("flex items-center gap-8", isRtl && "flex-row-reverse")}>
          <div className={cn("flex items-center gap-3 text-slate-500", isRtl && "flex-row-reverse")}>
            <Clock className="w-5 h-5" />
            <span className="text-xl font-display font-bold tabular-nums">
              {time.toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </header>

      <main className={cn("flex-1 grid grid-cols-1 lg:grid-cols-3 gap-0", isRtl && "lg:flex lg:flex-row-reverse")}>
        {/* Serving Section */}
        <div className="lg:col-span-2 p-10 flex flex-col justify-center bg-white">
          <div className={cn("flex items-center gap-4 mb-10", isRtl && "flex-row-reverse")}>
            <Volume2 className="w-10 h-10 text-brand-600 animate-pulse" />
            <h2 className="text-3xl font-display font-black text-brand-600 uppercase tracking-widest">{t('nowServing')}</h2>
          </div>

          <div className="space-y-8">
            <AnimatePresence mode="popLayout">
              {callingTickets.length > 0 ? (
                callingTickets.map((ticket, index) => (
                  <motion.div
                    key={ticket.id}
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, x: 50 }}
                    className={cn(
                      "bg-brand-600 text-white rounded-[2.5rem] p-10 flex items-center justify-between shadow-xl shadow-brand-100 border border-brand-500",
                      index > 0 && "opacity-30 scale-90 blur-[1px]",
                      isRtl && "flex-row-reverse"
                    )}
                  >
                    <div className={cn("flex items-center gap-10", isRtl && "flex-row-reverse")}>
                      <div className="text-[8rem] font-display font-black tracking-tighter leading-none tabular-nums drop-shadow-lg">
                        {ticket.ticketNumber}
                      </div>
                      <div className={isRtl ? "text-right" : "text-left"}>
                        <p className="text-brand-200 text-xl font-bold uppercase tracking-widest mb-2">{t('room')}</p>
                        <h3 className="text-7xl font-display font-black">{ticket.roomNumber}</h3>
                      </div>
                    </div>
                    <div className={cn("hidden xl:block", isRtl ? "text-left" : "text-right")}>
                      <p className="text-brand-200 text-lg mb-2">{t('doctor')}</p>
                      <p className="text-3xl font-black">{ticket.doctorName[language]}</p>
                      <p className="text-brand-200 text-sm mt-1 font-bold uppercase tracking-widest">{t(ticket.specialization)}</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-32 bg-slate-50 rounded-[2.5rem] border-4 border-dashed border-slate-100">
                  <p className="text-4xl font-display font-black text-slate-300">{t('noPatients')}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Next Section */}
        <div className="bg-slate-50/50 border-l border-slate-100 p-10 flex flex-col">
          <div className={cn("flex items-center justify-between mb-8", isRtl && "flex-row-reverse")}>
            <h2 className="text-xl font-display font-black text-slate-400 uppercase tracking-wider">{t('next')}</h2>
            <div className={cn("flex items-center gap-2 text-brand-600", isRtl && "flex-row-reverse")}>
              <Users className="w-5 h-5" />
              <span className="text-xl font-bold">{waitingTickets.length}</span>
            </div>
          </div>

          <div className="space-y-4 flex-1 overflow-auto pr-2">
            {waitingTickets.map((ticket) => (
              <div key={ticket.id} className={cn("flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-100 shadow-sm", isRtl && "flex-row-reverse")}>
                <span className="text-3xl font-display font-black text-brand-600 tabular-nums">{ticket.ticketNumber}</span>
                <div className={isRtl ? "text-left" : "text-right"}>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{t(ticket.specialization)}</p>
                  <p className="text-lg font-bold text-slate-600">{t('room')} {ticket.roomNumber}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 bg-brand-50 rounded-3xl border border-brand-100 text-center">
            <p className="text-brand-600 font-bold text-lg mb-1">{t('pleaseWait')}</p>
            <p className="text-slate-400 text-xs font-medium">{t('emergencyPriority')}</p>
          </div>
        </div>
      </main>
    </div>
  );
};
