// soumission-documents.component.ts
import { Component, HostListener, OnInit } from "@angular/core"
import { ActivatedRoute, Router } from "@angular/router"
import { HttpEventType, HttpResponse } from "@angular/common/http"
import { DocumentService } from "../../Services/document.service"
import { Document, DocumentSoumis, Workflow } from "../../Models/Document"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms"

@Component({
  selector: "app-soumission-documents",
  templateUrl: "./soumission-documents.component.html",
  styleUrls: ["./soumission-documents.component.css"],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class SoumissionDocumentsComponent implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private documentService: DocumentService,
  ) { }

  // Token de soumission
  submissionToken = ""

  // Propriétés pour le workflow
  currentWorkflow: Workflow | null = null

  // Propriétés pour les documents
  documents: Document[] = []

  // Propriétés pour l'interface utilisateur
  showFileTooLargeDialog = false
  maxFileSizeMB = 50
  currentDoc: any = null
  fileInputRef: any
  note = ""
  isLoading = false
  uploadProgress = 0
  allDocumentsUploaded = false
  showUnsupportedFormatDialog = false
  unsupportedFormatDoc: any = null
  errorMessage = ""
  successMessage = ""
  showAllFormats = false
  selectedDocForFormats: any = null
  showSuppConfirmDialog = false
  docToDelete: Document | null = null
  EnvoiDialog = false
  tokenInvalid = false
  tokenExpired = false

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.submissionToken = params["token"]
      if (this.submissionToken) {
        this.validateTokenAndLoadWorkflow()
      } else {
        this.errorMessage = "Token de soumission manquant"
        this.tokenInvalid = true
      }
    })
  }

  validateTokenAndLoadWorkflow(): void {
    this.isLoading = true

    this.documentService.validateSubmissionToken(this.submissionToken).subscribe({
      next: (response) => {
        if (response.valid) {
          this.loadWorkflowByToken()
        } else {
          this.errorMessage = "Le lien de soumission est invalide ou a expiré"
          this.tokenInvalid = true
          this.isLoading = false
        }
      },
      error: (err) => {
        console.error("Erreur lors de la validation du token", err)
        this.errorMessage = "Erreur lors de la validation du lien de soumission"
        this.tokenInvalid = true
        this.isLoading = false
      },
    })
  }

  loadWorkflowByToken(): void {
    this.documentService.getWorkflowBySubmissionToken(this.submissionToken).subscribe({
      next: (workflow) => {
        this.currentWorkflow = workflow
        this.initializeDocuments()
        this.loadSubmittedDocuments()
        this.isLoading = false
      },
      error: (err) => {
        console.error("Erreur lors du chargement du workflow", err)
        this.errorMessage = "Erreur lors du chargement des données"
        this.tokenInvalid = true
        this.isLoading = false
      },
    })
  }

  initializeDocuments(): void {
    if (!this.currentWorkflow) return

    this.documents = this.currentWorkflow.documentsParametres.map((dp) => {
      return {
        id: dp.id,
        typeDocument: dp.typeDocument,
        uploaded: false,
        selectedFileName: "",
        format: dp.formatsAcceptes || ["pdf", "doc", "png", "jpeg"],
        fileSize: "",
        documentSoumisId: null,
      }
    })
    console.log(this.documents);
  }

  loadSubmittedDocuments()
    : void {
    if (!this.submissionToken) return
    console.log("loadSubmittedDocuments")
    this.documentService.getDocumentsBySubmissionToken(this.submissionToken).subscribe({
      next: (documentsSoumis) => {
        console.log("Documents soumis reçus:", documentsSoumis)

        // CORRECTION : Utiliser documentParametreId au lieu du name pour la correspondance
        documentsSoumis.forEach((docSoumis) => {
          console.log(
            `Document soumis - ID: ${docSoumis.id}, ParametreID: ${docSoumis.documentParametreId?.id}, Nom: ${docSoumis.type}`,
          )
          this.documents.find((d) => console.log("d : " + d.id));

          // Rechercher par ID du paramètre au lieu du nom
          const localDoc = this.documents.find((d) => d.id === docSoumis.documentParametreId?.id)

          if (localDoc) {
            console.log(`Document local trouvé - ID: ${localDoc.id}, Nom: ${localDoc.typeDocument}`)

            // Mettre à jour les propriétés du document local
            localDoc.uploaded = docSoumis.uploaded
            localDoc.selectedFileName = docSoumis.fileName
            localDoc.fileSize = docSoumis.fileSize
            localDoc.id = docSoumis.id // Stocker l'ID du document soumis

            console.log(`Document mis à jour: ${localDoc.typeDocument}, ID: ${localDoc.id}, DocumentID: ${localDoc.id}`)
          } else {
            console.warn(`Aucun document local trouvé pour le paramètre ID: ${docSoumis.documentParametreId?.id}`)
          }
        })

        this.checkDocumentsStatus()
      },
      error: (err) => {
        console.error("Erreur lors du chargement des documents soumis", err)
      },
    })
  }
  checkDocumentsStatus(): void {
    const uploadedCount = this.documents.filter((doc) => doc.uploaded).length
    const progress = Math.round((uploadedCount / this.documents.length) * 100)

    if (this.currentWorkflow) {
      this.currentWorkflow.progres = progress
    }

    this.allDocumentsUploaded = uploadedCount === this.documents.length
  }

  onFileSelected(event: any, doc: Document): void {
    const file = event.target.files[0]
    this.currentDoc = doc
    this.fileInputRef = event.target
    console.log(this.currentDoc.id + this.currentDoc.selectedFileName + this.currentDoc.typeDocument)
    if (!file || !this.submissionToken) return

    const maxSizeBytes = this.maxFileSizeMB * 1024 * 1024

    if (file.size > maxSizeBytes) {
      this.showFileTooLargeDialog = true
      event.target.value = ""
      return
    }

    const fileExtension = file.name.split(".").pop()?.toLowerCase()
    console.log("file.name : " + file.name)
    console.log("fileExtension : " + fileExtension)
    console.log(doc.format);
    if (fileExtension && doc.format.includes(fileExtension)) {
      doc.file = file
      console.log(doc.uploaded + " / " + doc.id)
      if (doc.uploaded && doc.id) {
        console.log("remplaceeeeeeeselll")
        this.replaceDocument(doc)
      } else {
        console.log("uploaddddddddddd")
        this.uploadFile(doc)
      }
    } else {
      this.unsupportedFormatDoc = doc
      this.showUnsupportedFormatDialog = true
      event.target.value = ""
    }
  }

  uploadFile(doc: Document): void {
    if (!doc.file || !this.submissionToken) return

    this.isLoading = true
    this.uploadProgress = 0
    console.log("doc : " + doc.id + "  " + doc.selectedFileName + "dooooc.file : " + doc.file)
    this.documentService.uploadFile(doc.file, String(doc.id), this.submissionToken).subscribe({
      next: (event: any) => {
        if (event.type === HttpEventType.UploadProgress) {
          this.uploadProgress = Math.round((100 * event.loaded) / event.total)
        } else if (event instanceof HttpResponse) {
          const documentSoumis = event.body as DocumentSoumis
          doc.uploaded = true
          doc.selectedFileName = documentSoumis.fileName
          doc.fileSize = documentSoumis.fileSize
          doc.id = documentSoumis.id

          this.successMessage = "Fichier téléchargé avec succès"
          setTimeout(() => (this.successMessage = ""), 3000)

          // CORRECTION : Mise à jour de la progression depuis la réponse
          if (this.currentWorkflow && event.body.workflow) {
            this.currentWorkflow.progres = event.body.workflow.progres
          }

          this.checkDocumentsStatus()
          this.isLoading = false
        }
      },
      error: (err) => {
        console.error("Erreur lors du téléchargement du fichier", err)
        this.errorMessage = "Erreur lors du téléchargement du fichier"
        setTimeout(() => (this.errorMessage = ""), 3000)
        this.isLoading = false
      },
    })
  }

  replaceDocument(doc: Document): void {
    console.log("remplaceeeeeee")
    if (!doc.file || !this.submissionToken || !doc.id) return

    this.isLoading = true
    this.uploadProgress = 0

    console.log(`Remplacement document: DocumentSoumisID=${doc.id}, TypeDocument=${doc.typeDocument}`)

    this.documentService.replaceDocument(doc.id, doc.file, this.submissionToken).subscribe({
      next: (response: any) => {
        console.log("Document remplacé avec succès:", response)

        // Mettre à jour les propriétés du document
        if (response.document) {
          doc.selectedFileName = response.document.fileName
          doc.fileSize = response.document.fileSize
          doc.documentSoumisId = response.document.id
        }

        this.successMessage = "Document remplacé avec succès"
        setTimeout(() => (this.successMessage = ""), 3000)

        this.checkDocumentsStatus()
        this.isLoading = false
      },
      error: (err) => {
        console.error("Erreur lors du remplacement du document", err)
        this.errorMessage = "Erreur lors du remplacement du document"
        setTimeout(() => (this.errorMessage = ""), 3000)
        this.isLoading = false
      },
    })
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  retryFileUpload(doc: any): void {
    this.showUnsupportedFormatDialog = false
    if (this.fileInputRef) {
      this.fileInputRef.click()
    }
  }

  closeUnsupportedFormatDialog(): void {
    this.showUnsupportedFormatDialog = false
    this.unsupportedFormatDoc = null
  }

  retryFileUploadLarge(): void {
    this.showFileTooLargeDialog = false
    if (this.fileInputRef) {
      this.fileInputRef.click()
    }
  }

  closeFileTooLargeDialog(): void {
    this.showFileTooLargeDialog = false
    this.currentDoc = null
  }

  getAcceptedFormats(doc: any): string {
    return doc.format.map((f: string) => "." + f).join(",")
  }

  downloadFile(doc: Document): void {
    if (!doc.uploaded || !doc.selectedFileName || !doc.id) {
      console.warn("Aucun fichier à télécharger pour", doc.typeDocument)
      return
    }

    this.isLoading = true
    this.documentService.downloadDocument(doc.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = doc.selectedFileName
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        this.isLoading = false
      },
      error: (err) => {
        console.error("Erreur lors du téléchargement du fichier", err)
        this.errorMessage = "Erreur lors du téléchargement du fichier"
        setTimeout(() => (this.errorMessage = ""), 3000)
        this.isLoading = false
      },
    })
  }

  toggleFormatsPopup(doc: any, event: Event): void {
    event.stopPropagation()
    this.selectedDocForFormats = doc
    this.showAllFormats = !this.showAllFormats
  }

  closeFormatsPopup(event: Event): void {
    if (event) event.stopPropagation()
    this.showAllFormats = false
    this.selectedDocForFormats = null
  }

  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    if (this.showAllFormats && !(event.target as HTMLElement).closest(".formats-popup-content")) {
      this.closeFormatsPopup(event)
    }
  }

  showSuppPopup(doc: Document) {
    if (!doc.uploaded) return

    this.docToDelete = doc
    this.showSuppConfirmDialog = true
  }

  deleteDocument() {
    if (!this.docToDelete || !this.docToDelete.id) {
      this.showSuppConfirmDialog = false
      this.docToDelete = null
      return
    }

    this.isLoading = true
    this.documentService.deleteDocument(this.docToDelete.id).subscribe({
      next: () => {
        if (this.docToDelete) {
          this.docToDelete.uploaded = false
          this.docToDelete.selectedFileName = ""
          this.docToDelete.fileSize = ""
          this.docToDelete.file = undefined
          this.docToDelete.id = undefined
        }

        this.successMessage = "Document supprimé avec succès"
        setTimeout(() => (this.successMessage = ""), 3000)
        this.checkDocumentsStatus()
        this.isLoading = false
      },
      error: (err) => {
        console.error("Erreur lors de la suppression du document", err)
        this.errorMessage = "Erreur lors de la suppression du document"
        setTimeout(() => (this.errorMessage = ""), 3000)
        this.isLoading = false
      },
      complete: () => {
        this.showSuppConfirmDialog = false
        this.docToDelete = null
      },
    })
  }

  cancelDelete() {
    this.showSuppConfirmDialog = false
    this.docToDelete = null
  }

  showEnvoiPopup() {
    if (!this.allDocumentsUploaded) {
      this.errorMessage = "Veuillez télécharger tous les documents requis avant de soumettre"
      setTimeout(() => (this.errorMessage = ""), 3000)
      return
    }

    this.EnvoiDialog = true
  }

  // CORRECTION : Méthode Envoi mise à jour dans le composant Angular\
  Envoi() {
    if (!this.submissionToken) return;

    this.isLoading = true

    const documentInfo: any[] = []

    this.documents.forEach((doc) => {
      if (doc.uploaded && doc.selectedFileName) {
        documentInfo.push({
          name: doc.typeDocument, // Utiliser le nom du type de document
          fileName: doc.selectedFileName, // Nom du fichier uploadé
          documentSoumisId: doc.id, // ID du document soumis (optionnel pour debug)
        })
      }
    })

    console.log("Documents à envoyer:", documentInfo)

    this.documentService.finalizeSubmission(this.submissionToken, documentInfo, this.note).subscribe({
      next: (workflow) => {
        console.log("Documents envoyés avec succès", workflow)
        this.EnvoiDialog = false
        this.isLoading = false
        this.router.navigate(["/confirmationsoumission"])
      },
      error: (err) => {
        console.error("Erreur lors de l'envoi des documents", err)
        this.errorMessage = "Erreur lors de l'envoi des documents"
        setTimeout(() => (this.errorMessage = ""), 3000)
        this.isLoading = false
        this.EnvoiDialog = false
      },
    })
  }


  cancelEnvoi() {
    this.EnvoiDialog = false
  }

  quitter() {
    const hasUnsavedChanges = this.documents.some((doc) => doc.uploaded && doc.file)

    if (hasUnsavedChanges) {
      if (confirm("Vous avez des modifications non enregistrées. Voulez-vous vraiment quitter?")) {
        window.close()
      }
    } else {
      window.close()
    }
  }
}
