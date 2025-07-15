import { Injectable } from '@angular/core';
import {WorkflowRequestDTO} from '../Models/WorkflowRequestDTO';

@Injectable({
  providedIn: 'root'
})
export class WorkflowFormDataService {
  private step1Data: Partial<WorkflowRequestDTO> = {};
  private step2Data: Partial<WorkflowRequestDTO> = {};

  setStep1Data(data: Partial<WorkflowRequestDTO>) {
    this.step1Data = { ...data };
  }

  setStep2Data(data: Partial<WorkflowRequestDTO>) {
    this.step2Data = { ...data };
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
