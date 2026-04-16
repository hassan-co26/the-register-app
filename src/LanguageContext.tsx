import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ar',
  setLanguage: () => {},
  t: (key) => key,
  isRtl: true,
});

export const useLanguage = () => useContext(LanguageContext);

export const translations: Record<Language, Record<string, string>> = {
  en: {
    appName: "The Register",
    welcome: "Welcome to Smart Reception",
    start: "Start Registration",
    selectLanguage: "Select Language",
    name: "Full Name",
    phone: "Phone Number",
    isPregnant: "Are you pregnant?",
    yes: "Yes",
    no: "No",
    reason: "Reason for Visit",
    symptoms: "Symptoms",
    submit: "Get Queue Number",
    processing: "Processing your request...",
    ticketTitle: "Your Queue Number",
    doctor: "Doctor",
    specialization: "Specialization",
    room: "Room / Window",
    waitTime: "Est. Waiting Time",
    patientsAhead: "Patients Ahead",
    confirmAtReception: "Please confirm your number at reception",
    backToHome: "Back to Home",
    receptionTitle: "Reception Verification",
    enterTicket: "Enter Queue Number",
    verify: "Verify",
    edit: "Edit",
    confirm: "Confirm",
    done: "Mark as Done",
    cancel: "Cancel",
    delete: "Delete",
    clearAll: "Clear All History",
    monitorTitle: "Live Queue Display",
    nowServing: "Now Serving",
    next: "Next",
    remaining: "Remaining Patients",
    emergency: "Emergency",
    obgyn: "Obstetrics & Gynecology",
    gp: "General Practitioner",
    checkup: "Checkup",
    pain: "Pain",
    followup: "Follow-up",
    minutes: "min",
    noPatients: "No patients in queue"
  },
  ar: {
    appName: "المُسجِّل",
    welcome: "مرحباً بك في الاستقبال الذكي",
    start: "ابدأ التسجيل",
    selectLanguage: "اختر اللغة",
    name: "الاسم الكامل",
    phone: "رقم الهاتف",
    isPregnant: "هل أنتِ حامل؟",
    yes: "نعم",
    no: "لا",
    reason: "سبب الزيارة",
    symptoms: "الأعراض",
    submit: "احصل على رقم الدور",
    processing: "جاري معالجة طلبك...",
    ticketTitle: "رقم الدور الخاص بك",
    doctor: "الطبيب",
    specialization: "التخصص",
    room: "الغرفة / الشباك",
    waitTime: "وقت الانتظار المتوقع",
    patientsAhead: "المرضى قبلك",
    confirmAtReception: "يرجى تأكيد رقمك عند موظف الاستقبال",
    backToHome: "العودة للرئيسية",
    receptionTitle: "تأكيد الاستقبال",
    enterTicket: "أدخل رقم الدور",
    verify: "تحقق",
    edit: "تعديل",
    confirm: "تأكيد",
    done: "إكمال",
    cancel: "إلغاء",
    delete: "حذف",
    clearAll: "مسح السجل بالكامل",
    monitorTitle: "شاشة العرض المباشر",
    nowServing: "يتم خدمته الآن",
    next: "التالي",
    remaining: "المرضى المتبقون",
    emergency: "الطوارئ",
    obgyn: "النساء والولادة",
    gp: "طبيب عام",
    checkup: "فحص دوري",
    pain: "ألم",
    followup: "متابعة",
    minutes: "دقيقة",
    noPatients: "لا يوجد مرضى في الانتظار"
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app_lang');
    return (saved as Language) || 'ar';
  });

  useEffect(() => {
    localStorage.setItem('app_lang', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  const isRtl = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
};
