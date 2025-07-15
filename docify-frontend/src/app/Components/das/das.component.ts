import { Component, OnInit } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { ImporterContactComponent } from '../importer-contact/importer-contact.component';  // Import du composant AddContact
import { MatDialog } from '@angular/material/dialog';
import {CommonModule, DatePipe, NgForOf, NgIf} from '@angular/common';
import { LeftColumnComponent } from "../left-column/left-column.component";
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import {Router, RouterModule} from '@angular/router';
import { User } from '../../Models/User';
import { UserService } from '../../Services/user.service';
import {WorkflowService} from '../../Services/workflow.service';
import {WorkflowStatus} from '../../Models/WorkflowStatus';
import {Workflow} from '../../Models/Workflow';
import { DocumentSoumis} from '../../Models/Document';
import {DocumentSoumisService} from '../../Services/document-soumis.service';
import {ContactService} from '../../Services/contact.service';
import {Contact} from '../../Models/Contact';
import {DocumentStatus} from '../../Models/DocumentStatus';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';


// Enregistrement des composants Chart.js
Chart.register(...registerables);


@Component({
  selector: 'app-das',
  templateUrl: './das.component.html',
  imports: [
    LeftColumnComponent, NgIf, RouterModule, DatePipe, NgForOf,CommonModule
  ],
  styleUrls: ['./das.component.css']
})
export class DasComponent implements OnInit {
  allWorkflows: Workflow[] = []; // Tous les workflows chargés
  allDocs: DocumentSoumis[] = []; // Tous les contacts chargés
  userCount: number = 0;  // propriété pour stocker le nombre d'utilisateurs
  workflowcount: number = 0;
  contactcount:number = 0;
  documentcount:number = 0;
  unreadNotificationsCount = 0;



  allUsers: Contact[] = []; // Tous les contacts chargés


  currentUser!: User;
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
// Ajoutez cette propriété à votre classe
  allWorkflowsForDropdown: Workflow[] = []; // Tous les workflows pour le dropdown
  selectedWorkflowId: number = 1; // ID par défaut

// Ajoutez cette méthode pour charger tous les workflows
  loadAllWorkflowsForDropdown(): void {
    this.workflowService.getAllWorkflows().subscribe(
      (data: Workflow[]) => {
        this.allWorkflowsForDropdown = data;
        // Sélectionner le premier workflow par défaut si disponible
        if (this.allWorkflowsForDropdown.length > 0) {
          this.selectedWorkflowId = this.allWorkflowsForDropdown[0].id;
          this.createChart2(this.selectedWorkflowId);
        }
      },
      (error) => {
        console.error('Erreur lors du chargement des workflows :', error);
      }
    );
  }

// Modifiez ngOnInit pour appeler la nouvelle méthode
  ngOnInit(): void {
    this.loadUserCount();
    this.loadWorkflows();
    this.loadDocuments();
    this.loadCurrentUser();
    this.createChart();
    this.createChart3();
    this.getAllContacts();
    this.loadWorkflowCount();
    this.loadContactCount();
    this.loadDocumentCount();
    this.loadAllWorkflowsForDropdown(); // Nouvel appel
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


// Modifiez createChart2 pour prendre un ID en paramètre
  createChart2(workflowId: number): void {
    // Détruire le graphique existant s'il y en a un
    const canvas = document.getElementById('chart2') as HTMLCanvasElement;
    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
      existingChart.destroy();
    }

    // D'abord récupérer le workflow pour avoir son nom
    this.workflowService.getWorkflowById(workflowId).subscribe(workflow => {
      const workflowName = workflow.nom;

      // Ensuite récupérer la progression
      this.workflowService.getWorkflowProgress(workflowId).subscribe(data => {
        const labels = data.map(item => new Date(item.timestamp).toLocaleDateString());
        const progressData = data.map(item => item.progress);

        const ctx = canvas.getContext('2d');

        if (ctx) {
          canvas.style.backgroundColor = '#FFFFFF';

          new Chart(ctx, {
            type: 'line',
            data: {
              labels: labels,
              datasets: [{
                label: `Progression du ${workflowName}`,
                data: progressData,
                borderColor: '#dfa400',
                fill: false,
                tension: 0.4,
                pointBackgroundColor: '#dfa400',
                pointBorderColor: '#dfa400',
                pointRadius: 5
              }]
            },
            options: {
              responsive: true,
              scales: {
                y: {
                  min: 0,
                  ticks: {
                    stepSize: 10,
                    callback: (value) => `${value}%`
                  }
                },
                x: {
                  ticks: {
                    autoSkip: true
                  }
                }
              },
              plugins: {
                legend: {
                  display: true
                },
                title: {
                  display: true,
                  text: `Progression du ${workflowName}`,
                  font: { size: 16 },
                  padding: { top: 10, bottom: 30 },
                  align: 'start'
                }
              },
              layout: {
                padding: { top: 10, left: 10, right: 10, bottom: 10 }
              }
            }
          });
        }
      });
    });
  }

// Ajoutez cette méthode pour gérer le changement de workflow
  onWorkflowChange(event: any): void {
    this.selectedWorkflowId = Number(event.target.value);
    this.createChart2(this.selectedWorkflowId);
  }

