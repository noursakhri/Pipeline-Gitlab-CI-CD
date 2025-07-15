import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
@Injectable({
    providedIn: 'root'
})
export class WorkflowService {
    private baseUrl = 'http://localhost:8080/api/workflows'; // Modifier l'URL de base en conséquence


    constructor(private http: HttpClient, private router: Router) { }
    createWorkflow(workflowDto: any): Observable<any> {
        return this.http.post(`${this.baseUrl}/create`, workflowDto);
    }
    getAllWorkflows(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/all`);
    }
    softDeleteWorkflow(workflowId: number, userId: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/softDelete/${workflowId}?userId=${userId}`);
    }

    getWorkflowById(workflowId: number): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/getWorkflowById/${workflowId}`);
    }
    // Méthode pour mettre à jour un workflow
    updateWorkflow(workflowId: number, workflowDto: any, userId: number): Observable<any> {
        return this.http.put(`${this.baseUrl}/update/${workflowId}?userId=${userId}`, workflowDto);
    }
    updateStatus(workflowId: number, status: string): Observable<void> {
        const url = `${this.baseUrl}/updatestatus/${workflowId}?status=${status}`;
        return this.http.patch<void>(url, null);
    }
  toggleNotifications(workflowId: number): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/togglenotifworkflow/${workflowId}`, {});
  }



  // Méthode pour récupérer les statistiques des workflows par statut
  getWorkflowStatsByStatus(): Observable<{ [status: string]: number }> {
    return this.http.get<{ [status: string]: number }>(`${this.baseUrl}/stats/status`);
  }
  countWorkflows(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count`);
  }

  getWorkflowProgress(workflowId: number): Observable<any[]> {
    return this.http.get<any[]>(`http://localhost:8080/api/workflow-history/${workflowId}`);
  }


}
