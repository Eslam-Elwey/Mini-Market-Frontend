import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';
import { AuthService } from '../../services/auth.service';
import { ThemeButtonComponent } from '../theme-button/theme-button.component';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  imports: [ThemeButtonComponent, CommonModule, RouterLink],
  standalone: true
})
export class HeaderComponent implements OnInit {
  isLoggedIn$: Observable<boolean>;
  userName: string = '';
  userImage: string = '';

  constructor(private authService: AuthService, private router: Router) {
    this.isLoggedIn$ = this.authService.isLoggedIn$;
  }

  ngOnInit(): void {
    this.isLoggedIn$.subscribe((loggedIn) => {
      if (loggedIn) {
        const first = this.authService.first_name() ?? '';
        const last = this.authService.last_name() ?? '';
        const img = this.authService.image();

        this.userName = `${first} ${last}`.trim() || 'User';

       this.userImage = img
    ? `${environment.server}/img/users/${img}`
    : `${environment.server}/img/users/default.jpg`;

      } else {
        this.userName = '';
        this.userImage = '';
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
