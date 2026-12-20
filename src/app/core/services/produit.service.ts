import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductRequest } from '../models/produit.model';
import { handleApiError } from './api-error';

/** Appels REST vers product-service (http://localhost:8081/api/products). */
@Injectable({ providedIn: 'root' })
export class ProduitService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/products`;
  private readonly onError = handleApiError('product-service (port 8081)');

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl).pipe(catchError(this.onError));
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`).pipe(catchError(this.onError));
  }

  create(body: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, body).pipe(catchError(this.onError));
  }

  update(id: number, body: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, body).pipe(catchError(this.onError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(this.onError));
  }
}
