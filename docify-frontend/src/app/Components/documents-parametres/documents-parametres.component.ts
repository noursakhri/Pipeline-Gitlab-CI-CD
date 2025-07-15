import {Component, OnInit} from '@angular/core';
import {CommonModule, NgForOf, NgIf} from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import {LeftColumnComponent} from "../left-column/left-column.component";
import {Router, RouterModule} from '@angular/router';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {User} from '../../Models/User';
import {UserService} from '../../Services/user.service';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ParametragedocumentService} from '../../Services/parametragedocument.service';
import {DocumentParametre} from '../../Models/DocumentParametre';
import {MultiSelectModule} from 'primeng/multiselect';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';
@Component({
  selector: 'app-documents-parametres',
  imports: [NgForOf, NgIf, LeftColumnComponent, RouterModule, CommonModule, FormsModule , ReactiveFormsModule, FormsModule, NgIf, RouterModule, MultiSelectModule],
  templateUrl: './documents-parametres.component.html',
  styleUrl: './documents-parametres.component.css'
})
export class DocumentsParametresComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User;
  selectedDocumentIds: number[] = [];
  filteredDocuments: DocumentParametre[] = [];
  // Dans votre classe ContactListComponent
  allDocs: DocumentParametre[] = []; // Tous les contacts chargés
  displayedDocs: DocumentParametre[] = []; // Contacts affichés (après pagination)
  pageSize = 10;  // Nombre d'éléments par page
  currentPage = 0;


  // Ajoutez ces méthodes à votre classe ContactListComponent

  getDisplayedRange(): string {
    if (this.filteredDocuments.length === 0) return '0-0';

    const start = (this.currentPage * this.pageSize) + 1;
    const end = Math.min((this.currentPage + 1) * this.pageSize, this.filteredDocuments.length);
    return `${start}-${end}`;
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredDocuments.length / this.pageSize);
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
    this.displayedDocs = this.filteredDocuments.slice(startIndex, endIndex);
  }
  constructor(
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private parametragedocumentService: ParametragedocumentService,private snackBar: MatSnackBar
    , private notificationService: NotificationService
  ) {}
  ngOnInit(): void {

    this.loadCurrentUser();
    this.loadDocuments();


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

  loadDocuments(): void {
    this.parametragedocumentService.getAllDocuments().subscribe(
      (data: DocumentParametre[]) => {
        this.allDocs = data;
        this.applyFilters(); // Applique les filtres et pagination
      },
      (error) => {
        console.error('Erreur lors du chargement des documents paramétrés :', error);
      }
    );
  }
  toggleSelection(id: number): void {
    if (this.selectedDocumentIds.includes(id)) {
      this.selectedDocumentIds = this.selectedDocumentIds.filter(uid => uid !== id);
    } else {
      this.selectedDocumentIds.push(id);
    }
  }


  // popup du fleche de date
  activePopup: string | null = null; // Stocke quel popup est ouvert

  // Modèle pour les filtres
  filters = {
    nom: '',
    typeDocument: '',
    dateCreation: ''
  };

// État pour afficher le popup de filtres
  showFiltersPopup: boolean = false;

  // Afficher/masquer le popup de filtres
  toggleFiltersPopup(event: MouseEvent): void {
    event.stopPropagation();
    this.showFiltersPopup = !this.showFiltersPopup;
  }

  applyFilters(): void {
    this.currentPage = 0;

    this.filteredDocuments = this.allDocs.filter(document => {
      // Filtrage par nom
      const matchNom = !this.filters.nom ||
        document.nom.toLowerCase().includes(this.filters.nom.toLowerCase());

      // Filtrage par type
      const matchType = !this.filters.typeDocument ||
        document.typeDocument.toLowerCase().includes(this.filters.typeDocument.toLowerCase());

      // Filtrage par date de création
      const matchDate = !this.filters.dateCreation ||
        new Date(document.datecreation).toISOString().split('T')[0] === this.filters.dateCreation;

      return matchNom && matchType && matchDate;
    });
    this.updatePaginatedData();

    this.showFiltersPopup = false;
  }

  resetFilters(): void {
    this.filters = {
      nom: '',
      typeDocument: '',
      dateCreation: ''
    };
    this.currentPage = 0;
    this.filteredDocuments = [...this.allDocs];
    this.updatePaginatedData();
    this.showFiltersPopup = false;
  }


  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }

  toggleSortPopup(type: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activePopup = this.activePopup === type ? null : type; // Ferme si déjà ouvert, sinon l'affiche
  }

  sortBy(type: string): void {
    // Crée une copie pour déclencher le changement de détection
    const filteredCopy = [...this.filteredDocuments];

    if (type === 'recent') {
      filteredCopy.sort((a, b) => new Date(b.datecreation).getTime() - new Date(a.datecreation).getTime());
    } else {
      filteredCopy.sort((a, b) => new Date(a.datecreation).getTime() - new Date(b.datecreation).getTime());
    }

    this.filteredDocuments = filteredCopy;
    this.currentPage = 0; // Réinitialise à la première page après tri
    this.updatePaginatedData();
    this.activePopup = null;
  }
  // État pour afficher le popup de confirmation de suppression
  showSuppDialog: boolean = false;
  // Méthode pour afficher le popup de confirmation de desactivation
  showSuppConfirmationPopup() {
    this.showSuppDialog = true;
  }

  SupprimerDoc(): void {
    const idsToSupprimer = [...this.selectedDocumentIds];

    idsToSupprimer.forEach(id => {
      this.parametragedocumentService.softDeleteDocParam(id, this.currentUser.id).subscribe({
        next: () => {
          // Mise à jour des deux tableaux
          this.allDocs = this.allDocs.filter(doc => doc.id !== id);
          this.filteredDocuments = this.filteredDocuments.filter(doc => doc.id !== id);

          // Supprimer l'ID de la sélection
          this.selectedDocumentIds = this.selectedDocumentIds.filter(selectedId => selectedId !== id);

          // ✅ Met à jour les données affichées
          this.updatePaginatedData();

          // ✅ Affiche la snackbar de succès
          this.snackBar.open(`Documents  supprimés avec succès`, 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });
        },
        error: (err) => {
          console.error(`Erreur lors de la suppression du document  :`, err);

          // ❌ Affiche la snackbar d’erreur
          this.snackBar.open(`Erreur lors de la suppression du document `, 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
        }
      });
    });

    // Fermer la boîte de dialogue de confirmation
    this.showSuppDialog = false;
  }


  // Méthode pour annuler la suppression
  cancelSupp() {
    this.showSuppDialog = false;
  }
  documentTypes = [
    { code: 'relevé_bancaire', libelle: "Relevé bancaire" },
    { code: 'fiche_de_paie', libelle: "Fiche de paie" },
    { code: 'rib', libelle: "RIB" },
    { code: 'carte_identite', libelle: "Carte d'identité" },
    { code: 'passeport', libelle: "Passeport" },
    { code: 'contrat_travail', libelle: "Contrat de travail" },
    { code: 'diplome', libelle: "Diplôme" },
    { code: 'cv', libelle: "CV" },
    { code: 'extrait_naissance', libelle: "Extrait de naissance" },
    { code: 'certificat_conges', libelle: "Certificat de congés" },
    { code: 'attestation_securite_sociale', libelle: "Attestation de sécurité sociale" },
    { code: 'justificatif_domicile', libelle: "Justificatif de domicile" },
    { code: 'autre', libelle: "Autre" }
  ];

  getTypeLabel(type: string): string {
    const found = this.documentTypes.find(doc => doc.code === type);
    return found ? found.libelle : type;
  }


  protected readonly window = window;
}
