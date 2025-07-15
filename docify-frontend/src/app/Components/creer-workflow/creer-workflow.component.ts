import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, NgForOf, NgIf } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { LeftColumnComponent } from '../left-column/left-column.component';
import { MatDialog } from '@angular/material/dialog';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { ParametragedocumentService } from '../../Services/parametragedocument.service';
import { UserService } from '../../Services/user.service';
import { ContactService } from '../../Services/contact.service';
import { Contact } from '../../Models/Contact';
import { WorkflowRequestDTO } from '../../Models/WorkflowRequestDTO';
import { WorkflowFormDataService } from '../../Services/workflow-form-data.service';
import { User } from '../../Models/User';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

interface Admins {
    name: string;
    code: string;
}
interface Documents {
    name: string;
    code: string;
}
interface ContactOption {
    id: number;
    name: string;
}


@Component({
    selector: 'app-creer-workflow',
    imports: [FormsModule, NgForOf, NgIf, RouterModule, LeftColumnComponent, ReactiveFormsModule, MultiSelectModule, CommonModule],
    templateUrl: './creer-workflow.component.html',
    styleUrl: './creer-workflow.component.css'
})
export class CreerWorkflowComponent implements OnInit {
    selectedFile: File | null = null;
    importError: string | null = null;
    uploadedFileName: string | null = null;


    currentUser!: User;

    availableOptions: ContactOption[] = [];
    selectedOptions: ContactOption[] = [];
    searchAvailable = '';
    searchSelected = '';
    admins!: Admins[];
    docs!: Documents[];

    selectedAdmins!: Admins[];
    selectedDocs!: Documents[];// Au lieu de selectedDocs!: Documents[];
  unreadNotificationsCount = 0;

    formData: Partial<WorkflowRequestDTO> = {
        nom: '',
        description: '',
        progres: 0,
        duree: 0,
        notificationsActives: false,
        contactIds: [],
        documentIds: [],
        userAssignesIds: []
    };

    constructor(private dialog: MatDialog, private router: Router, private docParamService: ParametragedocumentService, private userService: UserService, private contactService: ContactService, private formDataService: WorkflowFormDataService, private notificationService: NotificationService) {


    }
    ngOnInit(): void {
        this.loadCurrentUser();
      this.loadUnreadNotifications(); // Ajoutez cette ligne


      // Vérifier les nouvelles notifications toutes les minutes
      timer(0, 1000).subscribe(() => this.loadUnreadNotifications());
        // Récupérer dynamiquement les documents

        this.docParamService.getAllDocuments().subscribe((docs) => {
            this.docs = docs.map(doc => ({
                name: `${doc.nom} ${doc.typeDocument}`,
                code: String(doc.id)
            }));
        });

        // Récupérer dynamiquement les utilisateurs
        this.userService.getAllUsers().subscribe((users) => {
            this.admins = users.map(user => ({
                name: `${user.nom} ${user.prenom}`,
                code: String(user.id)
            }));
        });
        // Récupérer dynamiquement les contacts

        this.contactService.getAllContacts().subscribe((contacts: Contact[]) => {
            this.availableOptions = contacts.map(contact => ({
                id: contact.id,
                name: `${contact.nom} ${contact.prenom}`
            }));
        });

    }



    loadCurrentUser(): void {
        this.userService.getCurrentUser().subscribe(
            user => {
                this.currentUser = user;
                this.formData.createdById = user.id; // ← Mise à jour ici
            },
            error => {
                console.error('Erreur lors du chargement du profil', error);
            }
        );
    }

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


    // Ajoutez ces propriétés pour suivre la validation
    formSubmitted = false;
    formErrors: { [key: string]: string } = {};

    // Modifiez votre méthode next() pour valider avant de continuer
    next() {
        this.formSubmitted = true;
        this.validateForm();

        // Ne procéder que si la validation réussit
        if (Object.keys(this.formErrors).length === 0) {
            // Extraire les IDs des objets sélectionnés
            this.formData.documentIds = this.selectedDocs?.map(doc => parseInt(doc.code)) || [];
            this.formData.userAssignesIds = this.selectedAdmins?.map(admin => parseInt(admin.code)) || [];
            this.formData.contactIds = this.selectedOptions?.map(contact => contact.id) || [];
            // Sauvegarde des données du formulaire
            this.formDataService.setStep1Data(this.formData);
            this.router.navigate(['/parametrageworkflow']);
        }
    }

