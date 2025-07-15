export class HistoriqueContact {
  id!: number;
  contactId!: number; // l'utilisateur concerné
  dateAction!: string; // format ISO 8601, ex : "2024-06-10T12:34:56"
  typeAction!: string; // Exemple : "Connexion", "Création de contact", "Création de document"
  details!: string;
}
