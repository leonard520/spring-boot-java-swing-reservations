import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment, PaymentRequest } from './payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly url = '/api/payments';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Payment[]> {
    return this.http.get<Payment[]>(this.url);
  }

  findById(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.url}/${id}`);
  }

  create(request: PaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
