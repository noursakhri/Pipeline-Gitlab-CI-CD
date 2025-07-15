import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Contact } from '../Models/Contact';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ContactService {
    private baseUrl = environment.apiUrl + '/contacts/'; // Modifier l'URL de base en conséquence



    constructor(private http: HttpClient, private router: Router) { }

    creerContact(userId: number, contact: any) {
        return this.http.post(`${this.baseUrl}creerContact/${userId}`, contact);
    }

    importerContactsDepuisFichier(userId: number, file: File): Observable<any> {
        const formData: FormData = new FormData();
        formData.append('file', file);

        return this.http.post(`${this.baseUrl}importerContacts/${userId}`, formData);
    }
    getAllContacts(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}all`);
    }
    getContactById(contactId: number): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}getContactById/${contactId}`);
    }
    updateContact(idContact: number, contact: Contact, userId: number): Observable<Contact> {
        return this.http.put<Contact>(`${this.baseUrl}updateContact/${idContact}?userId=${userId}`, contact);
    }
    desactiverContact(idContact: number, userId: number): Observable<string> {
        return this.http.put(`${this.baseUrl}desactiver/${idContact}?userId=${userId}`, null, { responseType: 'text' });
    }
    activerContact(idContact: number, userId: number): Observable<string> {
        return this.http.put(`${this.baseUrl}activer/${idContact}?userId=${userId}`, null, { responseType: 'text' });
    }
    importerContactsDepuisFichier2(userId: number, file: File): Observable<any> {
        const formData: FormData = new FormData();
        formData.append('file', file);

        return this.http.post(`${this.baseUrl}importerContacts2/${userId}`, formData);
    }
  countContacts(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}count`);
  }
}
