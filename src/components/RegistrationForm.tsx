import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, User, Baby, AlertCircle, ClipboardList, CheckCircle2, Phone } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { SYMPTOMS, REASONS, DOCTORS, SPECIALIZATIONS } from '../constants';
import { Specialization, PatientTicket } from '../types';
import { cn } from '../lib/utils';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toast } from 'react-hot-toast';

export const RegistrationForm: React.FC<{ 
  onBack: () => void;
  onComplete: (ticket: PatientTicket) => void;
}> = ({ onBack, onComplete }) => {
  const { t, language, isRtl } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    isPregnant: false,
    reason: 'checkup' as any,
    symptoms: [] as string[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleSymptom = (id: string) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(id) 
        ? prev.symptoms.filter(s => s !== id)
        : [...prev.symptoms, id]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error(language === 'ar' ? 'يرجى إدخال الاسم ورقم الهاتف' : 'Please enter name and phone number');
      return;
    }

    setIsSubmitting(true);

    // Smart Routing Logic
    let specialization: Specialization = 'gp';
    if (formData.isPregnant) specialization = 'obgyn';
    if (formData.reason === 'emergency') specialization = 'emergency';

    // Assign Doctor
    const availableDoctors = DOCTORS.filter(d => d.specialization === specialization && d.active);
    const doctor = availableDoctors[Math.floor(Math.random() * availableDoctors.length)] || DOCTORS[0];

    // Generate Ticket Number
    const prefix = SPECIALIZATIONS[specialization].prefix;
    const timestamp = Date.now().toString().slice(-3);
    const ticketNumber = `${prefix}-${timestamp}`;

    try {
      // Calculate patients ahead
      const q = query(
        collection(db, 'tickets'),
        where('specialization', '==', specialization),
        where('status', '==', 'waiting')
      );
      const snapshot = await getDocs(q);
      const patientsAhead = snapshot.size;
      const estimatedWaitMinutes = (patientsAhead + 1) * 10;

      const ticketData: Omit<PatientTicket, 'id'> = {
        ticketNumber,
        patientName: formData.name,
        phone: formData.phone,
        isPregnant: formData.isPregnant,
        reason: formData.reason,
        symptoms: formData.symptoms,
        specialization,
        doctorId: doctor.id,
        doctorName: doctor.name,
        roomNumber: doctor.roomNumber,
        status: 'waiting',
        priority: specialization === 'emergency',
        createdAt: serverTimestamp(),
        estimatedWaitMinutes,
        patientsAhead
      };

      const docRef = await addDoc(collection(db, 'tickets'), ticketData);
      onComplete({ id: docRef.id, ...ticketData } as PatientTicket);
    } catch (error) {
      console.error("Error submitting registration:", error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء التسجيل' : 'Error during registration');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <header className="p-6 flex items-center gap-4 border-b border-slate-100">
        <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full">
          <ArrowLeft className={cn("w-6 h-6", isRtl && "rotate-180")} />
        </button>
        <h2 className="text-xl font-display font-bold text-slate-900">{t('patientSelfReg')}</h2>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-8 overflow-auto pb-32">
        {/* Name */}
        <div className="space-y-3">
          <label className={cn("text-sm font-bold text-slate-700 flex items-center gap-2", isRtl && "flex-row-reverse")}>
            <User className="w-4 h-4 text-brand-600" /> {t('name')} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            className={cn("w-full px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none transition-all", isRtl && "text-right")}
            placeholder={language === 'ar' ? "أدخل اسمك الكامل" : "Enter your full name"}
          />
        </div>

        {/* Phone */}
        <div className="space-y-3">
          <label className={cn("text-sm font-bold text-slate-700 flex items-center gap-2", isRtl && "flex-row-reverse")}>
            <Phone className="w-4 h-4 text-brand-600" /> {t('phone')} <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            value={formData.phone}
            onChange={e => setFormData({ ...formData, phone: e.target.value })}
            className={cn("w-full px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none transition-all", isRtl && "text-right")}
            placeholder={language === 'ar' ? "أدخل رقم هاتفك" : "Enter your phone number"}
          />
        </div>

        {/* Pregnancy Status */}
        <div className="space-y-3">
          <label className={cn("text-sm font-bold text-slate-700 flex items-center gap-2", isRtl && "flex-row-reverse")}>
            <Baby className="w-4 h-4 text-brand-600" /> {t('isPregnant')}
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, isPregnant: true })}
              className={cn(
                "py-4 rounded-2xl border-2 font-bold transition-all",
                formData.isPregnant ? "bg-brand-50 border-brand-500 text-brand-600" : "bg-white border-slate-100 text-slate-500"
              )}
            >
              {t('yes')}
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, isPregnant: false })}
              className={cn(
                "py-4 rounded-2xl border-2 font-bold transition-all",
                !formData.isPregnant ? "bg-brand-50 border-brand-500 text-brand-600" : "bg-white border-slate-100 text-slate-500"
              )}
            >
              {t('no')}
            </button>
          </div>
        </div>

        {/* Reason */}
        <div className="space-y-3">
          <label className={cn("text-sm font-bold text-slate-700 flex items-center gap-2", isRtl && "flex-row-reverse")}>
            <ClipboardList className="w-4 h-4 text-brand-600" /> {t('reason')}
          </label>
          <div className="grid grid-cols-2 gap-3">
            {REASONS.map(reason => (
              <button
                key={reason.id}
                type="button"
                onClick={() => setFormData({ ...formData, reason: reason.id })}
                className={cn(
                  "py-4 px-2 rounded-2xl border-2 font-bold text-sm transition-all",
                  formData.reason === reason.id ? "bg-brand-50 border-brand-500 text-brand-600" : "bg-white border-slate-100 text-slate-500"
                )}
              >
                {reason.label[language]}
              </button>
            ))}
          </div>
        </div>

        {/* Symptoms */}
        <div className="space-y-3">
          <label className={cn("text-sm font-bold text-slate-700 flex items-center gap-2", isRtl && "flex-row-reverse")}>
            <AlertCircle className="w-4 h-4 text-brand-600" /> {t('symptoms')}
          </label>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS.map(symptom => (
              <button
                key={symptom.id}
                type="button"
                onClick={() => toggleSymptom(symptom.id)}
                className={cn(
                  "px-4 py-2 rounded-full border-2 text-sm font-medium transition-all flex items-center gap-2",
                  formData.symptoms.includes(symptom.id) ? "bg-brand-600 border-brand-600 text-white" : "bg-white border-slate-100 text-slate-500"
                )}
              >
                {formData.symptoms.includes(symptom.id) && <CheckCircle2 className="w-4 h-4" />}
                {symptom.label[language]}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-100">
        <button
          disabled={isSubmitting}
          onClick={handleSubmit}
          className={cn(
            "w-full py-5 bg-brand-600 text-white rounded-2xl text-xl font-bold shadow-xl shadow-brand-200 active:scale-95 transition-all",
            isSubmitting && "opacity-70 cursor-not-allowed"
          )}
        >
          {isSubmitting ? t('processing') : t('submit')}
        </button>
      </div>
    </div>
  );
};
