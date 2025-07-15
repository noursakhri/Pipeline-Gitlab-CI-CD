import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SendService {

  private apiUrl = environment.apiUrl + '/mail/send'; // Assure-toi que l'URL correspond à ton backend

  constructor(private http: HttpClient) { }

  sendEmail(to: string): Observable<boolean> {
    const params = new HttpParams().set('to', to);
    return this.http.post<boolean>(this.apiUrl, null, { params });
  }
}
