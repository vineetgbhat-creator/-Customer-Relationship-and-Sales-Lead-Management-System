import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, finalize } from 'rxjs';
import { Activity, DashboardSummary, Lead, LeadStatus } from '../models/models';

/**
 * Centralised HttpClient access: typed GET / POST / PUT / PATCH / DELETE helpers,
 * a global loading counter (shown as a progress bar) and one place for the base URL.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = 'http://localhost:8080/api';
  loading = signal(0);

  constructor(private http: HttpClient) {}

  private track<T>(obs: Observable<T>): Observable<T> {
    this.loading.update((n) => n + 1);
    return obs.pipe(finalize(() => this.loading.update((n) => n - 1)));
  }

  getAll<T>(resource: string, params: Record<string, string | number | boolean | null | undefined> = {}): Observable<T[]> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '') p = p.set(k, String(v));
    });
    return this.track(this.http.get<T[]>(`${this.base}/${resource}`, { params: p }));
  }

  getOne<T>(resource: string, id: number): Observable<T> {
    return this.track(this.http.get<T>(`${this.base}/${resource}/${id}`));
  }

  create<T>(resource: string, body: unknown): Observable<T> {
    return this.track(this.http.post<T>(`${this.base}/${resource}`, body));
  }

  update<T>(resource: string, id: number, body: unknown): Observable<T> {
    return this.track(this.http.put<T>(`${this.base}/${resource}/${id}`, body));
  }

  remove(resource: string, id: number): Observable<{ message: string }> {
    return this.track(this.http.delete<{ message: string }>(`${this.base}/${resource}/${id}`));
  }

  // ---- project specific calls ----
  dashboard(): Observable<DashboardSummary> {
    return this.track(this.http.get<DashboardSummary>(`${this.base}/dashboard`));
  }

  changeLeadStatus(id: number, status: LeadStatus): Observable<Lead> {
    return this.track(this.http.patch<Lead>(`${this.base}/leads/${id}/status`, { status }));
  }

  completeActivity(id: number, outcome: string): Observable<Activity> {
    return this.track(this.http.put<Activity>(`${this.base}/activities/${id}/complete`, { outcome }));
  }
}
