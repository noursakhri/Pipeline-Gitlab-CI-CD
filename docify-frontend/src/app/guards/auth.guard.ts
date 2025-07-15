import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { UserService } from '../Services/user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private userService: UserService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const isLoggedIn = this.userService.isLoggedIn();

    // Si l'utilisateur est connecté et essaie d'accéder à /login → le rediriger vers /das (dashboard)
    if (isLoggedIn && state.url === '/login') {
      this.router.navigate(['/das']);
      return false;
    }

    // Si l'utilisateur est connecté → accès autorisé
    if (isLoggedIn) {
      return true;
    }

    // Sinon, rediriger vers /login en passant l'URL demandée
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}
