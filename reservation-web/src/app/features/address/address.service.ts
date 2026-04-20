import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Address, AddressRequest } from './address.model';

@Injectable({ providedIn: 'root' })
export class AddressService {
  private readonly url = '/api/addresses';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Address[]> {
    return this.http.get<Address[]>(this.url);
  }

  findById(id: number): Observable<Address> {
    return this.http.get<Address>(`${this.url}/${id}`);
  }

  create(request: AddressRequest): Observable<Address> {
    return this.http.post<Address>(this.url, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
