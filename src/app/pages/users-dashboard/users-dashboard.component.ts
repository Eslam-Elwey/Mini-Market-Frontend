import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { ApiRequestService } from '../../services/api-request.service';
import { ToastService } from '../../services/toast.service';
import { environment } from '../../../environment/environment';
import { User } from '../../types/user.types';




@Component({
  selector: 'app-users-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './users-dashboard.component.html',
})
export class UsersDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private api = inject(ApiRequestService<User[]>);
  private toast = inject(ToastService);

  users = signal<User[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.fetchUsers();
  }

  fetchUsers() {
    this.users.set([]);
    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.api
      .track(
        this.http.get<{ data: { users: User[] } }>(
          `${environment.apiURL}/users`
        )
      )
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          if (res?.data?.users?.length) {
            this.users.set(res.data.users);
            this.toast.success('Users fetched successfully!',{
              title : 'users' ,
              cancelable : true ,
              duration : 3000 ,
              showIcon : true
            });
          } else {
            this.errorMessage.set('No users found');
            this.toast.error('No users found');
          }
        },
        error: (err) => {
          const msg =
            err?.error?.message || 'Failed to load users. Please try again.';
          this.errorMessage.set(msg);
          this.toast.error(msg);
        },
      });
  }

  getImageUrl(img?: string): string {
    if (!img) return `${environment.server}/img/users/default.jpg`;
    return `${environment.server}/img/users/${img}`;
  }
}
