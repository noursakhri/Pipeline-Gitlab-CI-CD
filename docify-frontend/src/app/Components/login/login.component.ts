import {Component, OnInit} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { VerificationComponent } from '../verification/verification.component';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule, NgIf } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../Services/user.service';
import { LoginDTORequest } from '../../Models/LoginDTORequest';
import { LoginDTOResponse } from '../../Models/LoginDTOResponse';
import { ForgetPasswordComponent } from '../forget-password/forget-password.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, CommonModule, NgIf, FormsModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;
  passwordType1: string = 'password';
  passwordIconClass1: string = 'fa-eye';

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
      ]]
    });
  }
  ngOnInit(): void {
    // Vérifie si l'utilisateur est déjà connecté
    if (this.userService.isLoggedIn()) {
      // Si connecté, redirige vers le dashboard
      this.router.navigate(['/das']); // '/das' étant le chemin pour le tableau de bord
    }
  }


  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  getEmailErrors() {
    if (this.email?.errors) {
      return {
        required: this.email?.errors?.['required'],
        email: this.email?.errors?.['email']
      };
    }
    return null;
  }

  getPasswordErrors() {
    if (this.password?.errors) {
      return {
        required: this.password?.errors?.['required'],
        minlength: this.password?.errors?.['minlength'],
        pattern: this.password?.errors?.['pattern']
      };
    }
    return null;
  }

  onLogin() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginData: LoginDTORequest = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password
    };

    this.userService.login(loginData).subscribe({
      next: (response: LoginDTOResponse) => {
        this.handleLoginSuccess(response);
      },
      error: (error: HttpErrorResponse) => {
        this.handleLoginError(error);
      }
    });
  }

  private handleLoginSuccess(response: LoginDTOResponse): void {
    // Stockage cohérent des informations utilisateur
    localStorage.setItem('token', response.token); // Utilisez 'token' partout
    localStorage.setItem('userEmail', response.email);
    localStorage.setItem('userRole', response.role);

    // Vérification que le token est bien stocké
    if (!localStorage.getItem('token')) {
      this.handleLoginError({
        error: { message: 'Erreur lors du stockage du token' },
        status: 500
      } as HttpErrorResponse);
      return;
    }

    this.isLoading = false;

    // Optionnel: Vérifiez que le token est valide avant redirection
    this.userService.getCurrentUser().subscribe({
      next: (user) => {
        this.router.navigate(['/das']);
      },
      error: (err) => {
        console.error('Token invalide:', err);
        this.handleLoginError({
          error: { message: 'Token invalide ou expiré' },
          status: 401
        } as HttpErrorResponse);
      }
    });
  }

  private handleLoginError(error: HttpErrorResponse): void {
    this.isLoading = false;

    // Nettoyage en cas d'erreur
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');

    // Gestion spécifique des erreurs 401
    if (error.status === 401) {
      // Le backend renvoie un message en texte brut (pas un objet JSON)
      this.errorMessage = typeof error.error === 'string' ? error.error : 'Email ou mot de passe incorrect';
    } else {
      this.errorMessage = error.error?.message || 'Une erreur est survenue. Veuillez réessayer plus tard.';
    }


    console.error('Erreur de connexion:', error);
  }

  openmodal(): void {
    this.dialog.open(ForgetPasswordComponent, {
      width: '40%',
      height: '66%',
      maxWidth: '100%',
      disableClose: false,
      panelClass: 'centered-modal',
    });
  }

  togglePassword(): void {
    this.passwordType1 = this.passwordType1 === 'password' ? 'text' : 'password';
    this.passwordIconClass1 = this.passwordIconClass1 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
  }
}
