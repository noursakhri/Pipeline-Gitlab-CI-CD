// models/document.model.ts
import { DocumentStatus } from './DocumentStatus';
import { DocumentParametre } from './DocumentParametre';

export interface Document {
    id?: number
    typeDocument: string;
    uploaded: boolean
    selectedFileName: string
    format: string[]
    fileSize: string
    file?: File
    documentSoumisId?: number | null
}

export interface DocumentSoumis {
    id: number;
    type: string; // Nom du document (ex: "CIN", "Passeport")
    fileName: string;
    format: string;
    fileSize: string;
    filePath: string;
    uploaded: boolean;
    dateUpload: string; // ISO format
    documentStatus: DocumentStatus;
    note: string;
    datesoumission: string;
    datevalidation: string;
    dateSuppression: string;
    remplacePar: number;
    formats: string[];
    documentParametreId: DocumentParametre;
    documentParametreNom: string;
    workflow: Workflow;
    contact: Contact;
    deleted: boolean;
}

export interface Workflow {
    id?: number
    nom: string
    description: string
    status: string
    progres: number
    dateCreation: string
    derniereModification?: string
    note?: string
    documentsSoumis: DocumentSoumis[]
    documentsParametres: any[]
}

export interface Contact {
    id: number
    nom: string
    prenom: string
    email: string
    telephone: string
}


