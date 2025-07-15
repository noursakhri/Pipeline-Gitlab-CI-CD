import {Component, OnInit} from '@angular/core';
import {LeftColumnComponent} from "../left-column/left-column.component";
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {UserService} from '../../Services/user.service';
import {Role} from '../../Models/Role';
import {CommonModule} from '@angular/common';
import {UserStatus} from '../../Models/UserStatus';
import {User} from '../../Models/User';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
  selector: 'app-modifier-user',
  imports: [CommonModule, LeftColumnComponent, CommonModule, ReactiveFormsModule, FormsModule, RouterLink],

  templateUrl: './modifier-user.component.html',
  styleUrl: './modifier-user.component.css'
})
export class ModifierUserComponent implements OnInit {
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

  userForm: FormGroup;
  isFormValid = false;
  // ✅ Liste des rôles à afficher dans le <select>
  roles = Object.values(Role);
  statuses = Object.values(UserStatus);


  constructor(private snackBar: MatSnackBar,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private fb: FormBuilder
  ) {
    // Form init
    this.userForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2),Validators.minLength(2),Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      prenom: ['', [Validators.required, Validators.minLength(2),Validators.minLength(2),Validators.pattern(/^[a-zA-ZÀ-ÿ\s\-']+$/)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      status: ['', Validators.required]
    });

    // Suivi de validité du formulaire
    this.userForm.valueChanges.subscribe(() => {
      this.isFormValid = this.userForm.valid;
    });
  }

  userId!: number;

  ngOnInit(): void {
    this.loadCurrentUser();

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.userId = +idParam;
        this.userService.getUserById(this.userId).subscribe(user => {
          this.userForm.patchValue({
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            role: user.role,
            status: user.status
          });
        });
      }
    });
  }




  showValidationErrors = false; // Nouvelle propriété

  // État
  showConfirmDialog: boolean = false;
  // Cette méthode déclenche l'affichage du popup de modificatuon
  showmodifPopup() {
    // Activer l'affichage des erreurs
    this.showValidationErrors = true;

    // Marquer tous les champs comme touchés
    this.userForm.markAllAsTouched();

    if (this.userForm.invalid) {
      return; // Ne pas continuer si le formulaire est invalide
    }
    this.showConfirmDialog = true;}
  // Cette méthode est appelée lorsque l'utilisateur confirme la modification
  onSubmit(): void {
    if (this.userForm.valid) {
      const updatedUser: User = this.userForm.value;
      this.userService.updateUser(this.userId, updatedUser, this.currentUser.id).subscribe({
        next: () => {
          this.snackBar.open('Utilisateur modifié avec succès.', 'Fermer', {
            duration: 3000,
            verticalPosition: 'bottom',
            panelClass: ['snackbar-success']  // Optionnel : classe CSS personnalisée
          });
          this.router.navigate(['/infouser', this.userId]);
        },
        error: err => {
          this.snackBar.open('Erreur lors de la modification de l’utilisateur.', 'Fermer', {
            duration: 3000,
            verticalPosition: 'bottom',
            panelClass: ['snackbar-error']  // Optionnel : classe CSS personnalisée
          });
          console.error('Erreur lors de la mise à jour :', err);
        }
      });
    }
  }
  // Cette méthode est appelée lorsque l'utilisateur annule la modification
  cancelmodifier() {
    this.showConfirmDialog = false;}


  openModalNotification(): void {
    this.dialog.open(NotificationComponentComponent, {
      width: '30%',  // Largeur de la modale
      height: '75%',  // Hauteur de la modale
      maxWidth: '100%', // Empêche que la modale dépasse de l'écran
      disableClose: false, // Permet de fermer en cliquant à l'extérieur
      position: {
        right: '1%',  // Positionne la modale à droite
        top: '4%'   // Centre la modale verticalement
      }
    });
  }
  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }




    protected readonly window = window;
}
