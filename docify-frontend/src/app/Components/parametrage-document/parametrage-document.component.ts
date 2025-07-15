import { Component, inject, OnInit } from '@angular/core';
import { LeftColumnComponent } from '../left-column/left-column.component';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../Models/User';
import { MatDialog } from '@angular/material/dialog';
import { UserService } from '../../Services/user.service';
import { Router, RouterModule } from '@angular/router';
import { ParametragedocumentService } from '../../Services/parametragedocument.service';
import { DocumentParametre } from '../../Models/DocumentParametre';
import { NotificationComponentComponent } from '../notification-component/notification-component.component';
import { FormatDoc } from '../../Models/FormatDoc';
import { CommonModule, NgForOf, NgIf } from '@angular/common';
import { MultiSelectModule } from 'primeng/multiselect';
import { MatSnackBar } from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-parametrage-document',
  imports: [LeftColumnComponent, ReactiveFormsModule, CommonModule, FormsModule, NgIf, RouterModule, MultiSelectModule],
  templateUrl: './parametrage-document.component.html',
  styleUrl: './parametrage-document.component.css'
})
export class ParametrageDocumentComponent implements OnInit {
  unreadNotificationsCount = 0;

  documentForm!: FormGroup;
  currentUser!: User;
  formats = Object.values(FormatDoc).map(value => ({ name: value, value: value }));
  submitted: boolean = false;
  private snackBar = inject(MatSnackBar);

  constructor(
    private dialog: MatDialog,
    private fb: FormBuilder,
    private userService: UserService,
    private parametragedocumentService: ParametragedocumentService,
    private router: Router
    , private notificationService: NotificationService
  ) { }
  ngOnInit(): void {
    this.loadCurrentUser();
    this.initForm();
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



  initForm(): void {
    this.documentForm = this.fb.group({
      nom: ['', [
        Validators.required,
        Validators.minLength(2),
      ]],  // Nom : obligatoire, 2 caractères minimum, lettres + espaces

      format: [[], [Validators.required]],
      typeDocument: ['', [Validators.required, Validators.minLength(2)]],    // ✅ typeDocument devient requis

      description: ['', [Validators.required, Validators.minLength(10)]],
      datecreation: [new Date().toISOString()],  // Date de création automatique
      dernieremodification: [null],               // Dernière modification vide au début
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

  selectedType: { code: string, libelle: string } | null = null;
  showOtherTypeInput: boolean = false;
  otherType: string = '';

// Modifiez la méthode onSubmit
  onSubmit(navigateAfterSave: boolean = true): void {
    this.submitted = true;

    // Gestion du type de document
    let finalType = this.selectedType?.code || '';
    if (this.selectedType?.code === 'autre' && this.otherType) {
      finalType = this.otherType.toLowerCase().replace(/\s+/g, '-'); // Transforme en format code
    }

    this.documentForm.patchValue({
      typeDocument: finalType
    });

    if (!this.documentForm.valid) {
      this.documentForm.markAllAsTouched();
      return;
    }



    this.submitted = true;
    if (!this.documentForm.valid) {
      this.documentForm.markAllAsTouched();
      return;
    }

    if (!this.currentUser) return;

    const documentParametre: DocumentParametre = {
      ...this.documentForm.value,
      id: 0,
      datecreation: new Date().toISOString(),
      dernieremodification: null,
    };
    console.log('Payload envoyé :', documentParametre);


    this.parametragedocumentService.creerdocparam(this.currentUser.id, documentParametre).subscribe({
      next: () => {
        this.snackBar.open('Document paramétré avec succès', 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-success'],
        });
        console.log('Document paramétré avec succès');
        if (navigateAfterSave) {
          this.router.navigate(['/documentsparametres']);
        } else {
          this.documentForm.reset();
          this.initForm();
        }
      },
      error: err => {
        console.error('Erreur lors du paramétrage du document', err)
        this.snackBar.open('Erreur lors du paramétrage du document', 'Fermer', {
          duration: 5000,
          panelClass: ['snackbar-error'],
        });
      }
    });
  }

  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }


}
