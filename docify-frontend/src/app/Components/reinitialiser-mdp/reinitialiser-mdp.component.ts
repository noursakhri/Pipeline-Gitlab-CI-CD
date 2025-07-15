import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { RsetpasswordService } from '../../Services/Rsetpassword.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reinitialiser-mdp',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reinitialiser-mdp.component.html',
  styleUrl: './reinitialiser-mdp.component.css'
})
export class ReinitialiserMdpComponent {
  // Valeurs des mots de passe
  passwordValue: string = '';
  confirmPasswordValue: string = '';

  // Types d'affichage
  newPasswordType: string = 'password';
  confirmPasswordType: string = 'password';

  // Icônes œil
  passwordIconClass1: string = 'fa-eye';
  passwordIconClass2: string = 'fa-eye';

  token: string = '';
  message: string = '';
  error: string = '';
  isLoading: boolean = false;
  tokenValid: boolean | null = null;

  constructor(
    private authService: RsetpasswordService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (this.token) {
        this.validateToken();
      }
    });


  }

  validateToken(): void {
    this.authService.validateResetToken(this.token).subscribe({
      next: (isValid) => {
        this.tokenValid = isValid;
        if (!isValid) {
          this.error = 'Le lien de réinitialisation est invalide ou a expiré';
        }
      },
      error: () => {
        this.tokenValid = false;
        this.error = 'Erreur lors de la validation du lien';
      }
    });
  }

  togglePassword(field: 'new' | 'confirm'): void {
    if (field === 'new') {
      this.newPasswordType = this.newPasswordType === 'password' ? 'text' : 'password';
      this.passwordIconClass1 = this.passwordIconClass1 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    } else {
      this.confirmPasswordType = this.confirmPasswordType === 'password' ? 'text' : 'password';
      this.passwordIconClass2 = this.passwordIconClass2 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    }
  }
  isPasswordValid(password: string): boolean {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return regex.test(password);
  }


  onSubmit(): void {
    if (!this.isPasswordValid(this.passwordValue)) {
      this.error = 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.';
      return;
    }

    if (this.passwordValue !== this.confirmPasswordValue) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.message = '';

    this.authService.resetPassword(this.token, this.passwordValue).subscribe({
      next: (response) => {
        if (response) {
          this.message = 'Votre mot de passe a été réinitialisé avec succès';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 3000);
        } else {
          this.message = 'Une erreur est survenue';
        }
      },
      error: (err) => {
        this.error = err.error || 'Une erreur est survenue';
        this.isLoading = false;
      }
    });
  }
}
