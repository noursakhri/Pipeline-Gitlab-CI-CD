import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from "@angular/common";
import { LeftColumnComponent } from "../left-column/left-column.component";
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import { Contact } from '../../Models/Contact';
import { Workflow } from '../../Models/Workflow';
import { WorkflowService } from '../../Services/workflow.service';
import { WorkflowStatus } from '../../Models/WorkflowStatus';
import { MatSnackBar } from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';




@Component({
    selector: 'app-details-workflow',
    imports: [
        CommonModule,
        LeftColumnComponent,
        RouterLink
    ],
    templateUrl: './details-workflow.component.html',
    styleUrl: './details-workflow.component.css'
})
export class DetailsWorkflowComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User;
    workflow!: Workflow;

    constructor(private dialog: MatDialog, private router: Router, private userService: UserService, private workflowService: WorkflowService, private route: ActivatedRoute,private snackBar: MatSnackBar, private notificationService: NotificationService
    ) { }


    ngOnInit(): void {

        this.loadCurrentUser();
        const id = Number(this.route.snapshot.paramMap.get('id'));
        if (id) {
            this.workflowService.getWorkflowById(id).subscribe({
                next: (data: Workflow) => {
                    this.workflow = data;
                },
                error: (err) => {
                    console.error('Erreur lors du chargement du workflow', err);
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

  getBooleanLabel(value: boolean): string {
        return value ? 'Oui' : 'Non';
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

    goToProfile() {
        this.router.navigate(['/profiladmin']);
    }


    // État
    showSuppConfirmDialog: boolean = false;
    // Cette méthode déclenche l'affichage du popup de suppression
    showSuppPopup() {
        this.showSuppConfirmDialog = true;
    }

    // Appelée quand l’utilisateur confirme la suppression
    deleteWorkflow() {
        if (this.workflow && this.workflow.id) {
            this.workflowService.softDeleteWorkflow(this.workflow.id,this.currentUser.id).subscribe({
                next: () => {
                    console.log('Workflow supprimé avec succès');
                    this.showSuppConfirmDialog = false;
                    this.router.navigate(['/workflows']); // Rediriger après suppression
                },
                error: (err) => {
                    console.error('Erreur lors de la suppression :', err);
                    this.showSuppConfirmDialog = false;
                }
            });
        } else {
            console.warn('Aucun workflow sélectionné pour suppression.');
            this.showSuppConfirmDialog = false;
        }
    }


    // Cette méthode est appelée lorsque l'utilisateur annule la suppression
    cancelDelete() {
        this.showSuppConfirmDialog = false;
    }

// Ajoutez cette méthode :
  toggleWorkflowNotifications(event: MouseEvent): void {
    event.stopPropagation();

    if (!this.workflow || !this.workflow.id) return;

    // Toggle l'état local avant l'appel API
    this.workflow.notificationsActives = !this.workflow.notificationsActives;

    this.workflowService.toggleNotifications(this.workflow.id).subscribe({
      next: () => {
        this.snackBar.open(
          `Notifications ${this.workflow.notificationsActives ? 'activées' : 'désactivées'}`,
          'Fermer',
          {
            duration: 3000,
            panelClass: ['snackbar-success'],
            horizontalPosition: 'center',
            verticalPosition: 'bottom'
          }
        );
      },
      error: (err) => {
        console.error('Erreur:', err);
        // Annuler le changement en cas d'erreur
        this.workflow.notificationsActives = !this.workflow.notificationsActives;
        this.snackBar.open('Erreur lors de la modification', 'Fermer', {
          duration: 3000,
          panelClass: ['snackbar-error'],
          horizontalPosition: 'center',
          verticalPosition: 'bottom'
        });
      }
    });
  }


    protected readonly window = window;
}
