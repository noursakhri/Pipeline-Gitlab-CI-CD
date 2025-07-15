import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { LeftColumnComponent } from "../left-column/left-column.component";
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { UserDTO } from '../../Models/UserDTO'; // Assurez-vous que ce modèle existe
import { UserService } from '../../Services/user.service';
import { FormsModule } from '@angular/forms';
import { User } from '../../Models/User';
import { ActionHistorique } from '../../Models/ActionHistorique';
import { ActionHistoriqueService } from '../../Services/action-historique.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-info-user',
  imports: [RouterModule,
    NgIf,
    LeftColumnComponent, CommonModule, FormsModule
  ],
  templateUrl: './info-user.component.html',
  styleUrl: './info-user.component.css'
})
export class InfoUserComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User;
  userActions: ActionHistorique[] = [];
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

  user!: UserDTO;  // Utilisation de UserDTO

  constructor(private snackBar: MatSnackBar,private actionHistoriqueService: ActionHistoriqueService, private route: ActivatedRoute, private userService: UserService, private dialog: MatDialog, private router: Router, private notificationService: NotificationService) { }

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadUserActions();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.userService.getUserById(id).subscribe({
        next: (data) => {
          this.user = data;  // D'abord, tu récupères le user
          this.loadUserActions(); // Ensuite seulement, tu charges les actions
        },
        error: (err) => console.error('Erreur de récupération:', err)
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


  loadUserActions() {
    console.log(this.user);
    if (this.user && this.user.id) {
      this.actionHistoriqueService.getActionsByUserId(this.user.id).subscribe({
        next: (actions) => {
          console.log(this.userActions);
          this.userActions = actions;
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

  activePopup: string | null = null;

  toggleSortPopup(type: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activePopup = this.activePopup === type ? null : type;
  }

  sortBy(type: string): void {
    console.log(`Tri par ${type === 'recent' ? 'plus récent' : 'plus ancien'}`);
    this.activePopup = null;
  }

  // État pour afficher le popup de confirmation de desactivation
  showDesactivDialog: boolean = false;
  // Méthode pour afficher le popup de confirmation de desactivation
  showDesactivConfirmationPopup() {
    this.showDesactivDialog = true;
  }
  desactiverUtilisateur(): void {
    if (this.user && this.user.id) {
      this.userService.desactiverUser(this.user.id, this.currentUser.id).subscribe({
        next: (message) => {
          console.log('Utilisateur désactivé avec succès:', message);

          // ✅ Snackbar de succès
          this.snackBar.open('Utilisateur désactivé avec succès.', 'Fermer', {
            duration: 3000,
            verticalPosition: 'bottom',
            panelClass: ['snackbar-success']
          });

          const targetUrl = `/infouser/${this.user.id}`;
          this.router.navigateByUrl(targetUrl).then(() => {
            window.location.reload(); // force le rechargement complet
          });
        },
        error: (err) => {
          console.error('Erreur lors de la désactivation:', err);

          // ❌ Snackbar d'erreur
          this.snackBar.open('Erreur lors de la désactivation de l’utilisateur.', 'Fermer', {
            duration: 3000,
            verticalPosition: 'bottom',
            panelClass: ['snackbar-error']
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
    if (this.user && this.user.id) {
      this.userService.activerUser(this.user.id, this.currentUser.id).subscribe({
        next: (message) => {
          console.log('Utilisateur activé avec succès:', message);

          // ✅ Notification succès
          this.snackBar.open('Utilisateur activé avec succès.', 'Fermer', {
            duration: 3000,
            verticalPosition: 'bottom',
            panelClass: ['snackbar-success']
          });

          const targetUrl = `/infouser/${this.user.id}`;
          this.router.navigateByUrl(targetUrl).then(() => {
            window.location.reload();
          });
        },
        error: (err) => {
          console.error('Erreur lors de l’activation:', err);

          // ❌ Notification erreur
          this.snackBar.open('Erreur lors de l’activation de l’utilisateur.', 'Fermer', {
            duration: 3000,
            verticalPosition: 'bottom',
            panelClass: ['snackbar-error']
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
