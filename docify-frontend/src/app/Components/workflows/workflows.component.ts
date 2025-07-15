import {Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { InfoWorkflowComponent } from '../info-workflow/info-workflow.component';
import { LeftColumnComponent } from "../left-column/left-column.component";
import { Router, RouterModule } from '@angular/router';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import { WorkflowStatus } from '../../Models/WorkflowStatus';
import { WorkflowService } from '../../Services/workflow.service';
import { Workflow } from '../../Models/Workflow';
import { FormsModule } from '@angular/forms';
import { UserStatus } from '../../Models/UserStatus';

import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
    selector: 'app-workflows',
    imports: [
        CommonModule,
        RouterModule,
        LeftColumnComponent,
        FormsModule
    ],
    templateUrl: './workflows.component.html',
    styleUrl: './workflows.component.css'
})
export class WorkflowsComponent implements OnInit {
    currentUser!: User;
    allWorkflows: Workflow[] = []; // Tous les workflows chargés
    filteredWorkflows: Workflow[] = []; // workflows après filtrage
    displayedWorkflows: Workflow[] = []; // workflows affichés (après pagination)
    pageSize = 10;  // Nombre d'éléments par page
    currentPage = 0;
    filters = {
        nom: '',
        description: '',
        status: '' as WorkflowStatus | '',
        progres: '',
        dateCreation: ''
    };
  unreadNotificationsCount = 0;


  getDisplayedRange(): string {
        if (this.filteredWorkflows.length === 0) return '0-0';

        const start = (this.currentPage * this.pageSize) + 1;
        const end = Math.min((this.currentPage + 1) * this.pageSize, this.filteredWorkflows.length);
        return `${start}-${end}`;
    }

    getTotalPages(): number {
        return Math.ceil(this.filteredWorkflows.length / this.pageSize);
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
        this.displayedWorkflows = this.filteredWorkflows.slice(startIndex, endIndex);
    }

    constructor(
      private notificationService: NotificationService,

      private http: HttpClient,
        private dialog: MatDialog,
        private router: Router,
        private userService: UserService,
        private workflowService: WorkflowService,
        private snackBar: MatSnackBar
    ) {

    }
  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadWorkflows();
    this.loadUnreadNotifications(); // Ajoutez cette ligne


    // Vérifier les nouvelles notifications toutes les minutes
    timer(0, 1000).subscribe(() => this.loadUnreadNotifications());

