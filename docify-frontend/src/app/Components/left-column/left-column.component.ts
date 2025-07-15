import { Component, OnInit } from '@angular/core';
import { NgIf } from "@angular/common";
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UserService } from '../../Services/user.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-left-column',
  standalone: true,
  imports: [NgIf, RouterLink, RouterLinkActive],
  templateUrl: './left-column.component.html',
  styleUrl: './left-column.component.css'
})
export class LeftColumnComponent implements OnInit {
  constructor(private userService: UserService, private router: Router) {}

  activeSections: { [key: string]: boolean } = {
    documents: false,
    workflow: false,
    user: false,
    parametragedoc: false,
    contact: false,
  };

  // Carte des routes aux sections
  routeToSection: { [key: string]: string } = {
    '/userslist': 'user',
    '/adduser': 'user',
    '/doc': 'documents',
    '/arch': 'documents',
    '/workflows': 'workflow',
    '/creerworkflow': 'workflow',
    '/documentsparametres': 'parametragedoc',
    '/parametragedocument': 'parametragedoc',
    '/contactlist':'contact',
    '/creercontact':'contact',
  };

  ngOnInit() {
    // Ouvrir automatiquement la section correspondant à la route actuelle
    this.checkActiveRoute(this.router.url);

    // S'abonner aux changements de route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.checkActiveRoute(event.url);
    });
  }

  checkActiveRoute(url: string) {
    // Trouver la section correspondant à la route actuelle
    const section = this.routeToSection[url];
    if (section) {
      // Ouvrir la section correspondante
      this.activeSections[section] = true;
    }
  }

  toggleSection(section: string) {
    // Ferme toutes les sections sauf celle qui a été cliquée
    for (const key in this.activeSections) {
      if (key !== section) {
        this.activeSections[key] = false;
      }
    }
    // Change l'état de la section cliquée
    this.activeSections[section] = !this.activeSections[section];
  }

  isLinkActive(route: string): boolean {
    return this.router.url === route;
  }

  isSectionActive(section: string): boolean {
    // Vérifier si la section est active ou si un de ses liens est actif
    if (this.activeSections[section]) {
      return true;
    }

    // Vérifier si un des liens de cette section est actif
    const routes = Object.keys(this.routeToSection).filter(
      route => this.routeToSection[route] === section
    );

    return routes.some(route => this.isLinkActive(route));
  }

  onLogout(): void {
    this.userService.logout();
  }
}
