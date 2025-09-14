import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { ProductsComponent } from './pages/products/products.component';
import { authGuard } from './guards/auth.guard';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';
import { UsersDashboardComponent } from './pages/users-dashboard/users-dashboard.component';
import { ProductsDashboardComponent } from './pages/products-dashboard/products-dashboard.component';
import { NotFoundComponent } from './pages/notfound/notfound.component';

export const routes: Routes = [

  {
    path: '',
    component: HomeComponent,
    title: 'home',
    canActivate: [authGuard],
    data: { publicOnly: true },
  },
  {
    path: 'login',
    component: LoginComponent,
    title: 'login',
    canActivate: [authGuard],
    data: { publicOnly: true },
  },
  {
    path: 'signup',
    component: SignupComponent,
    title: 'signup',
    canActivate: [authGuard],
    data: { publicOnly: true },
  },


  {
    path: 'products',
    component: ProductsComponent,
    title: 'products',
    canActivate: [authGuard],
    data: { role: 'user' },
  },


  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    title: 'Dashboard',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    data: { role: 'admin' },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'products' },
      { path: 'users', component: UsersDashboardComponent },
      { path: 'products', component: ProductsDashboardComponent },
    ],
  },


  { path: '**', component:NotFoundComponent },
];