  getAllContacts(): void {
    this.contactservice.getAllContacts().subscribe({
      next: (data) => {
        const sorted = data.sort((a, b) => new Date(b.datecreation).getTime() - new Date(a.datecreation).getTime());

        this.allUsers = sorted.slice(0, 3);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des utilisateurs :', err);
      }
    });

  }

  loadUserCount(): void {
    this.userService.countUsers().subscribe({
      next: (count: number) => {
        this.userCount = Math.max(0, count - 1);  // Diminue de 1 sans aller en dessous de 0
      },
      error: (err) => {
        console.error('Erreur lors du chargement du nombre d\'utilisateurs', err);
      }
    });
  }

  loadWorkflowCount(): void {
    this.workflowService.countWorkflows().subscribe({
      next: (count: number) => {
        this.workflowcount = count;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du nombre des workflows', err);
      }
    });
  }
  loadContactCount(): void {
    this.contactservice.countContacts().subscribe({
      next: (count: number) => {
        this.contactcount = count;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du nombre contacts', err);
      }
    });
  }
  loadDocumentCount(): void {
    this.documentSoumisService.countDocs().subscribe({
      next: (count: number) => {
        this.documentcount = count;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du nombre contacts', err);
      }
    });
  }

  public chart: any;
  totalDocuments: number = 0;  // variable pour afficher le total

  public documentStatus = {
    valide: { count: 100, color: '#02c1a4' },
    enAttente: { count: 100, color: '#dfa400' },
    rejete: { count: 30, color: '#f76372' }
  };

