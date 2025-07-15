import {UserStatus} from './UserStatus';
import {Role} from './Role';


export interface UserDTO {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  datecreation: string; // ISO string format (ex: '2025-04-21T14:00:00')
  derniereconnexion: string;
  status: UserStatus;
  role: Role;
  isactive: boolean;
  createurNomComplet: string;
}
