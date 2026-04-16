export type Specialization = 'obgyn' | 'emergency' | 'gp';

export interface PatientTicket {
  id: string;
  ticketNumber: string;
  patientName: string;
  phone: string;
  isPregnant: boolean;
  reason: 'checkup' | 'pain' | 'emergency' | 'follow-up';
  symptoms: string[];
  specialization: Specialization;
  doctorId: string;
  doctorName: { ar: string; en: string };
  roomNumber: string;
  status: 'waiting' | 'calling' | 'in-progress' | 'completed' | 'cancelled' | 'deleted';
  priority: boolean;
  createdAt: any;
  calledAt?: any;
  completedAt?: any;
  estimatedWaitMinutes: number;
  patientsAhead: number;
}

export interface Doctor {
  id: string;
  name: { ar: string; en: string };
  specialization: Specialization;
  roomNumber: string;
  active: boolean;
}
