import {UserStatus} from './UserStatus';
import {Role} from './Role';
import {Contact} from './Contact';

export class User {
  id!: number;
  nom!: string;
  prenom!: string;
  email!: string;
  password!: string;
  datecreation!: string; // format ISO : 'YYYY-MM-DDTHH:mm:ss'
  derniereconnexion!: string; // format ISO aussi
  status!: UserStatus;
  role!: Role;
  creePar?: User;
  contacts?: Contact[];


}
