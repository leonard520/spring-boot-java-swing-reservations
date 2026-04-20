import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReservationStatus, ReservationStatusRequest } from './reservation-status.model';

@Injectable({ providedIn: 'root' })
export class ReservationStatusService {
  private readonly url = '/api/reservation-statuses';

  constructor(private http: HttpClient) {}

  findAll(): Observable<ReservationStatus[]> {
    return this.http.get<ReservationStatus[]>(this.url);
  }

  findById(id: number): Observable<ReservationStatus> {
    return this.http.get<ReservationStatus>(`${this.url}/${id}`);
  }

  create(request: ReservationStatusRequest): Observable<ReservationStatus> {
    return this.http.post<ReservationStatus>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
