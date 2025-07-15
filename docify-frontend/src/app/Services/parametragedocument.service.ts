import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Contact } from '../Models/Contact';
import { DocumentParametre } from '../Models/DocumentParametre';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ParametragedocumentService {
  private baseUrl = environment.apiUrl + '/docparam/'; // Modifier l'URL de base en conséquence



  constructor(private http: HttpClient, private router: Router) { }

  creerdocparam(userId: number, docpumentparametre: any) {
    return this.http.post(`${this.baseUrl}creerdocparam/${userId}`, docpumentparametre);
  }
  getAllDocuments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}all`);
  }
  getDocParamById(docparamId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}getDocParamById/${docparamId}`);
  }
  updateDocParam(docparamId: number, documentParametre: DocumentParametre, userId: number): Observable<Contact> {
    return this.http.put<Contact>(`${this.baseUrl}updateDocParam/${docparamId}?userId=${userId}`, documentParametre);
  }
  softDeleteDocParam(docparamId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}softDelete/${docparamId}?userId=${userId}`);
  }


}
