import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SendService } from '../../Services/send.service';

@Component({
  selector: 'app-verification',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './verification.component.html',
  styleUrls: ['./verification.component.css']
})
export class VerificationComponent {
  public emailControl = new FormControl('', [
    Validators.required,
    Validators.email
  ]);


  get isEmailInvalid(): boolean {
    return this.emailControl.invalid && (this.emailControl.dirty || this.emailControl.touched);
  }
  get emailError() {
    if (this.emailControl.hasError('required')) {
      return 'Email est requis';
    }
    return this.emailControl.hasError('email') ? 'Veuillez entrer une adresse email valide\n' : '';
  }

  emailSent: boolean | null = null;
  message: string = '';
  messageClass: string = '';

  constructor(private mailService: SendService) {}




  sendEmail(): void {
    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      return;
    }

    const email = this.emailControl.value;
    if (!email) return;

    this.mailService.sendEmail(email).subscribe({
      next: (response) => {
        if (response) {
          this.emailSent = true;
          this.message = 'Un e-mail de réinitialisation de mot de passe a été envoyé. Veuillez vérifier votre boîte de réception.';
          this.messageClass = 'notification-success';
        } else {
          this.emailSent = false;
          this.message = 'L\'adresse e-mail n\'est pas inscrite. Veuillez vérifier votre inscription.';
          this.messageClass = 'notification-error';
        }
      },
      error: (err) => {
        this.emailSent = false;
        this.message = 'Une erreur est survenue lors de l\'envoi de l\'email.';
        this.messageClass = 'notification-error';
      }
    });
  }

}
