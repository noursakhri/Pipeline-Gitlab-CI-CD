import {Component, OnInit} from '@angular/core';
import {User} from '../../Models/User';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {UserService} from '../../Services/user.service';

import {LeftColumnComponent} from '../left-column/left-column.component';
import {CommonModule, NgForOf, NgIf} from '@angular/common';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {FormatDoc} from '../../Models/FormatDoc';
import {ParametragedocumentService} from '../../Services/parametragedocument.service';
import {DocumentParametre} from '../../Models/DocumentParametre';
import {MultiSelect} from 'primeng/multiselect';
import { MatSnackBar } from '@angular/material/snack-bar';
import {NotificationService} from '../../Services/notification.service';
import {timer} from 'rxjs';

@Component({
  selector: 'app-update-doc-paramtre',
  imports: [LeftColumnComponent, NgIf, ReactiveFormsModule, RouterLink, MultiSelect, NgForOf, CommonModule,FormsModule],
  templateUrl: './update-doc-paramtre.component.html',
  styleUrl: './update-doc-paramtre.component.css'
})
export class UpdateDocParamtreComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User;
  documentForm: FormGroup;
  isFormValid = false;
  formats = Object.values(FormatDoc).map(value => ({ name: value, value: value }));
  DocumentId!: number;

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

  constructor(
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private fb: FormBuilder,
    private parametragedocumentService:ParametragedocumentService,
    private snackBar: MatSnackBar
    , private notificationService: NotificationService

  ) {
    // Form init
    this.documentForm = this.fb.group({
      nom:  ['', [Validators.required, Validators.minLength(2)]],
      description:  ['', [Validators.required,Validators.minLength(10)]],

      format: [[], [Validators.required]],
      typeDocument: ['', [Validators.required,Validators.minLength(2)]],
    });

    // Suivi de validité du formulaire
    this.documentForm.valueChanges.subscribe(() => {
      this.isFormValid = this.documentForm.valid;
    });
  }
// Dans la classe UpdateDocParamtreComponent

// Ajoutez cette méthode
  setInitialType(documentType: string): void {
    // Trouver si le type existe dans la liste prédéfinie
    const predefinedType = this.documentTypes.find(t => t.code === documentType);

    if (predefinedType) {
      this.selectedType = predefinedType;
      this.showOtherTypeInput = false;
    } else {
      // Si c'est un type personnalisé
      this.selectedType = this.documentTypes.find(t => t.code === 'autre')!;
      this.showOtherTypeInput = true;
      this.otherType = documentType;
    }

    // Mettre à jour le formControl
    this.documentForm.patchValue({
      typeDocument: documentType
    });
  }

// Modifiez ngOnInit
  ngOnInit(): void {
    this.loadCurrentUser();

    this.DocumentId = +this.route.snapshot.paramMap.get('id')!;

    if (this.DocumentId) {
      this.parametragedocumentService.getDocParamById(this.DocumentId).subscribe(document => {
        if (document) {
          this.documentForm.patchValue({
            nom: document.nom,
            description: document.description,
            format: document.format,
            // Ne pas mettre typeDocument ici, on le gère avec setInitialType
          });

          // Gérer le type de document
          this.setInitialType(document.typeDocument);
        }
      });
    }
  }

// Modifiez onTypeChange
  onTypeChange(type: any): void {
    if (!type) return;

    this.showOtherTypeInput = type.code === 'autre';

    if (type.code === 'autre') {
      // Si "Autre" est sélectionné, utiliser la valeur de otherType si elle existe
      this.documentForm.patchValue({
        typeDocument: this.otherType || ''
      });
    } else {
      // Sinon utiliser le code du type sélectionné
      this.documentForm.patchValue({
        typeDocument: type.code
      });
    }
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


  // État
  showConfirmDialog: boolean = false;
  showValidationErrors = false; // Nouvelle propriété

  // Cette méthode déclenche l'affichage du popup de modificatuon
  showmodifPopup() {
    // Activer l'affichage des erreurs
    this.showValidationErrors = true;

    // Marquer tous les champs comme touchés
    this.documentForm.markAllAsTouched();

    if (this.documentForm.invalid) {
      return; // Ne pas continuer si le formulaire est invalide
    }
    this.showConfirmDialog = true;}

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
  // Cette méthode est appelée lorsque l'utilisateur confirme la modification
  onSubmit(): void {
    if (this.documentForm.valid) {
      // Préparer les données
      const formData = this.documentForm.value;

      // Si c'est un type "autre", utiliser la valeur saisie
      if (this.selectedType?.code === 'autre') {
        formData.typeDocument = this.otherType;
      }
      this.parametragedocumentService.updateDocParam(this.DocumentId, formData, this.currentUser.id).subscribe({
        next: () => {
          console.log('Document paramétré mis à jour avec succès');
          this.snackBar.open('Document mis à jour avec succès', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-success'],
          });
          this.router.navigate(['/detaildocparamtre', this.DocumentId]);
        },
        error: err => {
          console.error('Erreur lors de la mise à jour:', err);
          this.snackBar.open('Erreur lors de la mise à jour du document', 'Fermer', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          });
        }
      });
    }
  }

  // Cette méthode est appelée lorsque l'utilisateur annule la modification
  cancelmodifier() {
    this.showConfirmDialog = false;}


  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }
  protected readonly window = window;

}
