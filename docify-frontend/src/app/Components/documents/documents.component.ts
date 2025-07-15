import { Component, OnInit } from "@angular/core"
import { User } from "../../Models/User"
import { MatDialog } from "@angular/material/dialog"
import { Router, RouterModule } from "@angular/router"
import { UserService } from "../../Services/user.service"
import { NotificationComponentComponent } from "../notification-component/notification-component.component"
import { CommonModule, NgForOf, NgIf } from "@angular/common"
import { LeftColumnComponent } from "../left-column/left-column.component"
import { FormsModule } from "@angular/forms"
import { DocumentSoumisService } from "../../Services/document-soumis.service"
import { DocumentSoumis } from "../../Models/Document"
import { DocumentStatus } from "../../Models/DocumentStatus"
import { NotificationService } from '../../Services/notification.service';
import { timer } from 'rxjs';

@Component({
  selector: "app-documents",
  standalone: true,
  imports: [NgForOf, NgIf, LeftColumnComponent, RouterModule, CommonModule, FormsModule],
  templateUrl: "./documents.component.html",
  styleUrls: ["./documents.component.css"],
})
export class DocumentsComponent implements OnInit {
  unreadNotificationsCount = 0;

  currentUser!: User
  selectedContactIds: number[] = []
  allDocs: DocumentSoumis[] = [] // Tous les contacts chargés
  filteredDocs: DocumentSoumis[] = [] // Contacts après filtrage
  displayedDocs: DocumentSoumis[] = [] // Contacts affichés (après pagination)
  pageSize = 10 // Nombre d'éléments par page
  currentPage = 0
  filters = {
    fileName: "",
    type: "",
    format: "",
    documentStatus: "" as DocumentStatus | "",
    datesoumission: "",
    datevalidation: "",
  }