    // Fermer les popups si on clique ailleurs
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.button-base') && !target.closest('.filters-popup-content')) {
        this.activePopup = null;
        if (!target.closest('.filters-popup-content')) {
          this.showFiltersPopup = false;
        }
      }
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

    loadWorkflows(): void {
        this.workflowService.getAllWorkflows().subscribe(
            (data: Workflow[]) => {
                this.allWorkflows = data;
                this.applyFilters(); // Applique les filtres et pagination
            },
            (error) => {
                console.error('Erreur lors du chargement des workflows :', error);
            }
        );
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
        this.filteredWorkflows = this.allWorkflows.filter(workflow => {
            const matchNom = !this.filters.nom || workflow.nom.toLowerCase().includes(this.filters.nom.toLowerCase());
            const matchDescription = !this.filters.description || workflow.description.toLowerCase().includes(this.filters.description.toLowerCase());
            const matchStatus = !this.filters.status || workflow.status === this.filters.status;
            const matchProgres = !this.filters.progres ||
                workflow.progres === Number(this.filters.progres);
            const matchDate = !this.filters.dateCreation ||
                new Date(workflow.dateCreation).toISOString().split('T')[0] === this.filters.dateCreation;

            return matchNom && matchDescription && matchStatus && matchProgres && matchDate;
        });

        this.updatePaginatedData();
        this.showFiltersPopup = false;
    }
    // Réinitialiser les filtres
    resetFilters(): void {
        this.filters = {
            nom: '',
            description: '',
            status: '' as WorkflowStatus | '',
            progres: '',
            dateCreation: ''
        };
        this.currentPage = 0;
        this.filteredWorkflows = [...this.allWorkflows];
        this.updatePaginatedData();
        this.showFiltersPopup = false;
    }



    // popup du fleche de date

    activePopup: string | null = null; // Stocke quel popup est ouvert


    workflows: Array<any> = [];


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

    goToProfile() {
        this.router.navigate(['/profiladmin']);
    }

    toggleSortPopup(type: string, event: MouseEvent): void {
        event.stopPropagation();
        this.activePopup = this.activePopup === type ? null : type; // Ferme si déjà ouvert, sinon l'affiche
    }

    sortBy(type: string): void {
        // Crée une copie du tableau pour déclencher le changement de détection
        const filteredCopy = [...this.filteredWorkflows];

        if (type === 'recent') {
            filteredCopy.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
        } else {
            filteredCopy.sort((a, b) => new Date(a.dateCreation).getTime() - new Date(b.dateCreation).getTime());
        }

        this.filteredWorkflows = filteredCopy;
        this.currentPage = 0; // Réinitialise à la première page après le tri
        this.updatePaginatedData();
        this.activePopup = null;
    }






    openmodal(id: number): void {
        this.dialog.open(InfoWorkflowComponent, {
            width: '50%',
            height: '97%',
            maxWidth: '100%',
            disableClose: false,
            panelClass: 'centered-modal',
            data: { workflowId: id }  // 👈 Passer l'ID ici
        });
    }


    // État
    showSuppConfirmDialog: boolean = false;
    // Cette méthode déclenche l'affichage du popup de suppression

    selectedWorkflowIdToDelete: number | null = null;

    // Appelée quand l’utilisateur clique sur supprimer → stocke l’ID du workflow
    confirmDeleteWorkflow(workflowId: number) {
        this.selectedWorkflowIdToDelete = workflowId;
        this.showSuppConfirmDialog = true;
    }

    // Appelée quand l’utilisateur confirme la suppression
    deleteWorkflow() {
        if (this.selectedWorkflowIdToDelete !== null) {
            this.workflowService.softDeleteWorkflow(this.selectedWorkflowIdToDelete,this.currentUser.id).subscribe({
                next: () => {
                    this.loadWorkflows(); // recharge la liste
                    this.showSuppConfirmDialog = false;
                    this.selectedWorkflowIdToDelete = null;

                    // ✅ SnackBar avec style de succès
                    this.snackBar.open('Workflow supprimé avec succès', 'Fermer', {
                        duration: 3000,
                        horizontalPosition: 'center',
                        verticalPosition: 'bottom',
                        panelClass: ['snackbar-success'] // 👈 classe ajoutée
                    });
                },
                error: (err) => {
                    console.error('Erreur lors de la suppression :', err);
                    this.showSuppConfirmDialog = false;
                    this.selectedWorkflowIdToDelete = null;

                    // ❌ SnackBar avec style d'erreur
                    this.snackBar.open('Erreur lors de la suppression', 'Fermer', {
                        duration: 3000,
                        horizontalPosition: 'center',
                        verticalPosition: 'bottom',
                        panelClass: ['snackbar-error'] // 👈 classe ajoutée
                    });
                }
            });
        }
    }

    // Appelée si l’utilisateur annule
    cancelDelete() {
        this.showSuppConfirmDialog = false;
        this.selectedWorkflowIdToDelete = null;
    }

    selectedWorkflowForAction: Workflow | null = null;

    showClotureConfirmDialog: boolean = false;
    showLancementConfirmDialog: boolean = false;

    handlePopup(workflow: Workflow): void {
        this.selectedWorkflowForAction = workflow;
        if (workflow.status === 'LANCE') {
            this.showClotureConfirmDialog = true;
        } else {
            this.showLancementConfirmDialog = true;
        }
    }


  CloturerWorkflow() {
    if (!this.selectedWorkflowForAction) {
      return;
    }

    const workflowId = this.selectedWorkflowForAction.id;
    const userId = this.currentUser.id; // Assure-toi que currentUser est bien défini

    const url = `http://localhost:8080/api/workflows/${workflowId}/cloturer?userId=${userId}`;

    this.http.post(url, {}).subscribe({
      next: () => {
        // Afficher notification succès
        this.snackBar.open('Workflow clôturé avec succès', 'Fermer', {
          duration: 3000,
          panelClass: ['snackbar-success'],
          horizontalPosition: 'center',
          verticalPosition: 'bottom'
        });

        // Mettre à jour le statut localement
        this.workflowService.updateStatus(workflowId, WorkflowStatus.CLOTURE).subscribe({
          next: () => {
            const workflow = this.allWorkflows.find(w => w.id === workflowId);
            if (workflow) {
              workflow.status = WorkflowStatus.CLOTURE;
              this.applyFilters();  // pour réactualiser la vue
            }
          },
          error: (err) => {
            console.error('Erreur de mise à jour du statut :', err);
            this.snackBar.open('Erreur lors de la mise à jour du statut', 'Fermer', {
              duration: 3000,
              panelClass: ['snackbar-error'],
              horizontalPosition: 'center',
              verticalPosition: 'bottom'
            });
          }
        });

      },
      error: (err) => {
        console.error('Erreur lors de la clôture du workflow :', err);
        this.snackBar.open('Erreur lors de la clôture du workflow', 'Fermer', {
          duration: 3000,
          panelClass: ['snackbar-error'],
          horizontalPosition: 'center',
          verticalPosition: 'bottom'
        });
      }
    });

    this.showClotureConfirmDialog = false;
    this.selectedWorkflowForAction = null;
  }

  LancerWorkflow() {
    if (!this.selectedWorkflowForAction) {
      return;
    }

    const workflowId = this.selectedWorkflowForAction.id;
    const userId = this.currentUser.id; // Assure-toi que `currentUser` est bien défini

    const url = `http://localhost:8080/workflow/${workflowId}/start-multi?userId=${userId}`;

    // Afficher une notification dès le lancement
    this.snackBar.open('Processus lancé avec succès', 'Fermer', {
      duration: 3000,
      panelClass: ['snackbar-success'],
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });

    this.http.post(url, {}).subscribe({
      next: response => {
        this.workflowService.updateStatus(workflowId, WorkflowStatus.LANCE).subscribe({
          next: () => {
            const workflow = this.allWorkflows.find(w => w.id === workflowId);
            if (workflow) {
              workflow.status = WorkflowStatus.LANCE;
              this.applyFilters();
            }
          },
          error: (err) => {
            console.error('Erreur de mise à jour du statut :', err);
            this.snackBar.open('Erreur lors de la mise à jour du statut', 'Fermer', {
              duration: 3000,
              panelClass: ['snackbar-error'],
              horizontalPosition: 'center',
              verticalPosition: 'bottom'
            });
          }
        });
      },
      error: err => {
        console.error('Erreur lors du lancement du processus :', err);
        this.snackBar.open('Erreur lors du lancement du processus', 'Fermer', {
          duration: 3000,
          panelClass: ['snackbar-error'],
          horizontalPosition: 'center',
          verticalPosition: 'bottom'
        });
      }
    });

    this.showLancementConfirmDialog = false;
    this.selectedWorkflowForAction = null;
  }


  cancelCloturer() {
        this.showClotureConfirmDialog = false;
    }

    cancelLancer() {
        this.showLancementConfirmDialog = false;
    }

