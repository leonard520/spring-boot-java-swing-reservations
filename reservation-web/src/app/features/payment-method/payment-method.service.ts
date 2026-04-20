import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaymentMethod, PaymentMethodRequest } from './payment-method.model';

@Injectable({ providedIn: 'root' })
export class PaymentMethodService {
  private readonly url = '/api/payment-methods';

  constructor(private http: HttpClient) {}

  findAll(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(this.url);
  }

  findById(id: number): Observable<PaymentMethod> {
    return this.http.get<PaymentMethod>(`${this.url}/${id}`);
  }

  create(request: PaymentMethodRequest): Observable<PaymentMethod> {
    return this.http.post<PaymentMethod>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
