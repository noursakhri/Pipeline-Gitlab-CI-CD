import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, NgForOf, NgIf } from "@angular/common";
import { LeftColumnComponent } from '../left-column/left-column.component';
import { Router, RouterModule } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import { UserStatus } from '../../Models/UserStatus';
import { FormsModule } from '@angular/forms';
import { UserDTO } from '../../Models/UserDTO';
import { Role } from '../../Models/Role';
import { MatSnackBar } from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-users-list',
  imports: [NgForOf, NgIf, LeftColumnComponent, RouterModule, CommonModule, FormsModule],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css'
})
export class UsersListComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User;
  selectedUserIds: number[] = [];
  allUsers: UserDTO[] = []; // Tous les contacts chargés
  filteredUsers: UserDTO[] = [];
  displayedUsers: UserDTO[] = []; // Contacts affichés (après pagination)
  pageSize = 10;  // Nombre d'éléments par page
  currentPage = 0;
  roles: Role[] = [];
  private snackBar = inject(MatSnackBar);
  filters = {
    nom: '',
    prenom: '',
    email: '',
    role: '',
    status: '' as UserStatus | '',
    dateCreation: '' // Nouveau filtre pour la date de création
  };

  getDisplayedRange(): string {
    if (this.filteredUsers.length === 0) return '0-0';

    const start = (this.currentPage * this.pageSize) + 1;
    const end = Math.min((this.currentPage + 1) * this.pageSize, this.filteredUsers.length);
    return `${start}-${end}`;
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.pageSize);
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages() - 1) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  private updatePaginatedData(): void {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedUsers = this.filteredUsers.slice(startIndex, endIndex);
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


  // État pour afficher le popup de filtres
  showFiltersPopup: boolean = false;

  constructor(private dialog: MatDialog, private userService: UserService, private router: Router, private notificationService: NotificationService) { }

  ngOnInit(): void {
    this.loadCurrentUser();
    this.getAllUsers();
    this.loadroles()


    // Fermer les popups si on clique ailleurs
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      // Ne pas fermer si on clique sur le bouton de filtres ou dans le popup
      if (!target.closest('.button-base') && !target.closest('.filters-popup-content')) {
        this.activePopup = null;
        // Ne pas fermer le popup de filtres si on clique dedans
        if (!target.closest('.filters-popup-content')) {
          this.showFiltersPopup = false;
        }
      }
    });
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


  getAllUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.allUsers = data;
        this.filteredUsers = [...data];
        this.updatePaginatedData(); // Ajoutez cette ligne
      },
      error: (err) => {
        console.error('Erreur lors du chargement des utilisateurs :', err);
      }
    });
  }

  toggleSelection(id: number): void {
    if (this.selectedUserIds.includes(id)) {
      this.selectedUserIds = this.selectedUserIds.filter(uid => uid !== id);
    } else {
      this.selectedUserIds.push(id);
    }
  }


  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }
  // Convertir l'enum FormatDoc en array de string
  loadroles(): void {
    this.roles = Object.values(Role);
  }

  // Afficher/masquer le popup de filtres
  toggleFiltersPopup(event: MouseEvent): void {
    event.stopPropagation();
    this.showFiltersPopup = !this.showFiltersPopup;
  }

  // Appliquer les filtres
  // Dans users-list.component.ts
  applyFilters(): void {
    this.currentPage = 0;

    this.filteredUsers = this.allUsers.filter(user => {
      const matchNom = !this.filters.nom || user.nom.toLowerCase().includes(this.filters.nom.toLowerCase());
      const matchPrenom = !this.filters.prenom || user.prenom.toLowerCase().includes(this.filters.prenom.toLowerCase());
      const matchEmail = !this.filters.email || user.email.toLowerCase().includes(this.filters.email.toLowerCase());
      const matchRole = !this.filters.role || user.role.toLowerCase().includes(this.filters.role.toLowerCase());
      const matchStatus = !this.filters.status || user.status === this.filters.status;

      // Nouveau filtre pour la date de création
      const matchDate = !this.filters.dateCreation ||
        new Date(user.datecreation).toISOString().split('T')[0] === this.filters.dateCreation;

      return matchNom && matchPrenom && matchEmail && matchRole && matchStatus && matchDate;
    });
    this.updatePaginatedData(); // Ajoutez cette ligne

    this.showFiltersPopup = false;
  }
  // Réinitialiser les filtres
  resetFilters(): void {
    this.filters = {
      nom: '',
      prenom: '',
      email: '',
      role: '',
      status: '',
      dateCreation: ''
    };
    this.currentPage = 0;
    this.filteredUsers = [...this.allUsers];
    this.updatePaginatedData();
    this.showFiltersPopup = false;
  }


  // État
  showactivationConfirmDialog: boolean = false;
  // Cette méthode déclenche l'affichage du popup de activation
  showactivationPopup() {
    this.showactivationConfirmDialog = true;
  }
  // Cette méthode est appelée lorsque l'utilisateur confirme la activation
  activerSelectedUsers(): void {
    const idsToDesactiver = [...this.selectedUserIds];

    idsToDesactiver.forEach(id => {
      this.userService.activerUser(id,this.currentUser.id).subscribe({
        next: () => {
          // Met à jour l'état de l'utilisateur dans la liste
          const user = this.allUsers.find(u => u.id === id);
          if (user) {
            user.status = UserStatus.ACTIF; // ou user.enabled = false, selon ton modèle
          }
          // On vide la sélection
          this.selectedUserIds = this.selectedUserIds.filter(uid => uid !== id);
          this.snackBar.open('utilisateur(s) activé(s)', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });
        },
        error: (err) => {
          console.error(`Erreur lors de la désactivation de l'utilisateur ${id} :`, err);
        }
      });
    });

    this.showactivationConfirmDialog = false;
  }

  // Cette méthode est appelée lorsque l'utilisateur annule la suppression
  cancelactivation() {
    this.showactivationConfirmDialog = false;
  }

  // État pour afficher le popup de confirmation de desactivation
  showDesactivDialog: boolean = false;
  // Méthode pour afficher le popup de confirmation de desactivation
  showDesactivConfirmationPopup() {
    this.showDesactivDialog = true;
  }

  desactiverUser(): void {
    const idsToDesactiver = [...this.selectedUserIds];

    idsToDesactiver.forEach(id => {
      this.userService.desactiverUser(id,this.currentUser.id).subscribe({
        next: () => {
          // Met à jour l'état de l'utilisateur dans la liste
          const user = this.allUsers.find(u => u.id === id);
          if (user) {
            user.status = UserStatus.INACTIF; // ou user.enabled = false, selon ton modèle
          }
          // On vide la sélection
          this.selectedUserIds = this.selectedUserIds.filter(uid => uid !== id);
          this.snackBar.open('utilisateur(s) désactivé(s)', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });
        },
        error: (err) => {
          console.error(`Erreur lors de la désactivation de l'utilisateur ${id} :`, err);
        }
      });
    });

    this.showDesactivDialog = false;
  }

  // Méthode pour annuler l'archivage
  canceldesactivation() {
    this.showDesactivDialog = false;
  }



  // popup du fleche de date
  activePopup: string | null = null; // Stocke quel popup est ouvert

  toggleSortPopup(type: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activePopup = this.activePopup === type ? null : type; // Ferme si déjà ouvert, sinon l'affiche
  }

  sortBy(type: string): void {
    // Crée une copie du tableau pour déclencher le changement de détection
    const filteredCopy = [...this.filteredUsers];

    if (type === 'recent') {
      filteredCopy.sort((a, b) => new Date(b.datecreation).getTime() - new Date(a.datecreation).getTime());
    } else {
      filteredCopy.sort((a, b) => new Date(a.datecreation).getTime() - new Date(b.datecreation).getTime());
    }

    this.filteredUsers = filteredCopy;
    this.currentPage = 0; // Réinitialise à la première page
    this.updatePaginatedData(); // Met à jour l'affichage
    this.activePopup = null;
  }




  protected readonly window = window;
  protected readonly UserStatus = UserStatus;
}
