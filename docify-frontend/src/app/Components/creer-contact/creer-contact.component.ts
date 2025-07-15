import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import { ContactService } from '../../Services/contact.service';
import { Router, RouterLink } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Contact } from '../../Models/Contact';
import { LeftColumnComponent } from '../left-column/left-column.component';
import { NgForOf, NgIf } from '@angular/common';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-creer-contact',
  standalone: true,
  imports: [
    LeftColumnComponent,
    ReactiveFormsModule,
    NgIf,
    RouterLink
  ],
  templateUrl: './creer-contact.component.html',
  styleUrls: ['./creer-contact.component.css']
})
export class CreerContactComponent implements OnInit {
  selectedFile: File | null = null;
  unreadNotificationsCount = 0;

  fileName: string = '';
  contactForm!: FormGroup;
  currentUser!: User;
  submitted: boolean = false;
  private snackBar = inject(MatSnackBar);

  constructor(
    private dialog: MatDialog,
    private fb: FormBuilder,
    private userService: UserService,
    private contactService: ContactService,
    private router: Router
    , private notificationService: NotificationService

  ) { }

  ngOnInit(): void {
    this.loadCurrentUser();
    this.initForm();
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


  initForm(): void {
    this.contactForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(2)]],
      libelle: ['', [Validators.required, Validators.minLength(2)]],
      nom: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      prenom: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      numerotelephone: ['', [Validators.required, Validators.pattern(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,3}[-\s\.]?[0-9]{3,8}$/)]],
      email: ['', [Validators.required, Validators.email]],
      siteweb: ['', [Validators.minLength(2)]],
      entreprise: ['', [Validators.required, Validators.minLength(2)]],
      positionEntreprise: ['', [Validators.required, Validators.minLength(2)]],
      adresse: ['', [Validators.minLength(2)]],
      status: 'ACTIF',
      datecreation: [new Date().toISOString()],
    });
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

  onSubmit(navigateAfterSave: boolean = true): void {
    this.submitted = true;
    this.markFormGroupTouched(this.contactForm);

    if (!this.currentUser || !this.contactForm.valid) {
      console.error('Formulaire invalide ou utilisateur non chargé');
      console.log('Erreurs de formulaire:', this.getFormErrors());
      this.snackBar.open('Formulaire invalide ou utilisateur non chargé', 'Fermer', {
        duration: 5000,
        panelClass: ['snackbar-error'],
      });
      return;
    }

    const contact: Contact = {
      ...this.contactForm.value,
      id: 0,
      datecreation: new Date().toISOString(),
      derniereconnexion: null,
      status: 'ACTIF'
    };

    this.contactService.creerContact(this.currentUser.id, contact).subscribe({
      next: () => {
        console.log('Contact créé avec succès');
        this.snackBar.open('Contact créé avec succès', 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-success'],
        });
        if (navigateAfterSave) {
          this.router.navigate(['/contactlist']);
        } else {
          this.contactForm.reset();
          this.initForm();
        }
      },
      error: err => {
        console.error('Erreur lors de la création du contact', err);
        this.snackBar.open('Erreur lors de la création du contact', 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-error'],
        });
        // Ajouter ici la gestion des erreurs serveur
      }
    });
  }

  saveAndAddAnother(): void {
    this.onSubmit(false);
  }

  // Méthode utilitaire pour marquer tous les champs comme touchés
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  // Méthode pour obtenir toutes les erreurs du formulaire
  private getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.contactForm.controls).forEach(key => {
      const controlErrors = this.contactForm.get(key)?.errors;
      if (controlErrors) {
        errors[key] = controlErrors;
      }
    });
    return errors;
  }


  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }
}
