import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RoomType, RoomTypeRequest } from './room-type.model';

@Injectable({ providedIn: 'root' })
export class RoomTypeService {
  private readonly url = '/api/room-types';

  constructor(private http: HttpClient) {}

  findAll(): Observable<RoomType[]> {
    return this.http.get<RoomType[]>(this.url);
  }

  findById(id: number): Observable<RoomType> {
    return this.http.get<RoomType>(`${this.url}/${id}`);
  }

  create(request: RoomTypeRequest): Observable<RoomType> {
    return this.http.post<RoomType>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