    // Méthode de validation
    validateForm() {
        this.formErrors = {};

        // Vérifier les champs obligatoires
        if (!this.formData.nom || this.formData.nom.trim() === '') {
            this.formErrors['nom'] = 'Le nom du workflow est requis';
        }

        if (!this.selectedDocs || this.selectedDocs.length === 0) {
            this.formErrors['documents'] = 'Au moins un document est requis';
        }

        if (!this.selectedOptions || this.selectedOptions.length === 0) {
            this.formErrors['contacts'] = 'Au moins un contact est requis';
        }
    }

    // Ajoutez ces méthodes pour effacer les erreurs lorsque les champs sont modifiés
    onNomChange() {
        if (this.formSubmitted && this.formData.nom && this.formData.nom.trim() !== '') {
            delete this.formErrors['nom'];
        }
    }

    onDocsChange() {
        if (this.formSubmitted && this.selectedDocs && this.selectedDocs.length > 0) {
            delete this.formErrors['documents'];
        }
    }

    onContactsChange() {
        if (this.formSubmitted && this.selectedOptions && this.selectedOptions.length > 0) {
            delete this.formErrors['contacts'];
        }
    }
    goToProfile() {
        this.router.navigate(['/profiladmin']);
    }




    moveItem(option: any, from: any[], to: any[]) {
        const index = from.indexOf(option);
        if (index > -1) {
            from.splice(index, 1);
            to.push(option);

            // Vérifier si c'est un déplacement vers ou depuis selectedOptions
            if (from === this.selectedOptions || to === this.selectedOptions) {
                this.onContactsChange();
            }
        }
    }

    filterOptions(list: any[], searchTerm: string) {
        return list.filter(option => option.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    selected: 'oui' | 'non' | null = null;

    select(choice: 'oui' | 'non') {
        this.selected = choice;
    }



    protected readonly window = window;

    private isExcelFile(file: File): boolean {
        const allowedTypes = [
            "application/vnd.ms-excel",  // .xls
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
            "text/csv"  // .csv
        ];
        return allowedTypes.includes(file.type);
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;

        if (input.files && input.files.length > 0) {
            const file = input.files[0];

            // Vérification du format
            if (!this.isExcelFile(file)) {
                this.importError = "Format de fichier non supporté. Veuillez importer un fichier CSV, XLS ou XLSX.";
                this.selectedFile = null;
                this.uploadedFileName = '';
                return;
            }

            // Stocker temporairement le fichier si le format est OK
            if (this.currentUser) {
                this.contactService.importerContactsDepuisFichier(this.currentUser.id, file).subscribe({
                    next: (importedContacts) => {
                        // Vérification du nombre de contacts
                        if (importedContacts.length > 1000) {
                            this.importError = "Le fichier ne doit pas contenir plus de 1000 contacts.";
                            this.selectedFile = null;
                            this.uploadedFileName = '';
                            return;
                        }

                        // ✅ Toutes les conditions sont validées
                        this.selectedFile = file;
                        this.uploadedFileName = file.name;
                        this.importError = ''; // Réinitialiser les erreurs

                        console.log('Contacts importés avec succès', importedContacts);

                        this.contactService.getAllContacts().subscribe((allContacts: Contact[]) => {
                            this.availableOptions = allContacts.map(contact => ({
                                id: contact.id,
                                name: `${contact.nom} ${contact.prenom}`
                            }));

                            const importedSelected = importedContacts.map((contact: any) => {
                                const existingContact = allContacts.find(c =>
                                    (c.email && contact.email && c.email.toLowerCase() === contact.email.toLowerCase()) &&
                                    (c.numerotelephone && contact.numerotelephone && c.numerotelephone === contact.numerotelephone) &&
                                    (c.nom && contact.nom && c.nom === contact.nom) &&
                                    (c.prenom && contact.prenom && c.prenom === contact.prenom)
                                );

                                return {
                                    id: existingContact ? existingContact.id : contact.id,
                                    name: `${contact.nom} ${contact.prenom}`
                                };
                            });

                            this.selectedOptions = [...this.selectedOptions, ...importedSelected];

                            console.log("available opt", this.availableOptions);
                            console.log("select opt", this.selectedOptions);
                        });
                    },
                    error: (error) => {
                        console.error('Erreur lors de l importation', error);
                        this.importError = 'Erreur lors de l importation';
                    }
                });
            }
        }
    }





}
