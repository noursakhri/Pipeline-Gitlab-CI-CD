import {Component, OnInit} from '@angular/core';
import {User} from '../../Models/User';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {UserStatus} from '../../Models/UserStatus';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {UserService} from '../../Services/user.service';
import {ContactService} from '../../Services/contact.service';
import {Contact} from '../../Models/Contact';
import {LeftColumnComponent} from '../left-column/left-column.component';
import {NgForOf, NgIf} from '@angular/common';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-contactupdate',
  imports: [LeftColumnComponent, NgForOf, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './contactupdate.component.html',
  styleUrl: './contactupdate.component.css'
})
export class ContactupdateComponent implements OnInit {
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

  contactForm: FormGroup;
  isFormValid = false;

  statuses = Object.values(UserStatus);
  constructor(private snackBar: MatSnackBar,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private fb: FormBuilder,
    private contactService: ContactService,
     private notificationService: NotificationService

  ) {
    // Form init
    this.contactForm = this.fb.group({ code: ['', [Validators.required, Validators.minLength(2)]],
      libelle: ['', [Validators.required, Validators.minLength(2)]],
      nom: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      prenom: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      numerotelephone: ['', [Validators.required, Validators.pattern(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,3}[-\s\.]?[0-9]{3,8}$/)]],
      email: ['', [Validators.required, Validators.email]],
      siteweb: ['', [Validators.minLength(2)]],
      entreprise: ['', [Validators.required, Validators.minLength(2)]],
      positionEntreprise: ['', [Validators.required, Validators.minLength(2)]],
      adresse: ['', [Validators.minLength(2)]],
      datecreation: [new Date().toISOString()],
      status: ['', Validators.required]  // Statut obligatoire
    });


// Suivi de validité du formulaire
    this.contactForm.valueChanges.subscribe(() => {
      this.isFormValid = this.contactForm.valid;
    });

  }

  contactId!: number;

  ngOnInit(): void {
    this.loadCurrentUser();

    // Récupérer l'ID du contact à partir des paramètres de l'URL
    this.contactId = +this.route.snapshot.paramMap.get('id')!;

    // Assurez-vous que contactId n'est pas undefined
    if (this.contactId) {
      this.contactService.getContactById(this.contactId).subscribe(contact => {
        this.contactForm.patchValue({
          code: contact.code,
          libelle: contact.libelle,
          nom: contact.nom,
          prenom: contact.prenom,
          numerotelephone: contact.numerotelephone,
          email: contact.email,
          siteweb: contact.siteweb,
          entreprise: contact.entreprise,
          positionEntreprise: contact.positionEntreprise,
          adresse: contact.adresse,
          status: contact.status
        });
      });
    } else {
      console.error('ID de contact invalide');
    }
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


  showValidationErrors = false;
  // État
  showConfirmDialog: boolean = false;
  // Cette méthode déclenche l'affichage du popup de modificatuon
  showmodifPopup() {
    // Activer l'affichage des erreurs
    this.showValidationErrors = true;

    // Marquer tous les champs comme touchés
    this.contactForm.markAllAsTouched();

    if (this.contactForm.invalid) {
      return; // Ne pas continuer si le formulaire est invalide
    }
    this.showConfirmDialog = true;}
  // Cette méthode est appelée lorsque l'utilisateur confirme la modification
  onSubmit(): void {
    const updatedContact: Contact = this.contactForm.value;

    this.contactService.updateContact(this.contactId, updatedContact, this.currentUser.id).subscribe({
      next: () => {
        // ✅ Snackbar de succès
        this.snackBar.open('Contact mis à jour avec succès', 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-success'],
        });

        this.router.navigate(['/infocontact', this.contactId]);
      },
      error: err => {
        console.error('Erreur lors de la mise à jour', err);

        // ❌ Snackbar d’erreur
        this.snackBar.open('Erreur lors de la mise à jour du contact', 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-error'],
        });
      }
    });
  }
  // Cette méthode est appelée lorsque l'utilisateur annule la modification
  cancelmodifier() {
    this.showConfirmDialog = false;}

  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }
  protected readonly window = window;

}
