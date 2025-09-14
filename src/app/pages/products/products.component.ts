import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../types/product.types';
import { environment } from '../../../environment/environment';
import { ApiRequestService } from '../../services/api-request.service';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../../services/toast.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './products.component.html',
})
export class ProductsComponent implements OnInit {
  private http = inject(HttpClient);
  private api = inject(ApiRequestService<Product[]>);
  private toast = inject(ToastService);

  products = signal<Product[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.fetchProducts();
  }

  fetchProducts() {
    // reset old state
    this.products.set([]);
    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.api
      .track(
        this.http.get<{ data: { products: Product[] } }>(
          `${environment.apiURL}/products`
        )
      )
      .pipe(finalize(() => this.isLoading.set(false))) // stop spinner always
      .subscribe({
        next: (res) => {
          if (res?.data?.products) {
            this.products.set(res.data.products);
            this.toast.success('Products fetched successfully!',{
              title : 'products' ,
              cancelable : true ,
              duration : 3000 ,
              showIcon : true
            });
          } else {
            this.errorMessage.set('No products found');
            this.toast.error('No products found');
          }
        },
        error: (err) => {
          const msg =
            err?.error?.message || 'Failed to load products. Please try again.';
          this.errorMessage.set(msg);
          this.toast.error(msg);
        },
      });
  }

  getImageUrl(img?: string): string {
    if (!img) return `${environment.server}/img/products/default.jpg`;
    return img.startsWith('http')
      ? img
      : `${environment.server}/img/products/${img}`;
  }
}
