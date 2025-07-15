import {Component, OnInit} from '@angular/core';
import {DatePipe, NgIf} from '@angular/common';
import {LeftColumnComponent} from "../left-column/left-column.component";
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {NotificationComponentComponent} from '../notification-component/notification-component.component';
import {DocumentParametre} from '../../Models/DocumentParametre';
import {ParametragedocumentService} from '../../Services/parametragedocument.service';
import {timer} from 'rxjs';
import {NotificationService} from '../../Services/notification.service';
import {UserService} from '../../Services/user.service';

@Component({
  selector: 'app-detail-doc-parametre',
  imports: [NgIf, LeftColumnComponent, DatePipe,RouterModule],
  templateUrl: './detail-doc-parametre.component.html',
  styleUrl: './detail-doc-parametre.component.css'
})
export class DetailDocParametreComponent implements OnInit{
  unreadNotificationsCount = 0;

  documentParametre!: DocumentParametre;

  constructor(
    private parametragedocumentService: ParametragedocumentService,
    private route: ActivatedRoute,private dialog: MatDialog,private router: Router
    , private notificationService: NotificationService
    , private userService: UserService


  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.parametragedocumentService.getDocParamById(id).subscribe({
        next: (data: DocumentParametre) => {
          this.documentParametre = data;
        },
        error: (err) => {
          console.error('Erreur lors du chargement du document paramétré', err);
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

  goToProfile() {
    this.router.navigate(['/profiladmin']);
  }







  protected readonly window = window;
}

