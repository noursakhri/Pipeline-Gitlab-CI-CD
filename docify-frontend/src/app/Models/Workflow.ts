import {WorkflowStatus} from './WorkflowStatus';
import {User} from './User';
import {DocumentParametre} from './DocumentParametre';
import {Contact} from './Contact';

export class Workflow {
  id!: number;
  nom!: string;
  description!: string;
  status!: WorkflowStatus;
  progres!: number;

  dateCreation!: string; // Format ISO: 'YYYY-MM-DDTHH:mm:ss'
  derniereModification!: string;
  duree!: number;
  notificationsActives!: boolean;

  // Notifications - Initiation
  smsInitiation!: string;
  emailInitiation!: string;

  // Notifications - Validation
  smsValidation!: string;
  emailValidation!: string;

  // Notifications - Relance
  nombreDeRelance!: number;
  smsRelance!: string;
  emailRelance!: string;

  // Notifications - Clôture
  smsCloture!: string;
  emailCloture!: string;
  archivageAutomatiqueDesDocuments!: boolean;
  deleted: boolean = false;

  // Relations
  usersAssignes: User[] = [];
  createdBy!: User;
  documentsParametres: DocumentParametre[] = [];
  contacts: Contact[] = [];
}
