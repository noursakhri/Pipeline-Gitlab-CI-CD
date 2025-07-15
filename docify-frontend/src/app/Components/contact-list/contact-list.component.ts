import { Component, OnInit } from '@angular/core';
import { CommonModule, NgForOf, NgIf } from '@angular/common';
import { ImporterContactComponent } from '../importer-contact/importer-contact.component';
import { MatDialog } from '@angular/material/dialog';
import { LeftColumnComponent } from "../left-column/left-column.component";
import { Router, RouterModule } from '@angular/router';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import { ContactService } from '../../Services/contact.service';
import { Contact } from '../../Models/Contact';
import { FormsModule } from '@angular/forms';
import { UserStatus } from '../../Models/UserStatus';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-contact-list',
  imports: [NgForOf, NgIf, LeftColumnComponent, RouterModule, CommonModule, FormsModule,],
  templateUrl: './contact-list.component.html',
  styleUrl: './contact-list.component.css'
})
export class ContactListComponent implements OnInit {
  currentUser!: User;
  selectedContactIds: number[] = [];
  allContacts: Contact[] = []; // Tous les contacts chargés
  filteredContacts: Contact[] = []; // Contacts après filtrage
  displayedContacts: Contact[] = []; // Contacts affichés (après pagination)
  pageSize = 10;  // Nombre d'éléments par page
  currentPage = 0;
  filters = {
    nom: '',
    prenom: '',
    email: '',
    status: '' as UserStatus | '',
    dateCreation: '',
    numerotelephone: ''
  };
  unreadNotificationsCount = 0;


