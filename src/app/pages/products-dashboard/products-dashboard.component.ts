import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { ApiRequestService } from '../../services/api-request.service';
import { ToastService } from '../../services/toast.service';
import { environment } from '../../../environment/environment';
import { Product } from '../../types/product.types';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-products-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products-dashboard.component.html',
})
export class ProductsDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private api = inject(ApiRequestService<Product[]>);
  private toast = inject(ToastService);

  products = signal<Product[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  showForm = signal(false);
  editingProduct: Product | null = null;

  form = {
    name: '',
    description: '',
    quantity: null as number | null,
    price: null as number | null,
  };
  selectedFile: File | null = null;
  selectedFileName = signal('No file chosen');

  ngOnInit(): void {
    this.fetchProducts();
  }

  fetchProducts() {
    this.products.set([]);
    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.api
      .track(
        this.http.get<{ data: { products: Product[] } }>(
          `${environment.apiURL}/products`
        )
      )
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          if (res?.data?.products) {
            this.products.set(res.data.products);
            this.toast.success('products fetched successfully',{
              title : 'products' ,
              cancelable : true ,
              duration : 3000 ,
              showIcon : true
            })
          } else {
            this.errorMessage.set('No products found');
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

  openAddForm() {
    this.editingProduct = null;
    this.form = { name: '', description: '', quantity: null, price: null };
    this.selectedFile = null;
    this.selectedFileName.set('No file chosen');
    this.showForm.set(true);
  }

  openEditForm(product: Product) {
    this.editingProduct = product;
    this.form = {
      name: product.name,
      description: product.description,
      quantity: product.quantity,
      price: product.price,
    };
    this.selectedFile = null;
    this.selectedFileName.set(product.image || 'No file chosen');
    this.showForm.set(true);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input?.files?.length) {
      this.selectedFile = input.files[0];
      this.selectedFileName.set(this.selectedFile.name);
    } else {
      this.selectedFile = null;
      this.selectedFileName.set('No file chosen');
    }
  }

  onSubmit() {
    const formData = new FormData();
    formData.append('name', this.form.name);
    formData.append('description', this.form.description);
    formData.append('quantity', (this.form.quantity ?? '').toString());
    formData.append('price', (this.form.price ?? '').toString());
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.isLoading.set(true);

    if (this.editingProduct) {
      this.http
        .patch<{ status: string }>(
          `${environment.apiURL}/products/${this.editingProduct._id}`,
          formData
        )
        .pipe(finalize(() => this.isLoading.set(false)))
        .subscribe({
          next: () => {
            this.toast.success('Product updated successfully!');
            this.showForm.set(false);
            this.fetchProducts();
          },
          error: (err) => {
            const msg = err?.error?.message || 'Failed to update product.';
            this.toast.error(msg);
          },
        });
    } else {
      this.http
        .post<{ status: string }>(
          `${environment.apiURL}/products`,
          formData
        )
        .pipe(finalize(() => this.isLoading.set(false)))
        .subscribe({
          next: () => {
            this.toast.success('Product added successfully!');
            this.showForm.set(false);
            this.fetchProducts();
          },
          error: (err) => {
            const msg = err?.error?.message || 'Failed to add product.';
            this.toast.error(msg);
          },
        });
    }
  }

  onDelete(id: string) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    this.isLoading.set(true);

    this.http
      .delete<{ status: string }>(`${environment.apiURL}/products/${id}`)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => {
          this.toast.success('Product deleted successfully!');
          this.fetchProducts();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to delete product.';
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
