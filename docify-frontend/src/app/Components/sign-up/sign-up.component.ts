import { Component } from '@angular/core';
import { SignUpDTORequest } from '../../Models/SignUpDTOResquest';
import { UserService } from '../../Services/user.service';
import { SignUpDTOResponse } from '../../Models/SignUpDTOResponse';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule, NgIf } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';


@Component({
  selector: 'app-sign-up',
  imports: [
    NgIf, CommonModule, FormsModule, ReactiveFormsModule
  ],
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.css'
})
export class SignUpComponent {
  // Replace the simple object with a FormGroup
  signUpForm: FormGroup;

  // Variables pour gérer le popup
  popupMessage: string = '';
  isSuccess: boolean = false;
  showDialog: boolean = false;

  // Variables pour les types de mot de passe
  passwordType1: string = 'password';
  passwordType2: string = 'password';

  // Variables pour les icônes de l'œil
  passwordIconClass1: string = 'fa-eye';
  passwordIconClass2: string = 'fa-eye';

  constructor(
    private userService: UserService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.signUpForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2),Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      prenom: ['', [Validators.required, Validators.minLength(2),Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, { validator: this.passwordMatchValidator });
  }

  // Custom validator to check if passwords match
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  // Méthode pour soumettre le formulaire
  signup() {
    if (this.signUpForm.invalid) {
      this.signUpForm.markAllAsTouched();
      return;
    }

    const formValues = this.signUpForm.value;

    const signUpRequest: SignUpDTORequest = {
      ...formValues,
      idCreateur: 1 // ID du créateur web
    };

    this.userService.signup1(signUpRequest).subscribe({
      next: (response: SignUpDTOResponse<any>) => {
        if (response.status === 'success') {
          this.popupMessage = response.message || 'Inscription réussie !';
          this.isSuccess = true;
        } else {
          this.popupMessage = response.message || 'Erreur lors de l\'inscription';
          this.isSuccess = false;
        }
        this.showDialog = true;
      },
      error: (err: HttpErrorResponse) => {
        this.popupMessage = err.error?.message || 'Une erreur est survenue lors de l\'inscription.';
        this.isSuccess = false;
        this.showDialog = true;
        console.error(err);
      }
    });
  }


  // Helper methods to access form controls for validation messages
  get nom() { return this.signUpForm.get('nom') as any; }
  get prenom() { return this.signUpForm.get('prenom') as any; }
  get email() { return this.signUpForm.get('email') as any; }
  get password() { return this.signUpForm.get('password') as any; }
  get confirmPassword() { return this.signUpForm.get('confirmPassword') as any; }

  // Rest of your existing methods...
  togglePassword(passwordNumber: number): void {
    if (passwordNumber === 1) {
      this.passwordType1 = this.passwordType1 === 'password' ? 'text' : 'password';
      this.passwordIconClass1 = this.passwordIconClass1 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    } else if (passwordNumber === 2) {
      this.passwordType2 = this.passwordType2 === 'password' ? 'text' : 'password';
      this.passwordIconClass2 = this.passwordIconClass2 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    }
  }

  connecter() {
    this.showDialog = false;
    this.router.navigate(['/login']);
  }

  closePopup() {
    this.showDialog = false;
  }
}