// Dans votre composant.ts
  toggleWorkflowNotifications(workflowId: number, event: MouseEvent): void {
    event.stopPropagation();

    // Trouver le workflow concerné
    const workflow = this.allWorkflows.find(w => w.id === workflowId);
    if (!workflow) return;

    // Toggle l'état local avant l'appel API (optimistic update)
    workflow.notificationsActives = !workflow.notificationsActives;

    this.workflowService.toggleNotifications(workflowId).subscribe({
      next: () => {
        this.snackBar.open(
          `Notifications ${workflow.notificationsActives ? 'activées' : 'désactivées'}`,
          'Fermer',
          { duration: 3000, panelClass: ['snackbar-success'] }
        );

        // Mettre à jour l'état dans allWorkflows
        const index = this.allWorkflows.findIndex(w => w.id === workflowId);
        if (index !== -1) {
          this.allWorkflows[index] = { ...workflow };
          this.applyFilters(); // Pour mettre à jour l'affichage
        }
      },
      error: (err) => {
        console.error('Erreur:', err);
        // Annuler le changement en cas d'erreur
        workflow.notificationsActives = !workflow.notificationsActives;
        this.snackBar.open('Erreur lors de la modification', 'Fermer', {
          duration: 3000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }


    cloturerWorkflow(workflowId: number): void {
        // TODO: Implémentation à faire demain
    }

    getStatusLabel(status: WorkflowStatus): string {
        switch (status) {
            case WorkflowStatus.LANCE:
                return 'Lancé';
            case WorkflowStatus.EN_ATTENTE:
                return 'En attente';
            case WorkflowStatus.CLOTURE:
                return 'Clôturé';
            case WorkflowStatus.TERMINE:
                return 'Terminé';
            default:
                return status;
        }
    }


    protected readonly window = window;
    protected readonly UserStatus = UserStatus;
    protected readonly WorkflowStatus = WorkflowStatus;
}
