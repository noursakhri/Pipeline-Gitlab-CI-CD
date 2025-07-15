import { FormatDoc } from './FormatDoc';
import { TypeDocument } from './TypeDocument';
import { User } from './User';

export class DocumentParametre {
  id!: number;
  nom!: string;
  description!: string;
  datecreation!: string; // Utilise string pour LocalDateTime (format ISO)
  dernieremodification!: string;
  format!: FormatDoc[];  // 👈 correction ici
  typeDocument!: string;
  user?: User;
}
