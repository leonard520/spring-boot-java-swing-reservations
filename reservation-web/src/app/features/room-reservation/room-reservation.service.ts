import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RoomReservation, RoomReservationRequest, RoomReservationDeleteRequest } from './room-reservation.model';

@Injectable({ providedIn: 'root' })
export class RoomReservationService {
  private readonly url = '/api/room-reservations';

  constructor(private http: HttpClient) {}

  findAll(): Observable<RoomReservation[]> {
    return this.http.get<RoomReservation[]>(this.url);
  }

  create(request: RoomReservationRequest): Observable<RoomReservation> {
    return this.http.post<RoomReservation>(this.url, request);
  }

  delete(request: RoomReservationDeleteRequest): Observable<void> {
    return this.http.delete<void>(this.url, { body: request });
  }
}
