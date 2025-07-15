import { Injectable } from '@angular/core';
import { WorkflowRequestDTO } from '../Models/WorkflowRequestDTO';

@Injectable({
  providedIn: 'root'
})
export class WorkflowModificationService {
  private step1Data: Partial<WorkflowRequestDTO> = {};
  private step2Data: Partial<WorkflowRequestDTO> = {};

  setStep1Data(data: Partial<WorkflowRequestDTO>) {
    // Copie profonde des données pour éviter les références partagées
    this.step1Data = {
      nom: data.nom,
      description: data.description,
      progres: data.progres,
      duree: data.duree,
      notificationsActives: data.notificationsActives,
      contactIds: [...(data.contactIds || [])],
      documentIds: [...(data.documentIds || [])],
      userAssignesIds: [...(data.userAssignesIds || [])]
    };
  }

  setStep2Data(data: Partial<WorkflowRequestDTO>) {
    this.step2Data = { ...data };
  }

  getStep1Data(): Partial<WorkflowRequestDTO> {
    return { ...this.step1Data };
  }

  getFullData(): WorkflowRequestDTO {
    return {
      ...this.step1Data,
      ...this.step2Data
    } as WorkflowRequestDTO;
  }

  clearData() {
    this.step1Data = {};
    this.step2Data = {};
  }
}
