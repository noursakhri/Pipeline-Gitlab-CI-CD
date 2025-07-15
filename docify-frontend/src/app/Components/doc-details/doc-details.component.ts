import { Component, OnInit } from "@angular/core"
import { NgxDocViewerModule } from "ngx-doc-viewer"
import { MatDialog } from "@angular/material/dialog"
import { Router, ActivatedRoute } from "@angular/router"
import { DocumentSoumisService } from "../../Services/document-soumis.service"
import { DocumentSoumis } from "../../Models/Document"
import { CommonModule } from "@angular/common"
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser"

// Définir le type viewerType pour ngx-doc-viewer
type ViewerType = "pdf" | "office" | "url" | "google" | "mammoth"

@Component({
  selector: "app-doc-details",
  imports: [NgxDocViewerModule, CommonModule],
  templateUrl: "./doc-details.component.html",
  styleUrl: "./doc-details.component.css",
})
export class DocDetailsComponent implements OnInit {
  document: DocumentSoumis | null = null
  documentUrl = ""
  isLoading = true
  error = ""
  viewerType: "native" | "iframe" | "download" | "unsupported" = "native"
  safeUrl: SafeResourceUrl | null = null
  showViewerError = false
  currentViewerMode: "ngx-doc-viewer" | "direct-link" | "download" = "ngx-doc-viewer"

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private router: Router,
    private documentService: DocumentSoumisService,
    private sanitizer: DomSanitizer,
  ) { }

  ngOnInit(): void {
    this.loadDocument()
  }

  loadDocument(): void {
    const documentId = this.route.snapshot.paramMap.get("id")
    console.log("Document ID récupéré de l'URL:", documentId)

    if (documentId) {
      this.documentService.getDocumentById(+documentId).subscribe({
        next: (document) => {
          console.log("Document récupéré:", document)
          this.document = document
          this.setupDocumentViewer(document)
          this.isLoading = false
        },
        error: (err) => {
          console.error("Erreur lors du chargement du document:", err)
          this.error = "Erreur lors du chargement du document"
          this.isLoading = false
        },
      })
    } else {
      this.error = "ID du document manquant"
      this.isLoading = false
    }
  }

  setupDocumentViewer(document: DocumentSoumis): void {
    const extension = document.fileName.split(".").pop()?.toLowerCase()
    console.log("Extension du fichier:", extension)

    switch (extension) {
      case "pdf":
        this.setupPdfViewer(document)
        break
      case "txt":
      case "html":
      case "htm":
        this.setupTextViewer(document)
        break
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
      case "svg":
        this.setupImageViewer(document)
        break
      case "doc":
      case "docx":
      case "xls":
      case "xlsx":
      case "ppt":
      case "pptx":
        // Pour les documents Office, utiliser l'affichage direct ou téléchargement
        this.setupOfficeDocumentFallback(document)
        break
      default:
        this.setupDownloadOnly(document)
        break
    }
  }

  setupPdfViewer(document: DocumentSoumis): void {
    console.log("Configuration du viewer PDF")
    this.documentUrl = this.documentService.getDocumentViewUrl(document.id)
    this.viewerType = "native"
    this.currentViewerMode = "ngx-doc-viewer"
    this.showViewerError = false
  }

  setupTextViewer(document: DocumentSoumis): void {
    console.log("Configuration du viewer texte")
    this.documentUrl = this.documentService.getDocumentViewUrl(document.id)
    this.viewerType = "native"
    this.currentViewerMode = "ngx-doc-viewer"
    this.showViewerError = false
  }

  setupImageViewer(document: DocumentSoumis): void {
    console.log("Configuration du viewer image")
    this.documentUrl = this.documentService.getDocumentViewUrl(document.id)
    this.viewerType = "iframe"
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.documentUrl)
    this.currentViewerMode = "direct-link"
    this.showViewerError = false
  }

  setupOfficeDocumentFallback(document: DocumentSoumis): void {
    console.log("Configuration pour document Office - mode fallback")
    // Pour les documents Office, commencer par l'affichage direct
    this.documentUrl = this.documentService.getDocumentViewUrl(document.id)
    this.viewerType = "iframe"
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.documentUrl)
    this.currentViewerMode = "direct-link"
    this.showViewerError = false
  }

  setupDownloadOnly(document: DocumentSoumis): void {
    console.log("Format non supporté pour l'aperçu")
    this.viewerType = "download"
    this.currentViewerMode = "download"
    this.showViewerError = false
  }

  // Fallback en cas d'erreur du viewer
  onViewerError(): void {
    console.log("Erreur du viewer, tentative de fallback")
    this.showViewerError = true

    if (this.document) {
      const extension = this.document.fileName.split(".").pop()?.toLowerCase()

      if (["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension || "")) {
        // Pour les documents Office, proposer directement le téléchargement
        console.log("Document Office - fallback vers téléchargement")
        this.viewerType = "download"
        this.currentViewerMode = "download"
      } else if (this.currentViewerMode === "ngx-doc-viewer") {
        // Pour les autres types, essayer l'affichage direct
        console.log("Fallback vers affichage direct")
        this.setupDirectViewer(this.document)
      } else {
        // Si tout échoue, proposer le téléchargement
        console.log("Fallback final vers téléchargement")
        this.viewerType = "download"
        this.currentViewerMode = "download"
      }
    }
  }

  setupDirectViewer(document: DocumentSoumis): void {
    console.log("Configuration du viewer direct")
    this.documentUrl = this.documentService.getDocumentViewUrl(document.id)
    this.viewerType = "iframe"
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.documentUrl)
    this.currentViewerMode = "direct-link"
    this.showViewerError = false
  }

  // Méthode pour changer de viewer manuellement
  switchToNativeViewer(): void {
    if (this.document) {
      const extension = this.document.fileName.split(".").pop()?.toLowerCase()
      if (extension === "pdf") {
        this.setupPdfViewer(this.document)
      } else if (["txt", "html", "htm"].includes(extension || "")) {
        this.setupTextViewer(this.document)
      } else {
        // Pour les autres formats, essayer quand même le viewer natif
        this.documentUrl = this.documentService.getDocumentViewUrl(this.document.id)
        this.viewerType = "native"
        this.currentViewerMode = "ngx-doc-viewer"
        this.showViewerError = false
      }
    }
  }

  switchToDirectViewer(): void {
    if (this.document) {
      this.setupDirectViewer(this.document)
    }
  }

  switchToDownload(): void {
    this.viewerType = "download"
    this.currentViewerMode = "download"
  }

  getDocumentViewer(): ViewerType {
    if (!this.document) return "pdf"

    const extension = this.document.fileName.split(".").pop()?.toLowerCase()
    console.log("Extension du fichier pour viewer:", extension)

    switch (extension) {
      case "pdf":
        return "pdf"
      case "txt":
      case "html":
      case "htm":
        return "url"
      default:
        // Pour tous les autres formats, utiliser "url" qui est plus générique
        return "url"
    }
  }

  // Vérifier si le document est un document Office
  isOfficeDocument(): boolean {
    if (!this.document) return false
    const extension = this.document.fileName.split(".").pop()?.toLowerCase()
    return ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension || "")
  }

  // Vérifier si le document est un PDF
  isPdfDocument(): boolean {
    if (!this.document) return false
    const extension = this.document.fileName.split(".").pop()?.toLowerCase()
    return extension === "pdf"
  }

  // Vérifier si le document est une image
  isImageDocument(): boolean {
    if (!this.document) return false
    const extension = this.document.fileName.split(".").pop()?.toLowerCase()
    return ["jpg", "jpeg", "png", "gif", "bmp", "svg"].includes(extension || "")
  }

  // Vérifier si le document est un fichier texte
  isTextDocument(): boolean {
    if (!this.document) return false
    const extension = this.document.fileName.split(".").pop()?.toLowerCase()
    return ["txt", "html", "htm"].includes(extension || "")
  }

  // Obtenir le type de document pour l'affichage
  getDocumentTypeDisplay(): string {
    if (!this.document) return "Inconnu"

    const extension = this.document.fileName.split(".").pop()?.toLowerCase()

    switch (extension) {
      case "pdf":
        return "Document PDF"
      case "doc":
      case "docx":
        return "Document Word"
      case "xls":
      case "xlsx":
        return "Feuille de calcul Excel"
      case "ppt":
      case "pptx":
        return "Présentation PowerPoint"
      case "txt":
        return "Fichier texte"
      case "html":
      case "htm":
        return "Page web"
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
      case "svg":
        return "Image"
      default:
        return "Fichier " + (extension?.toUpperCase() || "inconnu")
    }
  }

  // Obtenir des conseils spécifiques selon le type de document
  getViewerAdvice(): string {
    if (!this.document) return ""

    const extension = this.document.fileName.split(".").pop()?.toLowerCase()

    switch (extension) {
      case "pdf":
        return "Les PDFs s'affichent généralement bien avec le viewer intégré."
      case "doc":
      case "docx":
      case "xls":
      case "xlsx":
      case "ppt":
      case "pptx":
        return "Les documents Office sont mieux visualisés avec leurs applications natives. Téléchargez le fichier pour une meilleure expérience."
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
      case "svg":
        return "Les images s'affichent directement dans le navigateur."
      case "txt":
      case "html":
      case "htm":
        return "Les fichiers texte s'affichent directement dans le viewer."
      default:
        return "Ce type de fichier nécessite une application spécialisée pour être ouvert."
    }
  }


  goBack(): void {
    this.router.navigate(["/doc"])
  }

  downloadDocument(): void {
    if (this.document) {
      this.documentService.downloadDocument(this.document.id).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement("a")
          a.href = url
          a.download = this.document!.fileName
          document.body.appendChild(a)
          a.click()
          window.URL.revokeObjectURL(url)
          document.body.removeChild(a)
        },
        error: (err) => {
          console.error("Erreur lors du téléchargement:", err)
        },
      })
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case "VALIDE":
        return "Validé"
      case "EN_ATTENTE":
        return "En attente"
      case "REJETE":
        return "Rejeté"
      default:
        return status
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case "VALIDE":
        return "status-valid"
      case "EN_ATTENTE":
        return "status-pending"
      case "REJETE":
        return "status-rejected"
      default:
        return "status-default"
    }
  }

  getDocumentType(): string {
    if (!this.document) return "N/A"

    if (this.document.documentParametreId && this.document.documentParametreId.typeDocument) {
      return this.document.documentParametreId.typeDocument
    }

    return this.document.type || "Type non défini"
  }
}
