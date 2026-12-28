import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface OwnBlock {
  user_id: number;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class BlockService {
  private readonly url = `${environment.apiUrl}/blocks`;

  constructor(private http: HttpClient) {}

  listOwn(): Observable<OwnBlock[]> {
    return this.http.get<OwnBlock[]>(this.url);
  }

  block(userId: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${userId}`, null);
  }

  unblock(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${userId}`);
  }
}