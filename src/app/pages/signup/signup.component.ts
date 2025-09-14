import { Component, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { SignupUser,SignUpResponse } from '../../types/user.types';
import { CommonModule } from '@angular/common';
import { RequestState } from '../../types/request.interface';


@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink]
})
export class SignupComponent {
  signupForm: FormGroup;
  isSubmitting = false;
  state: WritableSignal<RequestState<SignUpResponse>>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {
    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(3), this.noNumbersValidator]],
      lastName: ['', [Validators.required, Validators.minLength(3), this.noNumbersValidator]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      image: ['', [this.imageValidator]],

    });

    this.state = this.authService.signupState.state ;
  }

  noNumbersValidator(control: AbstractControl): { [key: string]: boolean } | null {
    if (/\d/.test(control.value)) {
      return { noNumbers: true };
    }
    return null;
  }

  imageValidator(control: AbstractControl): { [key: string]: boolean } | null {
    if (control.value && control.value.size) {
      const file = control.value;
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        return { invalidImage: true };
      }
    }
    return null;
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.toastService.info('Please fill all required fields.', {
        title: 'Sign Up Form',
        duration: 3000,
        cancelable: true
      });
      return;
    }

    this.isSubmitting = true;

    // Create FormData object to handle form submission with image
    const formData = new FormData();
    formData.append('first_name', this.signupForm.value.firstName);
    formData.append('last_name', this.signupForm.value.lastName);
    formData.append('email', this.signupForm.value.email);
    formData.append('password', this.signupForm.value.password);

    // Append image file if it exists
    if (this.signupForm.value.image) {
      formData.append('image', this.signupForm.value.image);
    }

    console.log(formData); // For debugging

    this.authService.signup(formData).subscribe((res) => {
      console.log(res) ;
      if (res?.status==='success') {
        this.router.navigate(['/login']);
        this.toastService.success('user created successfully', {
          title: 'Registration successful!',
          duration: 3000,
          cancelable: true,
          showIcon: true,
        });
        this.router.navigate(['/login']);
        this.signupForm.reset();
      } else {
        this.toastService.error(this.state().message?? '', {
          title: 'Error',
          cancelable: true,
          showIcon: true,
        });

        this.isSubmitting = false;
      }
    });
  }

 onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    this.signupForm.patchValue({ image: file });  // stores File object in form
    this.signupForm.get('image')?.updateValueAndValidity();
  }
}

  get f() {
    return this.signupForm.controls;
  }
}
