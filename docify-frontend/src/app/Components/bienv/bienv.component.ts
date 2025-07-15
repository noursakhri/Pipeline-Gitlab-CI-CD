import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {DemoComponent} from '../demo/demo.component';
import {RouterModule} from '@angular/router';
@Component({
  selector: 'app-bienv',
  imports: [RouterModule],
  templateUrl: './bienv.component.html',
  styleUrl: './bienv.component.css'
})
export class BienvComponent {
  constructor(private dialog: MatDialog) {}

  openDemoDialog(): void {
    this.dialog.open(DemoComponent, {
      width: '80%',
      height: '60%',
      disableClose: false,
      panelClass: 'custom-dialog-container' // Ajout d'une classe personnalisée
    });
  }

}
