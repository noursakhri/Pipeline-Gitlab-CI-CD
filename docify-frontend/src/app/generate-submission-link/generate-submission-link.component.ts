import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SubmissionLinkService } from '../Services/submission-link.service';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-generate-submission-link',
  imports: [CommonModule, CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './generate-submission-link.component.html',
  styleUrl: './generate-submission-link.component.css'
})
export class GenerateSubmissionLinkComponent implements OnInit {
  linkForm: FormGroup;
  workflows: any[] = [];
  contacts: any[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  generatedLink = '';

  constructor(
    private fb: FormBuilder,
    private submissionLinkService: SubmissionLinkService
  ) {
    this.linkForm = this.fb.group({
      workflowId: ['', Validators.required],
      contactId: ['', Validators.required],
      expirationDays: [7, [Validators.required, Validators.min(1), Validators.max(30)]]
    });
  }

  ngOnInit(): void {
    // Charger les workflows et contacts (à implémenter selon votre API)
    this.loadWorkflows();
    this.loadContacts();
  }

  loadWorkflows(): void {
    this.isLoading = true;
    this.submissionLinkService.getWorkflows().subscribe({
      next: (workflows) => {
        this.workflows = workflows;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des workflows', err);
        this.errorMessage = 'Erreur lors du chargement des workflows';
        setTimeout(() => this.errorMessage = '', 3000);
        this.isLoading = false;
      }
    });
  }

  loadContacts(): void {
    this.isLoading = true;
    this.submissionLinkService.getContacts().subscribe({
      next: (contacts) => {
        this.contacts = contacts;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des contacts', err);
        this.errorMessage = 'Erreur lors du chargement des contacts';
        setTimeout(() => this.errorMessage = '', 3000);
        this.isLoading = false;
      }
    });
  }

  generateLink(): void {
    if (this.linkForm.invalid) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    const { workflowId, contactId, expirationDays } = this.linkForm.value;

    this.submissionLinkService.generateSubmissionLink(workflowId, contactId, expirationDays)
      .subscribe({
        next: (response) => {
          this.successMessage = 'Lien généré et envoyé avec succès';
          this.generatedLink = `${window.location.origin}/soumission-documents/${response.token}`;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur lors de la génération du lien', err);
          this.errorMessage = 'Erreur lors de la génération du lien';
          this.isLoading = false;
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
  }

  copyLink(): void {
    navigator.clipboard.writeText(this.generatedLink).then(() => {
      this.successMessage = 'Lien copié dans le presse-papiers';
      setTimeout(() => this.successMessage = '', 3000);
    });
  }
}