import {UserStatus} from './UserStatus';
import {User} from './User';

export class Contact {
  id!: number;
  nom!: string;
  prenom!: string;
  email!: string;
  datecreation!: string; // ISO string format, ex: '2024-08-03T12:34:56'
  derniereconnexion!: string;
  status!: UserStatus;
  code!: string;
  libelle!: string;
  numerotelephone!: string;
  siteweb!: string;
  entreprise!: string;
  positionEntreprise!: string;
  adresse!: string;
  user!: User; // objet utilisateur, à typer avec une classe si tu en as une
}
