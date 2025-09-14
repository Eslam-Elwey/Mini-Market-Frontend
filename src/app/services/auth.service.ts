import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiRequestService } from './api-request.service';
import { LoginResponse, LoginUser, SignUpResponse } from '../types/user.types';
import { environment } from '../../environment/environment';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  private _token = signal<string | null>(null);
  private _role = signal<string | null>(null);
  private _first_name = signal<string | null>(null);
  private _last_name = signal<string | null>(null);
  private _image = signal<string | null>(null);

  readonly token = this._token.asReadonly();
  readonly role = this._role.asReadonly();
  readonly first_name = this._first_name.asReadonly();
  readonly last_name = this._last_name.asReadonly();
  readonly image = this._image.asReadonly();

  isLoggedIn = computed(() => !!this.token());

  private _isLoggedInSubject = new BehaviorSubject<boolean>(this.isLoggedIn());
  isLoggedIn$ = this._isLoggedInSubject.asObservable();

  loginState = new ApiRequestService<LoginResponse>();
  signupState = new ApiRequestService<SignUpResponse>();

  constructor() {
    this.restoreFromStorage();
  }

  //#region helpers
  private restoreFromStorage() {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const role = localStorage.getItem('role') || sessionStorage.getItem('role');
    const first = localStorage.getItem('first_name') || sessionStorage.getItem('first_name');
    const last = localStorage.getItem('last_name') || sessionStorage.getItem('last_name');
    const img = localStorage.getItem('image') || sessionStorage.getItem('image');

    if (token) {
      this._token.set(token);
      this._role.set(role);
      this._first_name.set(first);
      this._last_name.set(last);
      this._image.set(img);
      this._isLoggedInSubject.next(true);
    }
  }

  private setToken(
    token: string,
    rememberMe: boolean,
    role: string,
    fName: string,
    lName: string,
    img: string
  ): void {
    this._token.set(token);
    this._role.set(role);
    this._first_name.set(fName);
    this._last_name.set(lName);
    this._image.set(img);

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('token', token);
    storage.setItem('role', role);
    storage.setItem('first_name', fName);
    storage.setItem('last_name', lName);
    storage.setItem('image', img);

    this._isLoggedInSubject.next(true);
  }

  private removeToken() {
    this._token.set(null);
    this._role.set(null);
    this._first_name.set(null);
    this._last_name.set(null);
    this._image.set(null);

    localStorage.clear();
    sessionStorage.clear();

    this._isLoggedInSubject.next(false);
  }
  //#endregion

  login(loggedUser: LoginUser) {
    if (this.isLoggedIn()) {
      this.removeToken();
    }

    const req$ = this.http.post<LoginResponse>(`${environment.apiURL}/users/login`, {
      email: loggedUser.email,
      password: loggedUser.password
    });

    return this.loginState.track(req$).pipe(
      tap((res) => {
        if (res) {
          this.setToken(
            res.token,
            loggedUser.rememberMe ?? false,
            res.role,
            res.first_name,
            res.last_name,
            res.image
          );
        } else {
          this.removeToken();
        }
        return res;
      })
    );
  }

  signup(signedUser: FormData) {
    if (this.isLoggedIn()) {
      this.removeToken();
    }

    const req$ = this.http.post<SignUpResponse>(`${environment.apiURL}/users/signup`, signedUser);
    return this.signupState.track(req$);
  }

  logout() {
    this.removeToken();
    this.loginState.reset();
    this.signupState.reset();
  }
}
