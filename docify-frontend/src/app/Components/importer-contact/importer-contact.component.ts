import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { User } from '../../Models/User';
import { Router } from '@angular/router';
import { UserService } from '../../Services/user.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ContactService } from '../../Services/contact.service';
import { Contact } from '../../Models/Contact';
import { MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
    selector: 'app-importer-contact',
    imports: [ReactiveFormsModule, CommonModule],
    templateUrl: './importer-contact.component.html',
    styleUrl: './importer-contact.component.css'
})
export class ImporterContactComponent implements OnInit {
    selectedFile: File | null = null;
    fileName: string = '';
    contactForm!: FormGroup;
    currentUser!: User;

    constructor(
        private fb: FormBuilder,
        private userService: UserService,
        private contactService: ContactService,
        private router: Router, private dialogRef: MatDialogRef<ImporterContactComponent>,
        private snackBar: MatSnackBar

    ) { }
    ngOnInit(): void {
        this.loadCurrentUser();
        this.initForm();
    }

    initForm(): void {
        this.contactForm = this.fb.group({
            nom: [''],
            prenom: [''],
            email: [''],
            datecreation: [new Date().toISOString()],
            status: ['ACTIF'],
            code: [''],
            libelle: [''],
            numerotelephone: [''],
            siteweb: [''],
            entreprise: [''],
            positionEntreprise: [''],
            adresse: ['']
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

    isSubmitting = false;

    onSubmit(navigateAfterSave: boolean = true): void {
        if (this.isSubmitting || !this.currentUser || !this.selectedFile) return;

        this.isSubmitting = true;

        this.contactService.importerContactsDepuisFichier2(this.currentUser.id, this.selectedFile).subscribe({
            next: (response: Contact[]) => {
                this.isSubmitting = false;
                this.dialogRef.close(true);

                if (response.length > 0) {
                    // Au moins un contact ajouté
                    this.snackBar.open('Contacts ajoutés avec succès', 'Fermer', {
                        duration: 5000,
                        panelClass: ['snackbar-success']
                    });
                } else {
                    // Aucun contact ajouté (probablement à cause de doublons)
                    this.snackBar.open('Aucun contact ajouté : doublons détectés ou déjà existants', 'Fermer', {
                        duration: 5000,
                        panelClass: ['snackbar-error']
                    });
                }
            },
            error: err => {
                this.isSubmitting = false;
                this.dialogRef.close(false);
                this.snackBar.open("Erreur lors de l'importation des contacts", 'Fermer', {
                    duration: 5000,
                    panelClass: ['snackbar-error']
                });
            }
        });
    }





    onFileDrop(event: DragEvent): void {
        event.preventDefault();
        if (event.dataTransfer?.files) {
            const file = event.dataTransfer.files[0];
            if (this.isExcelFile(file)) {
                this.selectedFile = file;
                this.fileName = file.name; // Mettre à jour le nom du fichier
                console.log("Fichier déposé:", file.name);
            }
        }
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files?.length) {
            const file = input.files[0];
            if (this.isExcelFile(file)) {
                this.selectedFile = file;
                this.fileName = file.name; // Mettre à jour le nom du fichier
                console.log("Fichier sélectionné:", file.name);
            }
        }
    }

    // Ajoutez une méthode pour effacer le fichier sélectionné
    clearFile(): void {
        this.selectedFile = null;
        this.fileName = '';
    }


    private isExcelFile(file: File): boolean {
        const allowedTypes = [
            "application/vnd.ms-excel",  // Pour les fichiers .xls
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // Pour les fichiers .xlsx
            "text/csv"  // Pour les fichiers .csv
        ];
        return allowedTypes.includes(file.type);
    }

}
