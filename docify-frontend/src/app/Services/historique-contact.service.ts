import { Injectable } from '@angular/core';
import {environment} from '../../environments/environment';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {Observable} from 'rxjs';
import {ActionHistorique} from '../Models/ActionHistorique';
import {HistoriqueContact} from '../Models/HistoriqueContact';

@Injectable({
  providedIn: 'root'
})
export class HistoriqueContactService {

  private baseUrl = environment.apiUrl + '/HistoriqueContact'; // Modifier l'URL de base en conséquence

  constructor(private http: HttpClient, private router: Router) { }

  getActionsByUserId(userId: number): Observable<HistoriqueContact[]> {
    return this.http.get<HistoriqueContact[]>(`${this.baseUrl}/user/${userId}`);
  }}