  getDisplayedRange(): string {
    if (this.filteredDocs.length === 0) return "0-0"

    const start = this.currentPage * this.pageSize + 1
    const end = Math.min((this.currentPage + 1) * this.pageSize, this.filteredDocs.length)
    return `${start}-${end}`
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredDocs.length / this.pageSize)
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--
      this.updatePaginatedData()
    }
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages() - 1) {
      this.currentPage++
      this.updatePaginatedData()
    }
  }

  private updatePaginatedData(): void {
    const startIndex = this.currentPage * this.pageSize
    const endIndex = startIndex + this.pageSize
    this.displayedDocs = this.filteredDocs.slice(startIndex, endIndex)
  }

  constructor(
    private dialog: MatDialog,
    private router: Router,
    private userService: UserService,
    private documentSoumisService: DocumentSoumisService
    , private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.loadCurrentUser()
    this.loadDocuments()
    // Fermer les popups si on clique ailleurs
    document.addEventListener("click", (event) => {
      const target = event.target as HTMLElement
      // Ne pas fermer si on clique sur le bouton de filtres ou dans le popup
      if (!target.closest(".button-base") && !target.closest(".filters-popup-content")) {
        this.activePopup = null
        // Ne pas fermer le popup de filtres si on clique dedans
        if (!target.closest(".filters-popup-content")) {
          this.showFiltersPopup = false
        }
      }
    });
    this.loadUnreadNotifications(); // Ajoutez cette ligne
    // Vérifier les nouvelles notifications toutes les minutes
    timer(0, 1000).subscribe(() => this.loadUnreadNotifications());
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

  loadCurrentUser(): void {
    this.userService.getCurrentUser().subscribe(
      (user) => {
        this.currentUser = user
      },
      (error) => {
        console.error("Erreur lors du chargement du profil", error)
      },
    )
  }

  loadDocuments(): void {
    this.documentSoumisService.getAllDocuments().subscribe(
      (data: DocumentSoumis[]) => {
        this.allDocs = data
        this.applyFilters() // Applique les filtres et pagination
      },
      (error) => {
        console.error("Erreur lors du chargement des contacts :", error)
      },
    )
  }

  toggleSelection(id: number): void {
    if (this.selectedContactIds.includes(id)) {
      this.selectedContactIds = this.selectedContactIds.filter((uid) => uid !== id)
    } else {
      this.selectedContactIds.push(id)
    }
  }

  // 🔹 NOUVELLE MÉTHODE : Vérifier si le document est un PDF
  isPdfDocument(document: DocumentSoumis): boolean {
    if (!document || !document.fileName) return false
    const extension = document.fileName.split(".").pop()?.toLowerCase()
    return extension === "pdf"
  }

  // 🔹 NOUVELLE MÉTHODE : Obtenir l'icône appropriée selon le type de fichier
  getFileIcon(document: DocumentSoumis): string {
    if (!document || !document.fileName) return "fas fa-file"

    const extension = document.fileName.split(".").pop()?.toLowerCase()

    switch (extension) {
      case "pdf":
        return "fas fa-file-pdf text-danger"
      case "doc":
      case "docx":
        return "fas fa-file-word text-primary"
      case "xls":
      case "xlsx":
        return "fas fa-file-excel text-success"
      case "ppt":
      case "pptx":
        return "fas fa-file-powerpoint text-warning"
      case "txt":
        return "fas fa-file-alt text-secondary"
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
        return "fas fa-file-image text-info"
      default:
        return "fas fa-file text-muted"
    }
  }

  // 🔹 NOUVELLE MÉTHODE : Obtenir le type de fichier pour l'affichage
  getFileTypeDisplay(document: DocumentSoumis): string {
    if (!document || !document.fileName) return "Inconnu"

    const extension = document.fileName.split(".").pop()?.toLowerCase()

    switch (extension) {
      case "pdf":
        return "PDF"
      case "doc":
      case "docx":
        return "Word"
      case "xls":
      case "xlsx":
        return "Excel"
      case "ppt":
      case "pptx":
        return "PowerPoint"
      case "txt":
        return "Texte"
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
        return "Image"
      default:
        return extension?.toUpperCase() || "Fichier"
    }
  }

  // popup du fleche de date
  activePopup: string | null = null // Stocke quel popup est ouvert

  // État
  showactivationConfirmDialog = false
  // Cette méthode déclenche l'affichage du popup de activation
  showactivationPopup() {
    this.showactivationConfirmDialog = true
  }
  // Cette méthode est appelée lorsque l'utilisateur confirme la activation

  // Cette méthode est appelée lorsque l'utilisateur annule la suppression
  cancelactivation() {
    this.showactivationConfirmDialog = false
  }

  // État pour afficher le popup de confirmation de desactivation
  showDesactivDialog = false
  // Méthode pour afficher le popup de confirmation de desactivation
  showDesactivConfirmationPopup() {
    this.showDesactivDialog = true
  }

  // Ajoutez cette méthode dans la classe DocumentsComponent
  downloadDocument(doc: DocumentSoumis): void {
    this.documentSoumisService.downloadDocument(doc.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob)
        const a = window.document.createElement("a")
        a.href = url
        a.download = doc.fileName
        window.document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        window.document.body.removeChild(a)
      },
      error: (err) => {
        console.error("Erreur lors du téléchargement:", err)
      },
    })
  }

  // Méthode pour annuler l'archivage
  canceldesactivation() {
    this.showDesactivDialog = false
  }


  goToProfile() {
    this.router.navigate(["/profiladmin"])
  }

  toggleSortPopup(type: string, event: MouseEvent): void {
    event.stopPropagation()
    this.activePopup = this.activePopup === type ? null : type // Ferme si déjà ouvert, sinon l'affiche
  }

  sortBy(type: string): void {
    // Crée une copie du tableau pour déclencher le changement de détection
    const filteredCopy = [...this.filteredDocs]

    if (type === "recent") {
      filteredCopy.sort((a, b) => new Date(b.datesoumission).getTime() - new Date(a.datesoumission).getTime())
    } else {
      filteredCopy.sort((a, b) => new Date(a.datesoumission).getTime() - new Date(b.datesoumission).getTime())
    }

    this.filteredDocs = filteredCopy
    this.currentPage = 0 // Réinitialise à la première page après le tri
    this.updatePaginatedData()
    this.activePopup = null
  }

  sortByValidationdate(type: string): void {
    // Crée une copie du tableau pour déclencher le changement de détection
    const filteredCopy = [...this.filteredDocs]

    if (type === "recent") {
      filteredCopy.sort((a, b) => new Date(b.datevalidation).getTime() - new Date(a.datevalidation).getTime())
    } else {
      filteredCopy.sort((a, b) => new Date(a.datevalidation).getTime() - new Date(b.datevalidation).getTime())
    }

    this.filteredDocs = filteredCopy
    this.currentPage = 0 // Réinitialise à la première page après le tri
    this.updatePaginatedData()
    this.activePopup = null
  }

  //État pour afficher le popup de filtres
  showFiltersPopup = false
  // Afficher/masquer le popup de filtres
  toggleFiltersPopup(event: MouseEvent): void {
    event.stopPropagation()
    this.showFiltersPopup = !this.showFiltersPopup
  }

  applyFilters(): void {
    this.currentPage = 0

    // Applique les filtres
    this.filteredDocs = this.allDocs.filter((contact) => {
      const matchfileName =
        !this.filters.fileName || contact.fileName.toLowerCase().includes(this.filters.fileName.toLowerCase())
      const matchtype = !this.filters.type || contact.type.toLowerCase().includes(this.filters.type.toLowerCase())
      const matchformat =
        !this.filters.format || contact.format.toLowerCase().includes(this.filters.format.toLowerCase())
      const matchStatus = !this.filters.documentStatus || contact.documentStatus === this.filters.documentStatus
      const matchDatesoumission =
        !this.filters.datesoumission || new Date(contact.datesoumission).toISOString().split("T")[0] === this.filters.datesoumission
      const matchdatevalidation =
        !this.filters.datevalidation ||
        new Date(contact.datevalidation).toISOString().split("T")[0] === this.filters.datevalidation

      return (
        matchfileName &&
        matchtype &&
        matchformat &&
        matchStatus &&
        matchStatus &&
        matchDatesoumission &&
        matchdatevalidation
      )
    })

    this.updatePaginatedData()
    this.showFiltersPopup = false
  }

  // Réinitialiser les filtres
  resetFilters(): void {
    this.filters = {
      fileName: "",
      type: "",
      format: "",
      documentStatus: "" as DocumentStatus | "",
      datesoumission: "",
      datevalidation: "",
    }
    this.currentPage = 0
    this.filteredDocs = [...this.allDocs]
    this.updatePaginatedData()
    this.showFiltersPopup = false
  }

  // Méthode pour ajouter/enlever la classe 'strikethrough'
  toggleBell(event: MouseEvent): void {
    const icon = event.target as HTMLElement
    icon.classList.toggle("strikethrough")
  }

  softDeleteSelected(): void {
    const idsToDelete = [...this.selectedContactIds]

    idsToDelete.forEach((id) => {
      this.documentSoumisService.softDeleteDoc(id, this.currentUser.id).subscribe({
        next: () => {
          // Supprime le document de la liste ou recharge la liste complète
          this.loadDocuments()
          this.selectedContactIds = this.selectedContactIds.filter((docId) => docId !== id)
        },
        error: (err) => {
          console.error(`Erreur lors de la suppression du document ${id} :`, err)
        },
      })
    })

    this.showactivationConfirmDialog = false
  }

  archiveSelected(): void {
    const idsToArchive = [...this.selectedContactIds]

    idsToArchive.forEach((id) => {
      this.documentSoumisService.archiveDocument(id, this.currentUser.id).subscribe({
        next: () => {
          // Mettre à jour la vue si nécessaire
          this.loadDocuments()
          this.selectedContactIds = this.selectedContactIds.filter((docId) => docId !== id)
        },
        error: (err) => {
          console.error(`Erreur lors de l'archivage du document ${id} :`, err)
        },
      })
    })

    this.showDesactivDialog = false
  }

  getStatusLabel(status: DocumentStatus): string {
    switch (status) {
      case DocumentStatus.VALIDE:
        return "validé"
      case DocumentStatus.EN_ATTENTE:
        return "En attente"
      case DocumentStatus.REJETE:
        return "rejeté"
      case DocumentStatus.EN_ATTENTE:
        return "en attente"
      default:
        return status
    }
  }

  protected readonly window = window
  protected readonly UserStatus = DocumentStatus
}
