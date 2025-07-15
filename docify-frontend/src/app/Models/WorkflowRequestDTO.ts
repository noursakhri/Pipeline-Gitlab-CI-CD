import {WorkflowStatus} from './WorkflowStatus';

export interface WorkflowRequestDTO {
  nom: string;
  description: string;
  status: WorkflowStatus;
  progres: number;

  duree: number;
  notificationsActives: boolean;

  // Notifications - Initiation
  smsInitiation: string;
  emailInitiation: string;

  // Notifications - Validation
  smsValidation: string;
  emailValidation: string;

  // Notifications - Relance
  nombreDeRelance: number;
  dureeEntreRelances: number;
  smsRelance: string;
  emailRelance: string;

  // Notifications - Clôture
  smsCloture: string;
  emailCloture: string;

  archivageAutomatiqueDesDocuments: boolean;

  // Associations via IDs
  createdById: number;
  contactIds: number[];
  documentIds: number[];
  userAssignesIds: number[];
}
