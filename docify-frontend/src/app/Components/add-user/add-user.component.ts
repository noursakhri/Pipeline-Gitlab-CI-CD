import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as bootstrap from 'bootstrap';
import { LeftColumnComponent } from "../left-column/left-column.component";
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { MatDialog } from '@angular/material/dialog';
import { Router, RouterLink } from '@angular/router';
import { Role } from '../../Models/Role';
import { SignUpDTORequest } from '../../Models/SignUpDTOResquest';
import { UserService } from '../../Services/user.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../Models/User'; // Ajoutez cette ligne d'importation explicite
import { MatSnackBar } from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [CommonModule, LeftColumnComponent, CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css']
})
export class AddUserComponent implements OnInit {
  currentUser!: User;
  unreadNotificationsCount = 0;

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
  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadUnreadNotifications(); // Ajoutez cette ligne
    // Vérifier les nouvelles notifications toutes les minutes
    timer(0, 1000).subscribe(() => this.loadUnreadNotifications());}


  openModalNotification(): void {
    this.userService.getCurrentUser().subscribe(user => {
      // Marquer toutes les notifications comme lues lors de l'ouverture
      this.notificationService.markAllAsRead(user.id).subscribe(() => {
        this.unreadNotificationsCount = 0;

        // Ouvrir le modal
        const dialogRef = this.dialog.open(NotificationComponentComponent, {
          width: '30%',
          height: '75%',
          maxWidth: '100%',
          disableClose: false,
          position: {
            right: '1%',
            top: '4%'
          }
        });

        dialogRef.afterClosed().subscribe(() => {
          // Recharger les notifications si nécessaire
          this.loadUnreadNotifications();
        });
      });
    });
  }

  loadUnreadNotifications(): void {
    this.userService.getCurrentUser().subscribe(user => {
      this.notificationService.getUnreadNotificationsCount(user.id).subscribe(count => {
        this.unreadNotificationsCount = count;
      });
    });
  }

  userForm: FormGroup;
  isFormValid = false;
  private snackBar = inject(MatSnackBar);

  constructor(
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private fb: FormBuilder
    , private notificationService: NotificationService

  ) {
    this.userForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      prenom: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
      ]],
      confirmPassword: ['', Validators.required],
      role: [Role.USER, Validators.required]
    }, { validator: this.passwordMatchValidator });

    // Surveiller les changements du formulaire
    this.userForm.valueChanges.subscribe(() => {
      this.isFormValid = this.userForm.valid;
    });
  }

  // Validator personnalisé pour vérifier que les mots de passe correspondent
  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    if (password !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ mismatch: true });
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
    }
    return null; // Toujours retourner null car nous gérons les erreurs manuellement
  }



  // Mettre à jour l'objet user avec les valeurs du formulaire
  updateUserObject() {
    this.user = {
      nom: this.userForm.get('nom')?.value,
      prenom: this.userForm.get('prenom')?.value,
      email: this.userForm.get('email')?.value,
      password: this.userForm.get('password')?.value,
      confirmPassword: this.userForm.get('confirmPassword')?.value,
      role: this.userForm.get('role')?.value,
      idCreateur: this.currentUser.id
    };
  }
  showValidationErrors = false;

  // Modifier Confirmationmodal pour vérifier la validité du formulaire
  Confirmationmodal() {
    // Marquer tous les champs comme touchés pour afficher les erreurs
    this.userForm.markAllAsTouched();

    // Activer l'affichage des erreurs
    this.showValidationErrors = true;

    // Marquer tous les champs comme touchés
    this.userForm.markAllAsTouched();

    if (this.userForm.invalid) {
      return; // Ne pas continuer si le formulaire est invalide
    }

    this.updateUserObject();

    // Réinitialiser les messages
    this.message = '';
    this.messagetitle = '';
    this.error = '';
    this.isSubmitting = false;

    const modal = document.getElementById('userCreatedModal');
    if (modal) {
      const modalInstance = new bootstrap.Modal(modal);
      modalInstance.show();
    }
  }




  // ✅ Liste des rôles à afficher dans le <select>
  roles = Object.values(Role);

  // ✅ Objet utilisé pour le formulaire
  user: SignUpDTORequest = {
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: Role.USER,
    idCreateur: 0
  };







  message: string = '';
  messagetitle: string = '';
  error: string = '';
  isSubmitting = false;  // Propriété pour suivre l'état de soumission



  isSuccess: boolean = false; // Ajoutez cette propriété

  // Modifiez votre onSubmit() comme ceci:
  onSubmit(): void {
    this.isSubmitting = true;

    // Ajouter l'idCreateur statique ici
    this.userService.creeruser1(this.user).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response) {
          this.isSuccess = true; // Succès
          this.messagetitle = 'Succès';
          this.message = 'Compte créé avec succès.';
          this.snackBar.open(this.message, 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });
        } else {
          this.isSuccess = false; // Échec
          this.messagetitle = 'Échec';
          this.message = 'Email déjà utilisé.';
          this.snackBar.open(this.message, 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
        }
      },
      error: (err) => {
        this.isSubmitting = false;
        this.isSuccess = false; // Échec
        this.error = err.error || 'Une erreur est survenue';
        this.messagetitle = 'Erreur';
        this.message = this.error;
        this.snackBar.open(this.message, 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-error'],
        });
      }
    });
  }







  closeModal(): void {
    // Fermer le modal
    const modalElement = document.getElementById('userCreatedModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      modal.hide();  // Fermer le modal

      // Réinitialiser le formulaire et les messages
      this.resetForm();
    }
  }
  closeModal1(): void {
    // Fermer le modal
    const modalElement = document.getElementById('userCreatedModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      modal.hide();  // Fermer le modal

      // Naviguer vers la route '/userslist'
      this.router.navigate(['/userslist']);
    }
  }

  resetForm(): void {
    this.showValidationErrors = false;

    // Réinitialiser le formulaire
    this.userForm.reset({
      nom: '',
      prenom: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: Role.USER
    });

    // Réinitialiser les messages
    this.message = '';
    this.messagetitle = '';
    this.error = '';
    this.isSubmitting = false;

    // Fermer le modal s'il est ouvert
    const modalElement = document.getElementById('userCreatedModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }

    // Réinitialiser l'objet user (optionnel, car maintenant on utilise le FormGroup)
    this.user = {
      nom: '',
      prenom: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: Role.USER,
      idCreateur: 0
    };
  }





  // Ajoutez cette propriété à votre classe JetesteComponent
  showPassword = false;
  showConfirmPassword = false;

  // Ajoutez cette méthode à votre classe JetesteComponent
  togglePassword(field: 'password' | 'confirmPassword'): void {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }


  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }

  protected readonly window = window;
}
