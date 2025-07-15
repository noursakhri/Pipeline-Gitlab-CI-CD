import {Component, OnInit} from '@angular/core';
import {DatePipe, NgForOf, NgIf} from '@angular/common';
import {LeftColumnComponent} from "../left-column/left-column.component";
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {Contact} from '../../Models/Contact';
import {ContactService} from '../../Services/contact.service';
import {HistoriqueContact} from '../../Models/HistoriqueContact';
import {HistoriqueContactService} from '../../Services/historique-contact.service';
import {User} from '../../Models/User';
import {UserService} from '../../Services/user.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-info-contact',
  imports: [NgIf, LeftColumnComponent, DatePipe, RouterModule, NgForOf],
  templateUrl: './info-contact.component.html',
  styleUrl: './info-contact.component.css'
})
export class InfoContactComponent implements OnInit{
  unreadNotificationsCount = 0;

  currentUser!: User;

  contact!: Contact;
  contactActions: HistoriqueContact[] = [];

  constructor(
    private contactService: ContactService,
    private route: ActivatedRoute,private dialog: MatDialog,private router: Router,
    private historiquecontactService : HistoriqueContactService,
    private userService: UserService,
    private snackBar: MatSnackBar
    , private notificationService: NotificationService

  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();


    this.loadUserActions();


    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.contactService.getContactById(id).subscribe({
        next: (data: Contact) => {
          this.contact = data;
          this.loadUserActions(); // Ensuite seulement, tu charges les actions

        },
        error: (err) => {
          console.error('Erreur lors du chargement du contact', err);
        }
      });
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
  loadUserActions() {
    console.log(this.contact);
    if (this.contact && this.contact.id) {
      this.historiquecontactService.getActionsByUserId(this.contact.id).subscribe({
        next: (actions) => {
          console.log(this.contactActions);
          this.contactActions = actions;
        },
        error: (err) => {
          console.error('Erreur chargement historique :', err);
        }
      });
    }
  }

  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }

// popup du fleche de date

  activePopup: string | null = null; // Stocke quel popup est ouvert

  toggleSortPopup(type: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activePopup = this.activePopup === type ? null : type; // Ferme si déjà ouvert, sinon l'affiche
  }

  sortBy(type: string): void {
    console.log(`Tri par ${type === 'recent' ? 'plus récent' : 'plus ancien'}`);
    this.activePopup = null; // Ferme le popup après sélection
  }




  // État pour afficher le popup de confirmation de desactivation
  showDesactivDialog: boolean = false;
  // Méthode pour afficher le popup de confirmation de desactivation
  showDesactivConfirmationPopup() {
    this.showDesactivDialog = true;
  }
  desactiverUtilisateur(): void {
    if (this.contact && this.contact.id) {
      this.contactService.desactiverContact(this.contact.id, this.currentUser.id).subscribe({
        next: (message) => {
          console.log('Contact désactivé avec succès:', message);

          this.snackBar.open('Utilisateur désactivé avec succès', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });

          const targetUrl = `/infocontact/${this.contact.id}`;
          this.router.navigateByUrl(targetUrl).then(() => {
            window.location.reload();
          });
        },
        error: (err) => {
          console.error('Erreur lors de la désactivation:', err);

          this.snackBar.open('Erreur lors de la désactivation de l’utilisateur', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
        }
      });
    }

    this.showDesactivDialog = false;
  }
  // Méthode pour annuler l'archivage
  canceldesactivation() {
    this.showDesactivDialog = false;
  }

  // État
  showactivationConfirmDialog: boolean = false;
  // Cette méthode déclenche l'affichage du popup de activation
  showactivationPopup() {
    this.showactivationConfirmDialog = true;
  }
  // Cette méthode est appelée lorsque l'utilisateur confirme la activation
  activerUser(): void {
    if (this.contact && this.contact.id) {
      this.contactService.activerContact(this.contact.id, this.currentUser.id).subscribe({
        next: (message) => {
          console.log('Contact activé avec succès:', message);

          this.snackBar.open('Utilisateur activé avec succès', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });

          const targetUrl = `/infocontact/${this.contact.id}`;
          this.router.navigateByUrl(targetUrl).then(() => {
            window.location.reload(); // recharge complet
          });
        },
        error: (err) => {
          console.error('Erreur lors de l’activation:', err);

          this.snackBar.open('Erreur lors de l’activation de l’utilisateur', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
        }
      });
    }

    this.showactivationConfirmDialog = false;
  }

  // Cette méthode est appelée lorsque l'utilisateur annule la activation
  cancelactivation() {
    this.showactivationConfirmDialog = false;
  }

    protected readonly window = window;
}
