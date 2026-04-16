import { Doctor, Specialization } from './types';

export const DOCTORS: Doctor[] = [
  {
    id: 'd1',
    name: { en: 'Dr. Sarah Ahmed', ar: 'د. سارة أحمد' },
    specialization: 'obgyn',
    roomNumber: '101',
    active: true
  },
  {
    id: 'd2',
    name: { en: 'Dr. John Smith', ar: 'د. جون سميث' },
    specialization: 'gp',
    roomNumber: '102',
    active: true
  },
  {
    id: 'd3',
    name: { en: 'Dr. Layla Hassan', ar: 'د. ليلى حسن' },
    specialization: 'obgyn',
    roomNumber: '103',
    active: true
  },
  {
    id: 'd4',
    name: { en: 'Dr. Omar Khalid', ar: 'د. عمر خالد' },
    specialization: 'emergency',
    roomNumber: 'ER-1',
    active: true
  }
];

export const SYMPTOMS = [
  { id: 'fever', label: { en: 'Fever', ar: 'حمى' } },
  { id: 'cough', label: { en: 'Cough', ar: 'سعال' } },
  { id: 'headache', label: { en: 'Headache', ar: 'صداع' } },
  { id: 'nausea', label: { en: 'Nausea', ar: 'غثيان' } },
  { id: 'fatigue', label: { en: 'Fatigue', ar: 'تعب' } },
  { id: 'pain', label: { en: 'Pain', ar: 'ألم' } }
];

export const REASONS = [
  { id: 'checkup', label: { en: 'Checkup', ar: 'فحص دوري' } },
  { id: 'pain', label: { en: 'Pain', ar: 'ألم' } },
  { id: 'emergency', label: { en: 'Emergency', ar: 'طوارئ' } },
  { id: 'follow-up', label: { en: 'Follow-up', ar: 'متابعة' } }
];

export const SPECIALIZATIONS: Record<Specialization, { en: string, ar: string, prefix: string }> = {
  obgyn: { en: 'Obstetrics & Gynecology', ar: 'النساء والولادة', prefix: 'W' },
  emergency: { en: 'Emergency', ar: 'الطوارئ', prefix: 'E' },
  gp: { en: 'General Practitioner', ar: 'طبيب عام', prefix: 'G' }
};
