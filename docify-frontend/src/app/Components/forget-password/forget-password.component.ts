import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RsetpasswordService } from '../../Services/Rsetpassword.service';
import {MatDialogRef} from '@angular/material/dialog';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.css']
})
export class ForgetPasswordComponent implements OnDestroy {
  public emailControl = new FormControl('', [
    Validators.required,
    Validators.email
  ]);

  // Propriétés pour la gestion du formulaire
  email: string = '';
  isLoading: boolean = false;
  error: string = '';
  showResultMessage: boolean = false;
  petitmessage: string = '';
  message: string = '';
  messageTitle: string = '';
  messageClass: string = '';
  isSuccessResponse: boolean = false;

  // Propriétés pour le compte à rebours
  countdown: number = 60;
  isResendDisabled: boolean = false;
  private countdownInterval: any;

  // Getters pour la validation
  get isEmailInvalid(): boolean {
    return this.emailControl.invalid && (this.emailControl.dirty || this.emailControl.touched);
  }

  get emailError(): string {
    if (this.emailControl.hasError('required')) {
      return 'Email est requis';
    }
    return this.emailControl.hasError('email') ? 'Veuillez entrer une adresse email valide' : '';
  }

  get isFormInvalid(): boolean {
    return this.emailControl.invalid;
  }

  constructor(private resetpasswordservice: RsetpasswordService, private router: Router, private dialogRef: MatDialogRef<ForgetPasswordComponent>
  ) {}
  // Ajoutez cette méthode pour fermer le modal
  closeModal(): void {
    this.dialogRef.close();
  }


  private maskEmail(email: string): string {
    const [localPart, domain] = email.split('@');
    if (localPart.length <= 2) {
      return `*${'***'}@${domain}`;
    }
    const visiblePart = localPart.slice(0, 2);
    const maskedPart = '*'.repeat(Math.max(localPart.length - 2, 1));
    return `${visiblePart}${maskedPart}@${domain}`;
  }

  onSubmit(): void {
    this.emailControl.markAllAsTouched();

    if (this.isFormInvalid) {
      return;
    }

    this.email = this.emailControl.value!;
    this.isLoading = true;
    this.error = '';
    this.petitmessage = '';
    this.message = '';
    this.messageTitle = '';
    this.showResultMessage = false;
    this.isSuccessResponse = false;

    this.resetpasswordservice.requestPasswordReset(this.email).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.showResultMessage = true;
        if (response) {
          this.isSuccessResponse = true;
          const maskedEmail = this.maskEmail(this.email);
          this.messageTitle = 'Vérifiez votre mail';
          this.message = `Veuillez vérifier votre adresse e-mail en cliquant sur le lien de confirmation que nous vous avons envoyé.\n` +
            `à ${maskedEmail}. Le lien expire dans 1 heure.`;
          this.petitmessage = 'Vous n\'avez pas reçu l\'e-mail ? Réessayez dans 60 sec';
          this.messageClass = 'notification-success';

          // Démarrer le compte à rebours
          this.startCountdown();
        } else {
          this.isSuccessResponse = false;
          this.messageTitle = 'Une erreur est survenue';
          this.message = `L'adresse e-mail n'est pas inscrite. Veuillez vérifier votre inscription.`;
          this.messageClass = 'notification-error';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.error?.message || 'Une erreur est survenue lors de l\'envoi de la demande';
      }
    });
  }

  startCountdown(): void {
    this.isResendDisabled = true;
    this.countdown = 60;

    this.countdownInterval = setInterval(() => {
      this.countdown--;
      this.petitmessage = `Vous n'avez pas reçu l'e-mail ? Réessayez dans ${this.countdown} sec`;

      if (this.countdown <= 0) {
        clearInterval(this.countdownInterval);
        this.isResendDisabled = false;
        this.petitmessage = 'Vous n\'avez pas reçu l\'e-mail ?';
      }
    }, 1000);
  }

  resendEmail(): void {
    if (!this.isResendDisabled) {
      this.onSubmit();
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
    this.showResultMessage = false;
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }
}
