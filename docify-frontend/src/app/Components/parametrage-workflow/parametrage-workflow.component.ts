import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LeftColumnComponent } from "../left-column/left-column.component";
import { MatDialog } from '@angular/material/dialog';
import { Text1Component } from '../text1/text1.component';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { WorkflowFormDataService } from '../../Services/workflow-form-data.service';
import { WorkflowService } from '../../Services/workflow.service';
import { WorkflowRequestDTO } from '../../Models/WorkflowRequestDTO';
import { UserService } from '../../Services/user.service';
import { User } from '../../Models/User';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WorkflowStatus } from '../../Models/WorkflowStatus';
import { HttpClient } from '@angular/common/http';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

type WorkflowStep = 'initiation' | 'validation' | 'relance' | 'cloture';
type NotificationType = 'sms' | 'email';

interface NotificationContent {
    initiation: string;
    validation: string;
    relance: string;
    cloture: string;
}

@Component({
    selector: 'app-parametrage-workflow',
    imports: [RouterModule, FormsModule, CommonModule, LeftColumnComponent, MultiSelectModule, ReactiveFormsModule],
    templateUrl: './parametrage-workflow.component.html',
    styleUrl: './parametrage-workflow.component.css'
})
export class ParametrageWorkflowComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User;

    // Single variable for SMS content with tracking of changes
    smsContent: NotificationContent = {
        initiation: 'Ceci est un SMS de l\'étape d\'Initiation',
        validation: 'Ceci est un SMS de l\'étape de Validation',
        relance: 'Ceci est un SMS pour l\'étape de Relance',
        cloture: 'Ceci est un SMS pour l\'étape de Clôture'
    };

    // Single variable for Email content with tracking of changes
    emailContent: NotificationContent = {
        initiation: 'Ceci est un email de l\'étape d\'Initiation',
        validation: 'Ceci est un email de l\'étape de Validation',
        relance: 'Ceci est un email pour l\'étape de Relance',
        cloture: 'Ceci est un email pour l\'étape de Clôture'
    };

    // Track if content has been modified since last save
    contentModified = false;

    formData: Partial<WorkflowRequestDTO> = {
        status: WorkflowStatus.LANCE,
        smsInitiation: '',
        emailInitiation: '',
        smsValidation: '',
        emailValidation: '',
        nombreDeRelance: 0,

        smsRelance: '',
        emailRelance: '',
        smsCloture: '',
        emailCloture: '',
        archivageAutomatiqueDesDocuments: false
    };

    constructor(
        private http: HttpClient,

        private dialog: MatDialog,
        private router: Router,
        private formDataService: WorkflowFormDataService,
        private workflowService: WorkflowService,
        private userService: UserService,
        private snackBar: MatSnackBar // ✅ Ajout ici
      , private notificationService: NotificationService

    ) { }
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
    formSubmitted = false;
    formErrors: { [key: string]: string } = {};

    // Modifiez la méthode submit() pour inclure la validation
    // Modifiez la méthode submit() pour inclure la validation
    submit(action: "save" | "saveAndLaunch" = "saveAndLaunch") {
        this.formSubmitted = true

        // Réinitialiser les erreurs
        this.formErrors = {}

        // Set the status based on which button was clicked
        this.formData.status = action === "saveAndLaunch" ? WorkflowStatus.LANCE : WorkflowStatus.EN_ATTENTE

        // Valider que chaque étape a au moins un type de notification sélectionné
        if (!this.smsButtonActive.initiation && !this.emailButtonActive.initiation) {
            this.formErrors['initiation'] = 'Veuillez sélectionner au moins un type de notification (SMS ou Email) pour l\'étape d\'initiation';
        }

        if (!this.smsButtonActive.validation && !this.emailButtonActive.validation) {
            this.formErrors['validation'] = 'Veuillez sélectionner au moins un type de notification (SMS ou Email) pour l\'étape de validation';
        }

        if (!this.smsButtonActive.relance && !this.emailButtonActive.relance) {
            this.formErrors['relance'] = 'Veuillez sélectionner au moins un type de notification (SMS ou Email) pour l\'étape de relance';
        }

        if (!this.smsButtonActive.cloture && !this.emailButtonActive.cloture) {
            this.formErrors['cloture'] = 'Veuillez sélectionner au moins un type de notification (SMS ou Email) pour l\'étape de clôture';
        }
        // Validation pour les champs de relance
        if (!this.formData.nombreDeRelance) {
            this.formErrors['nombreDeRelance'] = 'Le nombre de relances est requis';
        }



        // Si des erreurs existent, ne pas soumettre le formulaire
        if (Object.keys(this.formErrors).length > 0) {
            return;
        }


        // Le reste de votre code de soumission existant
        // Remplir directement formData avec le contenu des cartes (si actif)
        if (this.smsButtonActive.initiation) {
            this.formData.smsInitiation = this.smsContent.initiation;
        }
        if (this.emailButtonActive.initiation) {
            this.formData.emailInitiation = this.emailContent.initiation;
        }
        if (this.smsButtonActive.validation) {
            this.formData.smsValidation = this.smsContent.validation;
        }
        if (this.emailButtonActive.validation) {
            this.formData.emailValidation = this.emailContent.validation;
        }
        if (this.smsButtonActive.relance) {
            this.formData.smsRelance = this.smsContent.relance;
        }
        if (this.emailButtonActive.relance) {
            this.formData.emailRelance = this.emailContent.relance;
        }
        if (this.smsButtonActive.cloture) {
            this.formData.smsCloture = this.smsContent.cloture;
        }
        if (this.emailButtonActive.cloture) {
            this.formData.emailCloture = this.emailContent.cloture;
        }

        // Gestion des champs numériques
        this.formData.nombreDeRelance = this.formData.nombreDeRelance && this.formData.nombreDeRelance > 0
            ? this.formData.nombreDeRelance
            : undefined;



        // Envoi des données
        this.formDataService.setStep2Data(this.formData);
        const fullData = this.formDataService.getFullData();

        console.log("Données envoyées au backend :", fullData);

        this.workflowService.createWorkflow(fullData).subscribe({
            next: (res) => {
                if (action === 'save') {
                    this.snackBar.open('Workflow créé avec succès', 'Fermer', {
                        duration: 5000,
                        panelClass: ['snackbar-success'],
                    });

                    this.formDataService.clearData();
                    this.contentModified = false;
                    this.router.navigate(['/workflows']);
                }

              if (action === 'saveAndLaunch') {
                const userId = this.currentUser.id; // Assure-toi que currentUser est bien défini
                const launchUrl = `http://localhost:8080/workflow/${res.id}/start-multi?userId=${userId}`;

                this.http.post(launchUrl, {}).subscribe({
                  next: () => {
                    this.snackBar.open('Workflow créé et lancé avec succès', 'Fermer', {
                      duration: 5000,
                      panelClass: ['snackbar-success'],
                    });

                    this.formDataService.clearData();
                    this.contentModified = false;
                    this.router.navigate(['/workflows']);
                  },
                  error: (err) => {
                    console.error('Erreur lors du lancement du workflow côté backend :', err);
                    this.snackBar.open('Erreur lors du lancement du workflow', 'Fermer', {
                      duration: 5000,
                      panelClass: ['snackbar-error'],
                    });
                  }
                });
              }
            },
            error: (err) => {
                console.error("Erreur HTTP :", err);

                const errorMessage = action === 'save'
                    ? 'Erreur lors de la création du workflow'
                    : 'Erreur lors de la création et du lancement du processus';

                this.snackBar.open(errorMessage, 'Fermer', {
                    duration: 5000,
                    panelClass: ['snackbar-error'],
                });
            }
        });
    }
    saveOnly() {
        this.submit("save")
    }
    // Ajoutez ces méthodes pour effacer les erreurs lorsque les champs sont modifiés
    onNombreRelanceChange() {
        if (this.formSubmitted && this.formData.nombreDeRelance) {
            delete this.formErrors['nombreDeRelance'];
        }
    }


    // États des cartes SMS et Email pour chaque étape
    showSmsCard = { initiation: false, validation: false, relance: false, cloture: false };
    showEmailCard = { initiation: false, validation: false, relance: false, cloture: false };

    // Modifiez l'initialisation pour désactiver tous les boutons par défaut
    smsButtonActive = { initiation: false, validation: false, relance: false, cloture: false };
    emailButtonActive = { initiation: false, validation: false, relance: false, cloture: false };

    // Ajoutez ces méthodes pour effacer les erreurs lorsque les boutons sont activés
    clearError(step: keyof NotificationContent) {
        if (this.formSubmitted) {
            delete this.formErrors[step];
        }
    }

    // Modifiez vos méthodes toggle pour appeler clearError
    toggleSms(step: keyof NotificationContent): void {
        this.smsButtonActive[step] = !this.smsButtonActive[step];
        this.showSmsCard[step] = this.smsButtonActive[step];

        // Effacer l'erreur si au moins un bouton est actif
        if (this.smsButtonActive[step] || this.emailButtonActive[step]) {
            this.clearError(step);
        }

        // Si on désactive le SMS, on met le contenu à undefined
        if (!this.smsButtonActive[step]) {
            this.formData[`sms${step.charAt(0).toUpperCase() + step.slice(1)}` as keyof WorkflowRequestDTO] = undefined;
        }
    }

    toggleEmail(step: keyof NotificationContent): void {
        this.emailButtonActive[step] = !this.emailButtonActive[step];
        this.showEmailCard[step] = this.emailButtonActive[step];

        // Effacer l'erreur si au moins un bouton est actif
        if (this.smsButtonActive[step] || this.emailButtonActive[step]) {
            this.clearError(step);
        }

        // Si on désactive l'email, on met le contenu à undefined
        if (!this.emailButtonActive[step]) {
            this.formData[`email${step.charAt(0).toUpperCase() + step.slice(1)}` as keyof WorkflowRequestDTO] = undefined;
        }
    }
    openmodal(step: WorkflowStep, type: NotificationType): void {
        const content = type === 'sms'
            ? this.smsContent[step]
            : this.emailContent[step];

        const dialogRef = this.dialog.open(Text1Component, {
            width: '50%',
            height: '70%',
            data: {
                textContent: content,
                step: step,
                type: type
            }
        });

        dialogRef.afterClosed().subscribe((result: { content: string, step: WorkflowStep, type: NotificationType }) => {
            if (result) {
                if (result.type === 'sms') {
                    this.smsContent[result.step] = result.content;
                } else {
                    this.emailContent[result.step] = result.content;
                }
                // Marquer comme modifié quand le contenu change
                this.contentModified = true;
            }
        });
    }

    // États d'expansion des cartes
    expandedSmsCard = { initiation: false, validation: false, relance: false, cloture: false }
    expandedEmailCard = { initiation: false, validation: false, relance: false, cloture: false }

    // Fonction pour basculer l'état d'expansion d'une carte
    toggleCardExpansion(step: WorkflowStep, type: NotificationType): void {
        if (type === "sms") {
            this.expandedSmsCard[step] = !this.expandedSmsCard[step]
        } else {
            this.expandedEmailCard[step] = !this.expandedEmailCard[step]
        }
    }

    // Fonction pour vérifier si le texte dépasse une certaine longueur
    shouldTruncate(text: string): boolean {
        return text.length > 100 // Ajustez cette valeur selon vos besoins
    }

    // Fonction pour tronquer le texte
    truncateText(text: string): string {
        return text.substring(0, 180) + "..." // Ajustez cette valeur selon vos besoins
    }

    protected readonly window = window;


    goToProfile() {
        this.router.navigate(['/profiladmin']);
    }
}