  constructor(private dialog: MatDialog, private router: Router, private userService: UserService, private workflowService: WorkflowService,private documentSoumisService:DocumentSoumisService,private contactservice:ContactService, private notificationService: NotificationService
  ) { }
  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }






  createChart(): void {
    const canvas = document.getElementById('chart1') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      console.error('Contexte du canvas non trouvé!');
      return;
    }

    this.workflowService.getWorkflowStatsByStatus().subscribe(stats => {
      // Mapping des statuts de la base vers les labels du graphique
      const statusLabelMap: { [key: string]: string } = {
        'CLOTURE': 'Clôturé',
        'TERMINE': 'Terminé',
        'EN_ATTENTE': 'En attente',
        'LANCE': 'Lancé'
      };

      const colorMap: { [key: string]: string } = {
        'Clôturé': '#f76372',
        'Terminé': '#02c1a4',
        'En attente': '#dfa400',
        'Lancé': '#0d47a1'
      };

      const labels = Object.values(statusLabelMap);

      // Conversion des données backend vers les labels attendus
      const dataValues = labels.map(label => {
        const backendKey = Object.keys(statusLabelMap).find(key => statusLabelMap[key] === label);
        return backendKey && stats[backendKey] ? stats[backendKey] : 0;
      });

      const colors = labels.map(label => colorMap[label]);

      canvas.style.backgroundColor = '#FFFFFF';

      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Statut du Workflow',
            data: dataValues,
            backgroundColor: colors
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              suggestedMax: Math.max(...dataValues, 10),
              ticks: { stepSize: 5 }
            }
          },
          plugins: {
            legend: { display: false },
            title: {
              display: true,
              text: 'Statut des Workflows',
              font: { size: 16 },
              padding: { top: 10, bottom: 20 },
              align: 'start'
            }
          },
          layout: {
            padding: { top: 10, left: 10, right: 10, bottom: 10 }
          }
        }
      });

      setTimeout(() => {
        const button = document.getElementById('chartButton');
        if (button) button.style.display = 'block';
      }, 300);
    });
  }






  createChart3(): void {
    const ctx = document.getElementById('documentChart') as HTMLCanvasElement;
    if (!ctx) {
      console.error('Contexte du canvas non trouvé !');
      return;
    }

    this.documentSoumisService.getStatsByStatus().subscribe(stats => {
      this.documentStatus.valide.count = stats['VALIDE'] ?? 0;
      this.documentStatus.enAttente.count = stats['EN_ATTENTE'] ?? 0;
      this.documentStatus.rejete.count = stats['REJETE'] ?? 0;

      // Calculer le total
      this.totalDocuments = this.documentStatus.valide.count + this.documentStatus.enAttente.count + this.documentStatus.rejete.count;

      if (this.chart) {
        this.chart.destroy();
      }

      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Validé', 'En attente', 'Rejeté'],
          datasets: [{
            data: [
              this.documentStatus.valide.count,
              this.documentStatus.enAttente.count,
              this.documentStatus.rejete.count
            ],
            backgroundColor: [
              this.documentStatus.valide.color,
              this.documentStatus.enAttente.color,
              this.documentStatus.rejete.color
            ],
            borderWidth: 0
          }]
        },
        options: {
          cutout: '70%',
          plugins: {
            legend: { position: 'bottom' }
          },
          responsive: true,
          maintainAspectRatio: false
        } as ChartConfiguration['options']
      });
    }, error => {
      console.error('Erreur lors de la récupération des statistiques de documents', error);
    });
  }


  openmodal(): void {
    this.dialog.open(ImporterContactComponent, {
      width: '70%',  // Largeur de la modale (ajustez selon vos besoins)
      height: '85%',  // Hauteur automatique pour rendre la modale responsive
      maxWidth: '100%', // Empêche que la modale dépasse de l'écran
      disableClose: false, // Permet de fermer en cliquant à l'extérieur
      panelClass: 'centered-modal', // Applique une classe CSS personnalisée pour centrer la modale
    });
  }
  loadWorkflows(): void {
    this.workflowService.getAllWorkflows().subscribe(
      (data: Workflow[]) => {
        console.log("Workflows reçus :", data);
        // Trier par dateCreation décroissante
        const sorted = data.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());

        // Prendre seulement les 3 plus récents
        this.allWorkflows = sorted.slice(0, 3);

      },
      (error) => {
        console.error('Erreur lors du chargement des workflows :', error);
      }
    );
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
  loadDocuments(): void {
    this.documentSoumisService.getAllDocuments().subscribe(
      (data: DocumentSoumis[]) => {
        console.log("documents reçus :", data);
        // Trier par dateCreation décroissante
        const sorted = data.sort((a, b) => new Date(b.dateUpload).getTime() - new Date(a.dateUpload).getTime());

        // Prendre seulement les 3 plus récents
        this.allDocs = sorted.slice(0, 3);
      },
      (error) => {
        console.error('Erreur lors du chargement des contacts :', error);
      }
    );
  }
  getStatusLabeldocument(status: DocumentStatus): string {
    switch (status) {
      case DocumentStatus.VALIDE:
        return 'validé';
      case DocumentStatus.EN_ATTENTE:
        return 'En attente';
      case DocumentStatus.REJETE:
        return 'rejeté';
      case DocumentStatus.EN_ATTENTE:
        return 'en attente';
      default:
        return status;
    }
  }

  protected readonly window = window;
}
