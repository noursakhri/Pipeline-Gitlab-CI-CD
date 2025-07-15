import {Component, OnInit} from '@angular/core';
import {LeftColumnComponent} from "../left-column/left-column.component";
import {CommonModule, NgIf} from "@angular/common";
import { RouterLink} from "@angular/router";
import {MatDialog} from '@angular/material/dialog';
import {User} from '../../Models/User';
import {UserService} from '../../Services/user.service';
import {ActionHistorique} from '../../Models/ActionHistorique';
import {ActionHistoriqueService} from '../../Services/action-historique.service';
import {NotificationService} from '../../Services/notification.service';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {timer} from 'rxjs';

@Component({
  selector: 'app-profil-admin',
    imports: [
        LeftColumnComponent,
        NgIf,
        RouterLink,
      CommonModule,
    ],
  templateUrl: './profil-admin.component.html',
  styleUrl: './profil-admin.component.css'
})
export class ProfilAdminComponent implements OnInit {
  unreadNotificationsCount = 0;

  userActions: ActionHistorique[] = [];

  currentUser!: User;
  loadCurrentUser(): void {
    this.userService.getCurrentUser().subscribe(
      user => {
        this.currentUser = user;
        this.loadUserActions();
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


  constructor(private dialog: MatDialog,private actionHistoriqueService: ActionHistoriqueService,private userService: UserService, private notificationService: NotificationService) { }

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


  loadUserActions() {
    console.log(this.currentUser);
    if (this.currentUser && this.currentUser.id) {
      this.actionHistoriqueService.getActionsByUserId(this.currentUser.id).subscribe({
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


  protected readonly window = window;
}
