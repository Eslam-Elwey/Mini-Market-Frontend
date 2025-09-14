import { inject, Injectable, signal } from '@angular/core';
import { RequestState } from './../types/request.interface';
import { catchError, finalize, Observable, of, tap } from 'rxjs';
import { environment } from '../../environment/environment';
import { Product } from '../types/product.types';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class ApiRequestService<T> {

  private initialState : RequestState<T> = {
    loading : false ,
    success : false ,
    error : null ,
    data : null ,
    message : ''
  }

  http = inject(HttpClient) ;

  state = signal<RequestState<T>>(this.initialState) ;

  track(observable:Observable<T>):Observable<T|null> {
    this.state.set({
      loading : true ,
      success : false ,
      error : null ,
      data : null ,
      message : ''
    }) ;

    return observable.pipe(
      tap(data=>
        this.state.update(prev=>({...prev,data,success:true})) //update data an success
      ),
      catchError( (error) => {
        const backendMessage = error.error?.message || 'An unexpected error occurred';
        console.error('error occured',error);
        this.state.update((prev)=>({...prev,error:error.message,success:false,message:backendMessage})) ;
        return of(null);
      }) ,
      finalize(() => this.state.update(prev=>({...prev,loading:false}))) //set loading state back to false again at end
    )

  }

  updateProduct(id: string, productData: FormData) {
  return this.http.patch<{ status: string; data: { updatedProduct: Product } }>(
    `${environment.apiURL}/products/${id}`,
    productData
  );
}

  reset(){
    this.state.set(this.initialState);
  }

}
