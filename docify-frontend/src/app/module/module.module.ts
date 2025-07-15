import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; // Si vous utilisez des formulaires
import { RouterModule } from '@angular/router';
import { BrowserModule } from '@angular/platform-browser';
import { MatDialogModule } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { UserService } from '../Services/user.service';
import { NotifierModule } from 'angular-notifier';
import { AddUserComponent } from '../Components/add-user/add-user.component';


@NgModule({
  declarations: [
    AddUserComponent

  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,       // Si vous utilisez des formulaires
    RouterModule,
    BrowserModule,
    MatDialogModule,
    BrowserModule,
    BrowserAnimationsModule, // Obligatoire pour Angular Material
    NgxDocViewerModule,
    NotifierModule,


  ],
  providers: [UserService], // <-- Assurez-vous que votre service est dans les providers


})
export class ModuleModule { }
