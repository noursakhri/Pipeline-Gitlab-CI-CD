import { Component, Inject, Input, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CommonModule, NgIf } from '@angular/common';
import { Workflow } from '../../Models/Workflow';
import { UserService } from '../../Services/user.service';
import { WorkflowService } from '../../Services/workflow.service';
import { WorkflowStatus } from '../../Models/WorkflowStatus';  // Importez MatDialogRef pour fermer la modale
import { MatSnackBar } from '@angular/material/snack-bar';
import {User} from '../../Models/User';

@Component({
    selector: 'app-info-workflow',
    templateUrl: './info-workflow.component.html',
    imports: [NgIf, CommonModule],
    styleUrls: ['./info-workflow.component.css']
})
export class InfoWorkflowComponent implements OnInit {
    workflow!: Workflow;
  currentUser!: User;




  constructor(private snackBar: MatSnackBar,
        private dialog: MatDialog,
        private router: Router,
        private userService: UserService,
        private workflowService: WorkflowService,
        private dialogRef: MatDialogRef<InfoWorkflowComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { workflowId: number }  // ✅ Récupère l'ID passé
    ) { }

    ngOnInit(): void {
      this.loadCurrentUser();

      const id = this.data.workflowId; // ✅ Utilise l'ID transmis par le dialog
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

    GoTo() {
        this.dialogRef.close();  // Ferme la modale
        this.router.navigate(['/detailsworkflow', this.workflow.id]);  // Redirige vers /detailsworkflow/:id
    }

    GoTo1() {
        this.dialogRef.close();  // ✅ Ferme la popup
        this.router.navigate(['/modifierworkflow1', this.workflow.id]);  // ✅ Redirige vers la route avec l'ID
    }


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

    // État
    showSuppConfirmDialog: boolean = false;
    // Cette méthode déclenche l'affichage du popup de suppression
    showSuppPopup() {
        this.showSuppConfirmDialog = true;
    }
    // Cette méthode est appelée lorsque l'utilisateur confirme la suppression
    // Appelée quand l’utilisateur confirme la suppression
    deleteWorkflow() {
        if (this.workflow && this.workflow.id) {
            this.workflowService.softDeleteWorkflow(this.workflow.id,this.currentUser.id).subscribe({
                next: () => {
                    console.log('Workflow supprimé avec succès');
                    this.showSuppConfirmDialog = false;
                    this.dialogRef.close(); // ✅ Ferme le popup
                    this.router.navigate(['/workflows']); // Rediriger après suppression
                },
                error: (err) => {
                    console.error('Erreur lors de la suppression :', err);
                    this.showSuppConfirmDialog = false;
                    this.dialogRef.close(); // ✅ Ferme le popup même en cas d'erreur
                }
            });
        } else {
            console.warn('Aucun workflow sélectionné pour suppression.');
            this.showSuppConfirmDialog = false;
            this.dialogRef.close(); // ✅ Ferme le popup si aucun workflow
        }
    }

    // Cette méthode est appelée lorsque l'utilisateur annule la suppression
    cancelDelete() {
        this.showSuppConfirmDialog = false;
    }


    protected readonly window = window;
}
