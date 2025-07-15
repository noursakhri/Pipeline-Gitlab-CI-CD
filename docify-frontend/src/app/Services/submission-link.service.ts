// services/submission-link.service.ts
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

@Injectable({
    providedIn: "root",
})
export class SubmissionLinkService {
    private baseUrl = "http://localhost:8080/api"; // URL de votre API Spring Boot

    constructor(private http: HttpClient) { }

    // Récupérer la liste des workflows
    getWorkflows(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/workflows/all`);
    }

    // Récupérer la liste des contacts
    getContacts(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/contacts/all`);
    }

    // Générer un lien de soumission
    generateSubmissionLink(workflowId: number, contactId: number, expirationDays: number): Observable<any> {
        return this.http.post(`${this.baseUrl}/workflows/generate-link`, {
            workflowId,
            contactId,
            expirationDays
        });
    }
}