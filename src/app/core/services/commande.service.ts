import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateOrderRequest, Order } from '../models/commande.model';
import { handleApiError } from './api-error';

/** Appels REST vers order-service (http://localhost:8082/api/orders). */
@Injectable({ providedIn: 'root' })
export class CommandeService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/orders`;
  private readonly onError = handleApiError('order-service (port 8082)');

  getAll(): Observable<Order[]> {
    return this.http.get<Order[]>(this.baseUrl).pipe(catchError(this.onError));
  }

  getById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/${id}`).pipe(catchError(this.onError));
  }

  /** Crée la commande : order-service l'enregistre puis publie OrderCreatedEvent dans Kafka. */
  create(body: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.baseUrl, body).pipe(catchError(this.onError));
  }
}
