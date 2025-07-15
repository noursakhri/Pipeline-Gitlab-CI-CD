import { Injectable } from "@angular/core"
import { environment } from "../../environments/environment"
import { HttpClient } from "@angular/common/http"
import { Router } from "@angular/router"
import { Observable } from "rxjs"
import { DocumentSoumis } from "../Models/Document"

@Injectable({
  providedIn: "root",
})
export class DocumentSoumisService {
  private baseUrl = environment.apiUrl + "/documents/"

  constructor(
    private http: HttpClient,
    private router: Router,
  ) { }

  // 🔹 Récupérer les documents non archivés
  getAllDocuments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}all`)
  }

  // 🔹 Supprimer logiquement un document
  softDeleteDoc(docId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}softDelete/${docId}?userId=${userId}`);
  }

  // 🔹 Récupérer les documents archivés
  getArchivedDocuments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}archives`)
  }

  // 🔹 Archiver un document
  archiveDocument(docId: number, userId: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}archive/${docId}?userId=${userId}`, null);
  }

  // 🔹 Restaurer un document archivé (mettre archive à false)
  restaurerDocument(docId: number, userId: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}restaurer/${docId}?userId=${userId}`, null);
  }

  // 🔹 Obtenir les statistiques des documents par statut
  getStatsByStatus(): Observable<{ [status: string]: number }> {
    return this.http.get<{ [status: string]: number }>(`${this.baseUrl}stats/status`)
  }

  countDocs(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}count`)
  }

  // Nouvelle méthode pour récupérer un document par ID
  getDocumentById(id: number): Observable<DocumentSoumis> {
    return this.http.get<DocumentSoumis>(`${this.baseUrl}${id}`)
  }

  // Méthode pour télécharger un document
  downloadDocument(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}download/${id}`, {
      responseType: "blob",
    })
  }

  // Méthode pour obtenir l'URL de visualisation d'un document
  getDocumentViewUrl(id: number): string {
    return `${this.baseUrl}view/${id}`
  }

  // 🔹 NOUVELLE : Méthode pour obtenir l'URL Google Docs Viewer
  getGoogleDocsViewerUrl(id: number): string {
    const documentUrl = encodeURIComponent(`${this.baseUrl}view/${id}`)
    return `https://docs.google.com/gviewer?url=${documentUrl}&embedded=true`
  }

  // 🔹 NOUVELLE : Méthode pour obtenir l'URL Office Online Viewer
  getOfficeOnlineViewerUrl(id: number): string {
    const documentUrl = encodeURIComponent(`${this.baseUrl}view/${id}`)
    return `https://view.officeapps.live.com/op/embed.aspx?src=${documentUrl}`
  }

  // 🔹 NOUVELLE : Vérifier si le document est supporté nativement
  isNativelySupportedFormat(fileName: string): boolean {
    const extension = fileName.split(".").pop()?.toLowerCase()
    return ["pdf", "txt", "html", "htm"].includes(extension || "")
  }

  // 🔹 NOUVELLE : Obtenir le type de viewer recommandé
  getRecommendedViewer(fileName: string): "native" | "google" | "office" | "download" {
    const extension = fileName.split(".").pop()?.toLowerCase()

    switch (extension) {
      case "pdf":
      case "txt":
      case "html":
      case "htm":
        return "native"
      case "doc":
      case "docx":
      case "xls":
      case "xlsx":
      case "ppt":
      case "pptx":
        return "office"
      default:
        return "download"
    }
  }
}
