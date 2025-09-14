import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { RequestState } from '../../types/request.interface';
import { WritableSignal } from '@angular/core';
import { LoginResponse } from '../../types/user.types';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  isSubmitting = false;
  state: WritableSignal<RequestState<LoginResponse>>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      rememberMe: [false]
    });

    this.state = this.authService.loginState.state;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.toastService.error('Please fill all required fields.', {
        title: 'Login Failed',
        duration: 3000
      });
      return;
    }

    this.isSubmitting = true;

    this.authService.login(this.loginForm.value).subscribe((res) => {
      if (res?.status === 'success') {
        this.toastService.success('Welcome back!', {
          title: 'Login Successful',
          duration: 3000
        });

        const role = this.authService.role();
        if (role === 'user') {
          this.router.navigate(['/products']);
        } else if (role === 'admin') {
          this.router.navigate(['/dashbord']);
        }
      } else {
        this.toastService.error(this.state().message ?? 'Invalid credentials', {
          title: 'Login Failed',
          duration: 3000
        });
      }

      this.isSubmitting = false;
    });
  }

  get f() {
    return this.loginForm.controls;
  }
}
