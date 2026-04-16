import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ArrowLeft, CheckCircle, Trash2, User, MapPin, Phone, ListFilter, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { PatientTicket } from '../types';
import { cn } from '../lib/utils';
import { collection, query, where, getDocs, doc, updateDoc, onSnapshot, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { toast } from 'react-hot-toast';

export const ReceptionVerification: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t, language, isRtl } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [ticket, setTicket] = useState<PatientTicket | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [waitingList, setWaitingList] = useState<PatientTicket[]>([]);
  const [callingList, setCallingList] = useState<PatientTicket[]>([]);

  useEffect(() => {
    const qWaiting = query(collection(db, 'tickets'), where('status', '==', 'waiting'));
    const qCalling = query(collection(db, 'tickets'), where('status', '==', 'calling'));

    const unsubWaiting = onSnapshot(qWaiting, (snapshot) => {
      const tickets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PatientTicket));
      setWaitingList(tickets.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    });

    const unsubCalling = onSnapshot(qCalling, (snapshot) => {
      const tickets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PatientTicket));
      setCallingList(tickets.sort((a, b) => (b.calledAt?.seconds || 0) - (a.calledAt?.seconds || 0)));
    });

    return () => {
      unsubWaiting();
      unsubCalling();
    };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    setTicket(null);

    try {
      const q = query(collection(db, 'tickets'), where('ticketNumber', '==', searchQuery.toUpperCase()));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        setTicket({ id: doc.id, ...doc.data() } as PatientTicket);
      } else {
        toast.error(language === 'ar' ? 'رقم التذكرة غير موجود' : 'Ticket number not found');
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleStatusUpdate = async (ticketId: string, newStatus: PatientTicket['status']) => {
    try {
      if (newStatus === 'completed' || newStatus === 'cancelled') {
        await deleteDoc(doc(db, 'tickets', ticketId));
        const msg = newStatus === 'completed' 
          ? (language === 'ar' ? 'تم إكمال الزيارة وحذف التذكرة' : 'Visit completed and ticket removed')
          : (language === 'ar' ? 'تم إلغاء وحذف التذكرة' : 'Ticket cancelled and removed');
        toast.success(msg);
      } else {
        const updateData: any = { status: newStatus };
        if (newStatus === 'calling') updateData.calledAt = new Date();
        await updateDoc(doc(db, 'tickets', ticketId), updateData);
        toast.success(language === 'ar' ? 'تم استدعاء المريضة' : 'Patient called');
      }
      if (ticket?.id === ticketId) setTicket(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tickets/${ticketId}`);
    }
  };

  const handleDelete = async (ticketId: string) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه التذكرة نهائياً؟' : 'Are you sure you want to permanently delete this ticket?')) return;
    try {
      await deleteDoc(doc(db, 'tickets', ticketId));
      toast.success(language === 'ar' ? 'تم حذف التذكرة بنجاح' : 'Ticket deleted successfully');
      if (ticket?.id === ticketId) setTicket(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tickets/${ticketId}`);
    }
  };

  const handleClearAll = async () => {
    const msg = language === 'ar' 
      ? 'هل أنت متأكد من مسح جميع التذاكر الحالية؟ هذا الإجراء لا يمكن التراجع عنه.' 
      : 'Are you sure you want to clear ALL current tickets? This action cannot be undone.';
    
    if (!window.confirm(msg)) return;

    try {
      const snapshot = await getDocs(collection(db, 'tickets'));
      const deletePromises = snapshot.docs.map(d => deleteDoc(doc(db, 'tickets', d.id)));
      await Promise.all(deletePromises);
      toast.success(language === 'ar' ? 'تم مسح جميع التذاكر' : 'All tickets cleared');
      setTicket(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'tickets');
    }
  };

  const TicketCard = ({ item, type }: { item: PatientTicket, type: 'waiting' | 'calling' | 'search' }) => (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "bg-white p-6 rounded-3xl border shadow-sm hover:shadow-md transition-all",
        type === 'search' ? "bg-brand-50 border-brand-100" : "border-slate-100"
      )}
    >
      <div className={cn("flex flex-col md:flex-row md:items-center justify-between gap-6", isRtl && "md:flex-row-reverse")}>
        <div className={cn("flex items-center gap-6", isRtl && "flex-row-reverse")}>
          <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center text-brand-600 font-display font-black text-xl shadow-inner">
            {item.ticketNumber}
          </div>
          <div className={isRtl ? "text-right" : "text-left"}>
            <h4 className="font-bold text-slate-900 text-lg">{item.patientName}</h4>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              <Phone className="w-3 h-3" /> {item.phone}
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-[10px] font-black bg-brand-500 text-white px-2 py-0.5 rounded-full uppercase tracking-tighter">
                {t(item.specialization)}
              </span>
              <span className="text-[10px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                {t(item.status)}
              </span>
            </div>
          </div>
        </div>

        <div className={cn("flex items-center gap-2", isRtl && "flex-row-reverse")}>
          {item.status === 'waiting' && (
            <button
              onClick={() => handleStatusUpdate(item.id, 'calling')}
              title={t('confirm')}
              className="p-4 bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-100 active:scale-90 transition-all hover:bg-brand-700"
            >
              <CheckCircle className="w-6 h-6" />
            </button>
          )}
          
          {item.status === 'calling' && (
            <button
              onClick={() => handleStatusUpdate(item.id, 'completed')}
              title={t('done')}
              className="p-4 bg-green-600 text-white rounded-2xl shadow-lg shadow-green-100 active:scale-90 transition-all hover:bg-green-700"
            >
              <CheckCircle2 className="w-6 h-6" />
            </button>
          )}

          <button
            onClick={() => handleStatusUpdate(item.id, 'cancelled')}
            title={t('cancel')}
            className="p-4 bg-orange-100 text-orange-600 rounded-2xl active:scale-90 transition-all hover:bg-orange-200"
          >
            <XCircle className="w-6 h-6" />
          </button>

          <button
            onClick={() => handleDelete(item.id)}
            title={t('delete')}
            className="p-4 bg-red-100 text-red-600 rounded-2xl active:scale-90 transition-all hover:bg-red-200"
          >
            <Trash2 className="w-6 h-6" />
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="p-6 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full">
            <ArrowLeft className={cn("w-6 h-6", isRtl && "rotate-180")} />
          </button>
          <h2 className="text-xl font-display font-bold text-slate-900">{t('receptionTitle')}</h2>
        </div>
        <button 
          onClick={handleClearAll}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          {t('clearAll')}
        </button>
      </header>

      <main className="p-6 space-y-12 max-w-3xl mx-auto w-full pb-32">
        {/* Search Section */}
        <section className="space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('enterTicket')}
              className={cn(
                "w-full px-6 py-5 bg-white rounded-3xl border border-slate-200 shadow-sm focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none transition-all text-xl font-bold uppercase",
                isRtl && "text-right"
              )}
            />
            <button
              type="submit"
              disabled={isSearching}
              className={cn(
                "absolute top-2 bottom-2 bg-brand-600 text-white px-6 rounded-2xl font-bold flex items-center gap-2 active:scale-95 transition-all",
                isRtl ? "left-2" : "right-2"
              )}
            >
              <Search className="w-5 h-5" />
              {t('verify')}
            </button>
          </form>

          {ticket && <TicketCard item={ticket} type="search" />}
        </section>

        {/* Calling Section */}
        {callingList.length > 0 && (
          <section className="space-y-6">
            <div className={cn("flex items-center justify-between", isRtl && "flex-row-reverse")}>
              <div className={cn("flex items-center gap-3", isRtl && "flex-row-reverse")}>
                <Clock className="w-6 h-6 text-brand-500" />
                <h3 className="text-xl font-display font-bold text-slate-900">{language === 'ar' ? 'يتم استدعاؤهم الآن' : 'Currently Calling'}</h3>
              </div>
              <span className="px-3 py-1 bg-brand-100 text-brand-600 rounded-full text-sm font-bold">
                {callingList.length}
              </span>
            </div>
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {callingList.map(item => <TicketCard item={item} type="calling" />)}
              </AnimatePresence>
            </div>
          </section>
        )}

        {/* Waiting List Section */}
        <section className="space-y-6">
          <div className={cn("flex items-center justify-between", isRtl && "flex-row-reverse")}>
            <div className={cn("flex items-center gap-3", isRtl && "flex-row-reverse")}>
              <ListFilter className="w-6 h-6 text-slate-400" />
              <h3 className="text-xl font-display font-bold text-slate-900">{language === 'ar' ? 'قائمة الانتظار' : 'Waiting List'}</h3>
            </div>
            <span className="px-3 py-1 bg-slate-200 text-slate-600 rounded-full text-sm font-bold">
              {waitingList.length}
            </span>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {waitingList.map((item) => <TicketCard item={item} type="waiting" />)}
            </AnimatePresence>

            {waitingList.length === 0 && callingList.length === 0 && (
              <div className="text-center py-12 bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium">{t('noPatients')}</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
