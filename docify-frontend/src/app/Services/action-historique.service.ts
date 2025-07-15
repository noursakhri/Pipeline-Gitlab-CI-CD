import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ActionHistorique } from '../Models/ActionHistorique';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ActionHistoriqueService {

  private baseUrl = environment.apiUrl + '/actionHistorique'; // Modifier l'URL de base en conséquence

  constructor(private http: HttpClient, private router: Router) { }

  getActionsByUserId(userId: number): Observable<ActionHistorique[]> {
    return this.http.get<ActionHistorique[]>(`${this.baseUrl}/user/${userId}`);
  }
}
