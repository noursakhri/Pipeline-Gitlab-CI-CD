import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {RsetpasswordService} from '../../Services/Rsetpassword.service';
@Component({
  selector: 'app-reset-password',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent {
  newPassword: string = '';
  confirmPassword: string = '';
  token: string = '';
  message: string = '';
  error: string = '';
  isLoading: boolean = false;
  tokenValid: boolean | null = null;

  constructor(
    private resetpasswordservice: RsetpasswordService,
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
    this.resetpasswordservice.validateResetToken(this.token).subscribe({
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

  onSubmit(): void {
    if (this.newPassword !== this.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.message = '';

    this.resetpasswordservice.resetPassword(this.token, this.newPassword).subscribe({
      next: (response) => {
        if (response){
          this.message = 'Votre mot de passe a été réinitialisé avec succès';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 5000);

        }
        else  {
          // Cas où l'email n'est pas inscrit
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
