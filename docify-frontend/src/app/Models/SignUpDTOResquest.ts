import {Role} from './Role';

export interface SignUpDTORequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  confirmPassword: string;
  role:Role;
  idCreateur: number;
}
