import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  CanActivateFn,
  CanActivateChildFn
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn | CanActivateChildFn = (
  next: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const toast = inject(ToastService);

  const isLoggedIn = authService.isLoggedIn();
  const userRole = authService.role();

  const requiredRole = next.data['role'];
  const publicOnly = next.data['publicOnly'];

  // Public-only routes: only accessible if NOT logged in
  if (publicOnly) {
    if (isLoggedIn) {
      toast.info('You are already logged in.', {
        title: 'Redirected',
        duration: 3000,
        showIcon: true,
      });

      router.navigate([userRole === 'admin' ? '/dashboard' : '/products']);
      return false;
    }
    // Allow access to public route
    return true;
  }

  // Protected routes: require login
  if (!isLoggedIn) {
    toast.error('You must be logged in to access this page.', {
      title: 'Access Denied',
      duration: 3000,
      showIcon: true,
    });

    router.navigate(['/login']);
    return false;
  }

  // Role-based routes: enforce role if defined
  if (requiredRole && userRole !== requiredRole) {
    toast.error('You are not authorized to access this page.', {
      title: 'Access Denied',
      duration: 3000,
      showIcon: true,
    });

    router.navigate([userRole === 'admin' ? '/dashboard' : '/products']);
    return false;
  }

  return true; // Access granted
};
