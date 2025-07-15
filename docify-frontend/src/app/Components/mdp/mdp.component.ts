import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ChangePasswordDTO } from '../../Models/ChangePasswordDTO';

@Component({
  selector: 'app-mdp',
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './mdp.component.html',
  styleUrl: './mdp.component.css'
})
export class MdpComponent implements OnInit {
  currentUser!: User;
  changePasswordForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';

  // Variables pour les types de mot de passe
  passwordType1: string = 'password';
  passwordType2: string = 'password';
  passwordType3: string = 'password';

  // Variables pour les icônes de l'œil
  passwordIconClass1: string = 'fa-eye';
  passwordIconClass2: string = 'fa-eye';
  passwordIconClass3: string = 'fa-eye';

  constructor(
    private userService: UserService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.changePasswordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, { validator: this.passwordMatchValidator });

  }

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.userService.getCurrentUser().subscribe(
      user => {
        this.currentUser = user;
      },
      error => {
        console.error('Erreur lors du chargement du profil', error);
      }
    );
  }

  // Validateur personnalisé pour vérifier que les nouveaux mots de passe correspondent
  passwordMatchValidator(form: FormGroup) {
    return form.get('newPassword')?.value === form.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  // Méthode pour basculer entre texte et mot de passe
  togglePassword(passwordNumber: number): void {
    if (passwordNumber === 1) {
      this.passwordType1 = this.passwordType1 === 'password' ? 'text' : 'password';
      this.passwordIconClass1 = this.passwordIconClass1 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    } else if (passwordNumber === 2) {
      this.passwordType2 = this.passwordType2 === 'password' ? 'text' : 'password';
      this.passwordIconClass2 = this.passwordIconClass2 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    } else if (passwordNumber === 3) {
      this.passwordType3 = this.passwordType3 === 'password' ? 'text' : 'password';
      this.passwordIconClass3 = this.passwordIconClass3 === 'fa-eye' ? 'fa-eye-slash' : 'fa-eye';
    }
  }

  onSubmit(): void {
    if (this.changePasswordForm.invalid) {
      this.errorMessage = 'Veuillez remplir tous les champs correctement';
      return;
    }

    if (!this.currentUser?.id) {
      this.errorMessage = 'Utilisateur non identifié';
      return;
    }

    const changePasswordData: ChangePasswordDTO = {
      oldPassword: this.changePasswordForm.value.oldPassword,
      newPassword: this.changePasswordForm.value.newPassword
    };

    this.userService.changePassword(this.currentUser.id, changePasswordData).subscribe({
      next: (response) => {
        this.successMessage = 'Mot de passe changé avec succès';
        this.errorMessage = '';
        // Redirection ou reset du formulaire après succès
        setTimeout(() => {
          this.router.navigate(['/profil']);
        }, 2000);
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.errorMessage = error.error || 'Une erreur est survenue lors du changement de mot de passe';
        this.successMessage = '';
      }
    });
  }
  navigateToProfile() {
    this.router.navigate(['/profiladmin']);
  }

}
