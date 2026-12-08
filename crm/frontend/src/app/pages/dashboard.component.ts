import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Activity, DashboardSummary } from '../models/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { AlertComponent } from '../shared/alert.component';
import { handleServerError, todayStr } from '../shared/form-utils';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, AlertComponent],
  template: `
    <h4 class="mb-3">CRM Dashboard</h4>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="row g-3 mb-3" *ngIf="s">
      <div class="col-6 col-lg-3" *ngFor="let c of cards">
        <div class="card stat-card h-100"><div class="card-body">
          <div class="text-muted small">{{ c.label }}</div>
          <div class="value">{{ c.value }}</div>
          <a [routerLink]="c.link" class="small">View all &rarr;</a>
        </div></div>
      </div>
    </div>

    <div class="row g-3" *ngIf="s">
      <div class="col-lg-4">
        <div class="card h-100"><div class="card-header bg-white fw-semibold">Leads by status</div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item d-flex justify-content-between align-items-center" *ngFor="let k of keys(s.leadsByStatus)">
              <app-status-badge [value]="k"></app-status-badge><span class="fw-semibold">{{ s.leadsByStatus[k] }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="card h-100"><div class="card-header bg-white fw-semibold">Opportunity pipeline value</div>
          <div class="card-body">
            <div class="row text-center mb-3">
              <div class="col"><div class="text-muted small">Open pipeline</div>
                <div class="fs-5 fw-bold">{{ s.openPipelineValue | currency:'INR':'symbol':'1.0-0' }}</div></div>
              <div class="col"><div class="text-muted small">Weighted</div>
                <div class="fs-5 fw-bold">{{ s.weightedPipelineValue | currency:'INR':'symbol':'1.0-0' }}</div></div>
              <div class="col"><div class="text-muted small">Won</div>
                <div class="fs-5 fw-bold text-success">{{ s.wonValue | currency:'INR':'symbol':'1.0-0' }}</div></div>
            </div>
            <div *ngFor="let k of keys(s.pipelineByStage)" class="mb-2">
              <div class="d-flex justify-content-between small">
                <span>{{ k }}</span><span>{{ s.pipelineByStage[k] | currency:'INR':'symbol':'1.0-0' }}</span>
              </div>
              <div class="progress" style="height:8px"><div class="progress-bar" [style.width.%]="pct(s.pipelineByStage[k])"></div></div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-3">
        <div class="card h-100"><div class="card-header bg-white fw-semibold">Follow-up activities</div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item d-flex justify-content-between">Upcoming <span class="badge text-bg-primary">{{ s.upcomingActivities }}</span></li>
            <li class="list-group-item d-flex justify-content-between">Delayed / overdue <span class="badge text-bg-danger">{{ s.overdueActivities }}</span></li>
            <li class="list-group-item d-flex justify-content-between">Completed <span class="badge text-bg-success">{{ s.completedActivities }}</span></li>
          </ul>
        </div>
      </div>

      <div class="col-12">
        <div class="card"><div class="card-header bg-white fw-semibold">Next due follow-ups</div>
          <table class="table table-hover mb-0 align-middle">
            <thead><tr><th>Due</th><th>Type</th><th>Subject</th><th>Lead</th><th></th></tr></thead>
            <tbody>
              <tr *ngFor="let a of due">
                <td>{{ a.dueDate }}</td><td>{{ a.activityType }}</td><td>{{ a.subject }}</td>
                <td><a [routerLink]="['/leads', a.lead.leadId]">#{{ a.lead.leadId }} {{ a.lead.company?.companyName }}</a></td>
                <td><span class="badge" [ngClass]="a.dueDate < today ? 'text-bg-danger' : 'text-bg-primary'">
                  {{ a.dueDate < today ? 'Overdue' : 'Upcoming' }}</span></td>
              </tr>
              <tr *ngIf="due.length === 0"><td colspan="5" class="text-center text-muted">No pending follow-ups</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>`
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  s: DashboardSummary | null = null;
  due: Activity[] = [];
  error = '';
  today = todayStr();
  cards: { label: string; value: number; link: string }[] = [];

  ngOnInit(): void {
    this.api.dashboard().subscribe({
      next: (d) => {
        this.s = d;
        this.cards = [
          { label: 'Companies', value: d.totalCompanies, link: '/companies' },
          { label: 'Contacts', value: d.totalContacts, link: '/contacts' },
          { label: 'Leads', value: d.totalLeads, link: '/leads' },
          { label: 'Opportunities', value: d.totalOpportunities, link: '/opportunities' }
        ];
      },
      error: (e) => (this.error = handleServerError(e))
    });
    this.api.getAll<Activity>('activities', { completed: false }).subscribe({
      next: (a) => (this.due = a.slice(0, 6)),
      error: (e) => (this.error = handleServerError(e))
    });
  }

  keys(o: Record<string, unknown>): string[] { return Object.keys(o); }

  pct(v: number): number {
    const max = Math.max(...Object.values(this.s!.pipelineByStage), 1);
    return Math.round((v / max) * 100);
  }
}
