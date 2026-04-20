import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rate, RateRequest } from './rate.model';

@Injectable({ providedIn: 'root' })
export class RateService {
  private readonly url = '/api/rates';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Rate[]> {
    return this.http.get<Rate[]>(this.url);
  }

  findById(id: number): Observable<Rate> {
    return this.http.get<Rate>(`${this.url}/${id}`);
  }

  create(request: RateRequest): Observable<Rate> {
    return this.http.post<Rate>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
