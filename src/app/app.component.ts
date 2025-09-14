import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { DarkModeService } from './services/dark-mode.service';
import { AsyncPipe, CommonModule } from '@angular/common';
import { ToasterContainerComponent } from './components/toaster-container/toaster-container.component';
import { HeaderComponent } from "./components/header/header.component";
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AsyncPipe, ToasterContainerComponent, HeaderComponent,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true
})
export class AppComponent {

  isLoggedIn: boolean = false;

  constructor(public darkModeService: DarkModeService, private router: Router,private authService:AuthService) {
    // scroll to top on route change
    this.router.events.subscribe(() => {
      window.scrollTo({ behavior: 'smooth', top: 0, left: 0 });
    });
  }


  ngOnInit(): void {
    this.authService.isLoggedIn$.subscribe((loggedIn) => {
      this.isLoggedIn = loggedIn;
    });
  }
}
