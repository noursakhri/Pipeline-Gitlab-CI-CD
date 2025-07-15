import { Routes, RouterModule } from '@angular/router';
import { SignUpComponent } from './Components/sign-up/sign-up.component';
import { VerificationComponent } from './Components/verification/verification.component';
import { LoginComponent } from './Components/login/login.component';
import { DemoComponent } from './Components/demo/demo.component';
import { BienvComponent } from './Components/bienv/bienv.component';
import { DasComponent } from './Components/das/das.component';
import { ImporterContactComponent } from './Components/importer-contact/importer-contact.component';
import { DocumentsComponent } from './Components/documents/documents.component';
import { DocarchivesComponent } from './Components/docarchives/docarchives.component';
import { WorkflowsComponent } from './Components/workflows/workflows.component';
import { DocDetailsComponent } from './Components/doc-details/doc-details.component';
import { AddUserComponent } from './Components/add-user/add-user.component';
import { ParametrageWorkflowComponent } from './Components/parametrage-workflow/parametrage-workflow.component';
import { InfoUserComponent } from './Components/info-user/info-user.component';
import { ModifierUserComponent } from './Components/modifier-user/modifier-user.component';
import { UsersListComponent } from './Components/users-list/users-list.component';
import { CreerWorkflowComponent } from './Components/creer-workflow/creer-workflow.component';
import { DetailsWorkflowComponent } from './Components/details-workflow/details-workflow.component';
import { InfoWorkflowComponent } from './Components/info-workflow/info-workflow.component';
import { InfoContactComponent } from './Components/info-contact/info-contact.component';
import { ContactListComponent } from './Components/contact-list/contact-list.component';
import { LeftColumnComponent } from './Components/left-column/left-column.component';
import { NotificationComponentComponent } from './Components/notification-component/notification-component.component';
import { Text1Component } from './Components/text1/text1.component';
import { ModifierWorkflow1Component } from './Components/modifier-workflow1/modifier-workflow1.component';
import { ModifierWorkflow2Component } from './Components/modifier-workflow2/modifier-workflow2.component';
import { ProfilAdminComponent } from './Components/profil-admin/profil-admin.component';
import { SoumissionDocumentsComponent } from './Components/soumission-documents/soumission-documents.component';
import { ConfirmationSoumissionComponent } from './Components/confirmation-soumission/confirmation-soumission.component';
import { DocInfoComponent } from './Components/doc-info/doc-info.component';
import { MdpComponent } from './Components/mdp/mdp.component';
import { ReinitialiserMdpComponent } from './Components/reinitialiser-mdp/reinitialiser-mdp.component';
import { ForgetPasswordComponent } from './Components/forget-password/forget-password.component';
import { ResetPasswordComponent } from './Components/reset-password/reset-password.component';
import { AuthGuard } from './guards/auth.guard';
import { ContactupdateComponent } from './Components/contactupdate/contactupdate.component';
import { CreerContactComponent } from './Components/creer-contact/creer-contact.component';
import { ParametrageDocumentComponent } from './Components/parametrage-document/parametrage-document.component';
import { DocumentsParametresComponent } from './Components/documents-parametres/documents-parametres.component';
import { DetailDocParametreComponent } from './Components/detail-doc-parametre/detail-doc-parametre.component';
import { UpdateDocParamtreComponent } from './Components/update-doc-paramtre/update-doc-paramtre.component';
import { GenerateSubmissionLinkComponent } from './generate-submission-link/generate-submission-link.component';


export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignUpComponent },
  { path: 'verif', component: VerificationComponent },
  { path: 'video', component: DemoComponent },
  { path: '', component: BienvComponent },
  { path: 'das', component: DasComponent, canActivate: [AuthGuard] },
  { path: 'doc', component: DocumentsComponent, canActivate: [AuthGuard] },
  { path: 'arch', component: DocarchivesComponent, canActivate: [AuthGuard] },
  { path: 'infodoc', component: DocInfoComponent, canActivate: [AuthGuard] },
  { path: 'detailsdoc/:id', component: DocDetailsComponent, canActivate: [AuthGuard] },
  { path: 'adduser', component: AddUserComponent, canActivate: [AuthGuard] },
  { path: 'workflows', component: WorkflowsComponent },
  { path: 'parametrageworkflow', component: ParametrageWorkflowComponent, canActivate: [AuthGuard] },
  { path: 'userslist', component: UsersListComponent, canActivate: [AuthGuard] },
  { path: 'creerworkflow', component: CreerWorkflowComponent, canActivate: [AuthGuard] },
  { path: 'contactlist', component: ContactListComponent, canActivate: [AuthGuard] },
  { path: 'leftcolumn', component: LeftColumnComponent, canActivate: [AuthGuard] },
  { path: 'notification', component: NotificationComponentComponent, canActivate: [AuthGuard] },
  { path: 'text1', component: Text1Component, canActivate: [AuthGuard] },
  { path: 'workflows/creerworkflow', component: CreerWorkflowComponent, canActivate: [AuthGuard] },

  { path: 'profiladmin', component: ProfilAdminComponent, canActivate: [AuthGuard] },
  // { path: 'submitdocs', component: SoumissionDocumentsComponent },
  { path: 'confirmationsoumission', component: ConfirmationSoumissionComponent },
  { path: 'mdp', component: MdpComponent, canActivate: [AuthGuard] },
  { path: 'brouillon/creerworkflow', component: CreerWorkflowComponent, canActivate: [AuthGuard] },
  { path: 'reinitialisermdp', component: ReinitialiserMdpComponent },

  { path: 'generate-link', component: GenerateSubmissionLinkComponent },
  { path: 'soumission-documents/:token', component: SoumissionDocumentsComponent },

  { path: 'forgot-password', component: ForgetPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },



  { path: 'infouser/:id', component: InfoUserComponent, canActivate: [AuthGuard] },

  { path: 'modifieruser/:id', component: ModifierUserComponent, canActivate: [AuthGuard] },


  { path: 'infocontact/:id', component: InfoContactComponent, canActivate: [AuthGuard] },
  { path: 'updatecontact/:id', component: ContactupdateComponent },
  { path: 'creercontact', component: CreerContactComponent, canActivate: [AuthGuard] },
  { path: 'importercontact', component: ImporterContactComponent, canActivate: [AuthGuard] },
  { path: 'parametragedocument', component: ParametrageDocumentComponent, canActivate: [AuthGuard] },
  { path: 'documentsparametres', component: DocumentsParametresComponent, canActivate: [AuthGuard] },
  { path: 'detaildocparamtre/:id', component: DetailDocParametreComponent, canActivate: [AuthGuard] },
  { path: 'updatedocparametre/:id', component: UpdateDocParamtreComponent, canActivate: [AuthGuard] },
  { path: 'detailsworkflow/:id', component: DetailsWorkflowComponent, canActivate: [AuthGuard] },
  { path: 'infoworkflow/:id', component: InfoWorkflowComponent, canActivate: [AuthGuard] },
  { path: 'modifierworkflow1/:id', component: ModifierWorkflow1Component, canActivate: [AuthGuard] },
  { path: 'modifierworkflow2/:id', component: ModifierWorkflow2Component, canActivate: [AuthGuard] },












































];
