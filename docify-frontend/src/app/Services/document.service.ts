import { Injectable } from "@angular/core";
import { HttpClient, HttpEvent, HttpRequest } from "@angular/common/http";
import { Observable } from "rxjs";
import { Document, DocumentSoumis, Workflow } from "../Models/Document";

@Injectable({
    providedIn: "root",
})
export class DocumentService {
    private baseUrl = "http://localhost:8080/api"; // URL de votre API Spring Boot

    constructor(private http: HttpClient) { }

    // Générer un lien de soumission
    generateSubmissionLink(workflowId: number, contactId: number, expirationDays: number): Observable<any> {
        return this.http.post(`${this.baseUrl}/workflows/generate-link`, {
            workflowId,
            contactId,
            expirationDays
        });
    }

    // Valider un token de soumission
    validateSubmissionToken(token: string): Observable<any> {
        return this.http.get(`${this.baseUrl}/workflows/submission/${token}/validate`);
    }

    // Récupérer un workflow par token de soumission
    getWorkflowBySubmissionToken(token: string): Observable<Workflow> {
        return this.http.get<Workflow>(`${this.baseUrl}/workflows/submission/${token}`);
    }

    // Télécharger un fichier
    uploadFile(file: File, documentId: string, token: string): Observable<HttpEvent<any>> {
        const formData: FormData = new FormData();
        formData.append("file", file);
        formData.append("documentId", documentId);

        const req = new HttpRequest("POST", `${this.baseUrl}/workflows/submission/${token}/documents/upload`, formData, {
            reportProgress: true,
            responseType: "json",
        });

        return this.http.request(req);
    }

    // NOUVELLE MÉTHODE : Remplacer un document existant
    replaceDocument(documentId: number, file: File, token: string): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);

        return this.http.post<any>(`${this.baseUrl}/workflows/submission/${token}/documents/${documentId}/replace`, formData);
    }

    // CORRECTION : Méthode de finalisation mise à jour
    finalizeSubmission(token: string, documentInfo: any[], note: string): Observable<Workflow> {
        const payload = {
            documentInfo: documentInfo,
            note: note || "",
        }

        return this.http.post<Workflow>(`${this.baseUrl}/workflows/submission/${token}/documents/finalize`, payload)
    }

    // Enregistrer tous les documents (soumission finale) - MÉTHODE DÉPRÉCIÉE
    // Cette méthode peut être supprimée car elle fait doublon avec finalizeSubmission
    saveDocuments(token: string, files: File[], documentInfo: any[], note: string): Observable<Workflow> {
        const formData: FormData = new FormData();

        files.forEach((file, index) => {
            formData.append(`files`, file);
            formData.append(`documentInfo[${index}].name`, documentInfo[index].name);
            formData.append(`documentInfo[${index}].fileName`, documentInfo[index].fileName);
        });

        formData.append("note", note || "");

        return this.http.post<Workflow>(`${this.baseUrl}/workflows/submission/${token}/documents/save`, formData);
    }

    // Récupérer les documents d'un workflow par token
    getDocumentsBySubmissionToken(token: string): Observable<DocumentSoumis[]> {
        return this.http.get<DocumentSoumis[]>(`${this.baseUrl}/workflows/submission/${token}/documents`);
    }

    // Supprimer un document
    deleteDocument(documentId: number): Observable<any> {
        return this.http.delete(`${this.baseUrl}/workflows/documents/${documentId}`);
    }

    // Télécharger un document
    downloadDocument(documentId: number): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/workflows/documents/${documentId}/download`, {
            responseType: 'blob'
        });
    }
}
