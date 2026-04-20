import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room, RoomRequest } from './room.model';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly url = '/api/rooms';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Room[]> {
    return this.http.get<Room[]>(this.url);
  }

  findById(id: number): Observable<Room> {
    return this.http.get<Room>(`${this.url}/${id}`);
  }

  create(request: RoomRequest): Observable<Room> {
    return this.http.post<Room>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
