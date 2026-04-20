import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RoomStatus, RoomStatusRequest } from './room-status.model';

@Injectable({ providedIn: 'root' })
export class RoomStatusService {
  private readonly url = '/api/room-statuses';

  constructor(private http: HttpClient) {}

  findAll(): Observable<RoomStatus[]> {
    return this.http.get<RoomStatus[]>(this.url);
  }

  findById(id: number): Observable<RoomStatus> {
    return this.http.get<RoomStatus>(`${this.url}/${id}`);
  }

  create(request: RoomStatusRequest): Observable<RoomStatus> {
    return this.http.post<RoomStatus>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
