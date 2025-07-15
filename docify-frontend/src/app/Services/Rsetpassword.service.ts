import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class RsetpasswordService {

  private apiUrl = environment.apiUrl + '/reset-password';

  constructor(private http: HttpClient) { }

  requestPasswordReset(email: string): Observable<Boolean> {
    const params = new HttpParams().set('email', email);
    return this.http.post<boolean>(`${this.apiUrl}/forgot`, null, { params });

  }

  validateResetToken(token: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/validate-token`, {
      params: { token }
    });
  }

  resetPassword(token: string, newPassword: string): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiUrl}/reset`, null, {
      params: {
        token: token,
        newPassword: newPassword
      }
    });
  }

}
