import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { User } from '../Models/User';
import { SignUpDTORequest } from '../Models/SignUpDTOResquest';
import { SignUpDTOResponse } from '../Models/SignUpDTOResponse';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LoginDTORequest } from '../Models/LoginDTORequest';
import { LoginDTOResponse } from '../Models/LoginDTOResponse';
import { UserDTO } from '../Models/UserDTO';
import { Router } from '@angular/router';
import { map, catchError } from 'rxjs/operators';
import { ChangePasswordDTO } from '../Models/ChangePasswordDTO';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root',

})
export class UserService {

private baseUrl = environment.apiUrl; // car déjà /api/users
  constructor(private http: HttpClient, private router: Router) { }
  private token: string | null = null;
  private currentUserSubject: any;

  getCurrentUser(): Observable<User> {
    const token = localStorage.getItem('token'); // Supposant que vous stockez le token dans localStorage
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<User>(`${this.baseUrl}me`, { headers });
  }

  login(loginDTORequest: LoginDTORequest): Observable<LoginDTOResponse> {
    return this.http.post<LoginDTOResponse>(`${this.baseUrl}login`, loginDTORequest).pipe(
      map(response => {
        // Stocker le token et les infos de l'utilisateur
        localStorage.setItem('token', response.token); // Assure-toi que `token` est bien dans la réponse
        localStorage.setItem('currentUser', JSON.stringify(response));

        this.currentUserSubject?.next(response);
        this.token = response.token;

        // Récupérer les infos complètes de l'utilisateur connecté
        this.getCurrentUser().subscribe(user => {
          console.log('Utilisateur connecté :', user);
          this.currentUserSubject?.next(user); // Optionnel : à faire si tu veux stocker l'objet User complet
        });

        return response;
      }),
      catchError(error => {
        if (error.status === 401) {
          const errorMessage = error.error.message || 'Unauthorized';
          console.error('Erreur de connexion :', errorMessage);
        }
        return throwError(() => error);
      })
    );
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
  logout(): void {
    // Supprimer les données d'authentification
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');

    // Réinitialiser les objets internes
    this.token = null;
    this.currentUserSubject?.next(null);

    // Rediriger vers la page de login (ajoute Router dans le constructeur si ce n’est pas fait)
    this.router.navigate(['/login']);
  }



  getAllUsers(): Observable<UserDTO[]> {
    return this.http.get<UserDTO[]>(`${this.baseUrl}RetrieveAllUsers`);
  }

  getUserById(idUser: number): Observable<UserDTO> {
    return this.http.get<UserDTO>(`${this.baseUrl}RetrieveUser/${idUser}`);
  }


  deleteUser(idUser: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}RemoveUser/${idUser}`);
  }
  desactiverUser(idUser: number, currentuserId: number): Observable<string> {
    return this.http.put(`${this.baseUrl}desactiver/${idUser}?currentuserId=${currentuserId}`, null, { responseType: 'text' });
  }
  activerUser(idUser: number, currentuserId: number): Observable<string> {
    return this.http.put(`${this.baseUrl}activer/${idUser}?currentuserId=${currentuserId}`, null, { responseType: 'text' });
  }

  updateUser(idUser: number, user: User, currentuserId: number): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}updateUser/${idUser}?currentuserId=${currentuserId}`, user);
  }

  creeruser1(signUpDTORequest: SignUpDTORequest): Observable<boolean> {
    return this.http.post<boolean>(`${this.baseUrl}creeruser1`, signUpDTORequest);
  }

  signup1(signUpDTORequest: SignUpDTORequest): Observable<SignUpDTOResponse<any>> {
    return this.http.post<SignUpDTOResponse<any>>(`${this.baseUrl}signup1`, signUpDTORequest);
  }


  changePassword(userId: number, changePasswordData: ChangePasswordDTO): Observable<string> {
    return this.http.put<string>(
      `${this.baseUrl}change-password/${userId}`,
      changePasswordData,
      { responseType: 'text' as 'json' }
    ).pipe(
      catchError(error => {
        console.error('Erreur lors du changement de mot de passe:', error);
        return throwError(() => error);
      })
    );
  }
  countUsers(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}count`);
  }






}