  getDisplayedRange(): string {
    if (this.filteredContacts.length === 0) return '0-0';

    const start = (this.currentPage * this.pageSize) + 1;
    const end = Math.min((this.currentPage + 1) * this.pageSize, this.filteredContacts.length);
    return `${start}-${end}`;
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredContacts.length / this.pageSize);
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
    this.displayedContacts = this.filteredContacts.slice(startIndex, endIndex);
  }

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private contactService: ContactService
    , private notificationService: NotificationService

  ) { }
  ngOnInit(): void {

    this.loadCurrentUser();
    this.loadContacts();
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

  loadContacts(): void {
    this.contactService.getAllContacts().subscribe(
      (data: Contact[]) => {
        this.allContacts = data;
        this.applyFilters(); // Applique les filtres et pagination
      },
      (error) => {
        console.error('Erreur lors du chargement des contacts :', error);
      }
    );
  }
  toggleSelection(id: number): void {
    if (this.selectedContactIds.includes(id)) {
      this.selectedContactIds = this.selectedContactIds.filter(uid => uid !== id);
    } else {
      this.selectedContactIds.push(id);
    }
  }




  // popup du fleche de date

  activePopup: string | null = null; // Stocke quel popup est ouvert


  openmodal(): void {
    const dialogRef = this.dialog.open(ImporterContactComponent, {
      width: '30%',
      height: '62%',
      maxWidth: '100%',
      disableClose: false,
      panelClass: 'centered-modal',
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        // Rafraîchir la page actuelle

        this.loadContacts();
      }
    });
  }


  // État
  showactivationConfirmDialog: boolean = false;
  // Cette méthode déclenche l'affichage du popup de activation
  showactivationPopup() {
    this.showactivationConfirmDialog = true;
  }
  // Cette méthode est appelée lorsque l'utilisateur confirme la activation
  activerSelectedUsers(): void {
    const idsToDesactiver = [...this.selectedContactIds];
    let successCount = 0;

    idsToDesactiver.forEach((id, index) => {
      this.contactService.activerContact(id, this.currentUser.id).subscribe({
        next: () => {
          const user = this.allContacts.find(u => u.id === id);
          if (user) {
            user.status = UserStatus.ACTIF;
          }

          this.selectedContactIds = this.selectedContactIds.filter(uid => uid !== id);
          successCount++;

          // ✅ Afficher le snackbar après la dernière activation réussie
          if (successCount === idsToDesactiver.length) {
            this.snackBar.open('contact(s) activé(s) avec succès', 'Fermer', {
              duration: 5000,
              panelClass: ['snackbar-success'],
            });
          }
        },
        error: (err) => {
          console.error(`Erreur lors de l’activation des contacts :`, err);
          this.snackBar.open(`Erreur lors de l’activation des contacts`, 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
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
    const idsToDesactiver = [...this.selectedContactIds];
    let successCount = 0;

    idsToDesactiver.forEach(id => {
      this.contactService.desactiverContact(id, this.currentUser.id).subscribe({
        next: () => {
          const user = this.allContacts.find(u => u.id === id);
          if (user) {
            user.status = UserStatus.INACTIF;
          }

          this.selectedContactIds = this.selectedContactIds.filter(uid => uid !== id);
          successCount++;

          // ✅ Afficher le snackbar après la dernière réussite
          if (successCount === idsToDesactiver.length) {
            this.snackBar.open('contact(s) désactivé(s) avec succès', 'Fermer', {
              duration: 5000,
              panelClass: ['snackbar-success'],
            });
          }
        },
        error: (err) => {
          console.error(`Erreur lors de la désactivation des contacts :`, err);
          this.snackBar.open(`Erreur lors de la désactivation des contacts`, 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
        }
      });
    });

    this.showDesactivDialog = false;
  }

  // Méthode pour annuler l'archivage
  canceldesactivation() {
    this.showDesactivDialog = false;
  }
  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }

  toggleSortPopup(type: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activePopup = this.activePopup === type ? null : type; // Ferme si déjà ouvert, sinon l'affiche
  }

  sortBy(type: string): void {
    // Crée une copie du tableau pour déclencher le changement de détection
    const filteredCopy = [...this.filteredContacts];

    if (type === 'recent') {
      filteredCopy.sort((a, b) => new Date(b.datecreation).getTime() - new Date(a.datecreation).getTime());
    } else {
      filteredCopy.sort((a, b) => new Date(a.datecreation).getTime() - new Date(b.datecreation).getTime());
    }

    this.filteredContacts = filteredCopy;
    this.currentPage = 0; // Réinitialise à la première page après le tri
    this.updatePaginatedData();
    this.activePopup = null;
  }
  //État pour afficher le popup de filtres
  showFiltersPopup: boolean = false;
  // Afficher/masquer le popup de filtres
  toggleFiltersPopup(event: MouseEvent): void {
    event.stopPropagation();
    this.showFiltersPopup = !this.showFiltersPopup;
  }
  applyFilters(): void {
    this.currentPage = 0;

    // Applique les filtres
    this.filteredContacts = this.allContacts.filter(contact => {
      const matchNom = !this.filters.nom || contact.nom.toLowerCase().includes(this.filters.nom.toLowerCase());
      const matchPrenom = !this.filters.prenom || contact.prenom.toLowerCase().includes(this.filters.prenom.toLowerCase());
      const matchEmail = !this.filters.email || contact.email.toLowerCase().includes(this.filters.email.toLowerCase());
      const matchStatus = !this.filters.status || contact.status === this.filters.status;
      const matchnumerotelephone = !this.filters.numerotelephone || contact.numerotelephone.toLowerCase().includes(this.filters.numerotelephone.toLowerCase());
      const matchDate = !this.filters.dateCreation ||
        new Date(contact.datecreation).toISOString().split('T')[0] === this.filters.dateCreation;

      return matchNom && matchPrenom && matchEmail && matchStatus && matchDate && matchnumerotelephone;
    });

    this.updatePaginatedData();
    this.showFiltersPopup = false;
  }
  // Réinitialiser les filtres
  resetFilters(): void {
    this.filters = {
      nom: '',
      prenom: '',
      email: '',
      status: '' as UserStatus | '',
      dateCreation: '',
      numerotelephone: ''
    };
    this.currentPage = 0;
    this.filteredContacts = [...this.allContacts];
    this.updatePaginatedData();
    this.showFiltersPopup = false;
  }
  // Méthode pour ajouter/enlever la classe 'strikethrough'
  toggleBell(event: MouseEvent): void {
    const icon = event.target as HTMLElement;
    icon.classList.toggle('strikethrough');
  }


  protected readonly window = window;
  protected readonly UserStatus = UserStatus;
}
