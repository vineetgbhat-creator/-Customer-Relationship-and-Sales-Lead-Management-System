import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ACTIVITY_TYPES, Activity, LEAD_STATUSES, Lead, LeadStatus, Opportunity, STAGES } from '../models/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { AlertComponent } from '../shared/alert.component';
import { fieldError, handleServerError, todayStr } from '../shared/form-utils';

@Component({
  selector: 'app-lead-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, StatusBadgeComponent, AlertComponent],
  template: `
    <a routerLink="/leads" class="small">&larr; Back to leads</a>
    <app-alert [message]="message" type="success" (closed)="message = ''"></app-alert>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="row g-3 mt-1" *ngIf="lead">
      <div class="col-lg-4">
        <div class="card"><div class="card-body">
          <h5>Lead #{{ lead.leadId }} <app-status-badge [value]="lead.status"></app-status-badge></h5>
          <p class="mb-1"><b>Company:</b> {{ lead.company.companyName }}</p>
          <p class="mb-1"><b>Contact:</b> {{ lead.contact ? lead.contact.firstName + ' ' + lead.contact.lastName : '-' }}</p>
          <p class="mb-1"><b>Source:</b> {{ lead.leadSource }}</p>
          <p class="mb-1"><b>Assigned to:</b> {{ lead.assignedTo }}</p>
          <p class="mb-1"><b>Created:</b> {{ lead.createdDate }}</p>
          <p class="mb-1"><b>Rating:</b> <app-status-badge [value]="lead.rating"></app-status-badge></p>
          <p class="mb-3"><b>Notes:</b> {{ lead.notes || '-' }}</p>
          <label class="form-label fw-semibold">Update lead stage</label>
          <div class="input-group">
            <select class="form-select" [(ngModel)]="newStatus"><option *ngFor="let s of statuses" [value]="s">{{ s }}</option></select>
            <button class="btn btn-primary" (click)="updateStatus()">Update</button>
          </div>
        </div></div>

        <div class="card mt-3"><div class="card-header bg-white fw-semibold">Opportunities ({{ opps.length }})</div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item" *ngFor="let o of opps">
              <div class="d-flex justify-content-between"><b>{{ o.opportunityName }}</b><app-status-badge [value]="o.stage"></app-status-badge></div>
              <div class="small text-muted">{{ o.estimatedValue | currency:'INR':'symbol':'1.0-0' }} &middot; {{ o.probability }}% &middot; closes {{ o.expectedCloseDate }}</div>
            </li>
            <li class="list-group-item text-muted" *ngIf="opps.length === 0">No opportunities yet</li>
          </ul>
          <div class="card-body border-top" *ngIf="lead.status === 'QUALIFIED' || lead.status === 'CONVERTED'">
            <form [formGroup]="oppForm" (ngSubmit)="convert()" class="row g-2" novalidate>
              <div class="col-12"><input class="form-control form-control-sm" formControlName="opportunityName" placeholder="Opportunity name"
                [class.is-invalid]="oe('opportunityName')"><div class="invalid-feedback">{{ oe('opportunityName') }}</div></div>
              <div class="col-6"><input type="number" class="form-control form-control-sm" formControlName="estimatedValue" placeholder="Value"
                [class.is-invalid]="oe('estimatedValue')"><div class="invalid-feedback">{{ oe('estimatedValue') }}</div></div>
              <div class="col-6"><input type="date" class="form-control form-control-sm" formControlName="expectedCloseDate"
                [class.is-invalid]="oe('expectedCloseDate')"><div class="invalid-feedback">{{ oe('expectedCloseDate') }}</div></div>
              <div class="col-6"><select class="form-select form-select-sm" formControlName="stage"><option *ngFor="let s of stages">{{ s }}</option></select></div>
              <div class="col-6"><input type="number" class="form-control form-control-sm" formControlName="probability" placeholder="Probability %"
                [class.is-invalid]="oe('probability')"><div class="invalid-feedback">{{ oe('probability') }}</div></div>
              <div class="col-12"><button class="btn btn-sm btn-success w-100">Convert to opportunity</button></div>
            </form>
          </div>
          <div class="card-footer small text-muted" *ngIf="lead.status !== 'QUALIFIED' && lead.status !== 'CONVERTED'">
            Qualify this lead to convert it into an opportunity.</div>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card"><div class="card-header bg-white fw-semibold">Schedule follow-up activity</div>
          <form class="card-body row g-2" [formGroup]="actForm" (ngSubmit)="addActivity()" novalidate>
            <div class="col-md-3"><select class="form-select" formControlName="activityType"><option *ngFor="let t of types">{{ t }}</option></select></div>
            <div class="col-md-4"><input class="form-control" formControlName="subject" placeholder="Subject" [class.is-invalid]="ae('subject')">
              <div class="invalid-feedback">{{ ae('subject') }}</div></div>
            <div class="col-md-3"><input type="date" class="form-control" formControlName="dueDate" [class.is-invalid]="ae('dueDate')">
              <div class="invalid-feedback">{{ ae('dueDate') }}</div></div>
            <div class="col-md-2"><button class="btn btn-primary w-100">Add</button></div>
          </form>
        </div>

        <div class="card mt-3"><div class="card-header bg-white fw-semibold">Activity timeline</div>
          <div class="card-body">
            <div class="timeline">
              <div class="item" *ngFor="let a of activities" [class.done]="a.completedDate" [class.overdue]="!a.completedDate && a.dueDate < today">
                <div class="d-flex justify-content-between">
                  <div><b>{{ a.activityType }}</b> &ndash; {{ a.subject }}
                    <span class="badge ms-1" [ngClass]="a.completedDate ? 'text-bg-success' : (a.dueDate < today ? 'text-bg-danger' : 'text-bg-primary')">
                      {{ a.completedDate ? 'Completed' : (a.dueDate < today ? 'Overdue' : 'Pending') }}</span></div>
                  <div class="text-muted small">Due {{ a.dueDate }}</div>
                </div>
                <div class="small" *ngIf="a.completedDate">Completed {{ a.completedDate }} &middot; Outcome: {{ a.outcome }}</div>
                <div class="input-group input-group-sm mt-1" *ngIf="!a.completedDate">
                  <input class="form-control" placeholder="Outcome" [(ngModel)]="outcomes[a.activityId!]">
                  <button class="btn btn-outline-success" (click)="complete(a)">Mark completed</button>
                </div>
              </div>
              <div class="text-muted" *ngIf="activities.length === 0">No activities recorded for this lead.</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
})
export class LeadDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  lead: Lead | null = null;
  activities: Activity[] = [];
  opps: Opportunity[] = [];
  outcomes: Record<number, string> = {};
  statuses = LEAD_STATUSES;
  types = ACTIVITY_TYPES;
  stages = STAGES;
  newStatus: LeadStatus = 'NEW';
  today = todayStr();
  message = '';
  error = '';

  actForm = this.fb.nonNullable.group({
    activityType: ['CALL', Validators.required],
    subject: ['', [Validators.required, Validators.maxLength(120)]],
    dueDate: ['', Validators.required]
  });

  oppForm = this.fb.nonNullable.group({
    opportunityName: ['', [Validators.required, Validators.maxLength(120)]],
    estimatedValue: [0, [Validators.required, Validators.min(0.01)]],
    expectedCloseDate: ['', Validators.required],
    stage: ['PROSPECTING', Validators.required],
    probability: [20, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  ae = (n: string) => fieldError(this.actForm, n);
  oe = (n: string) => fieldError(this.oppForm, n, 'Invalid value');

  get id(): number { return Number(this.route.snapshot.paramMap.get('id')); }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.api.getOne<Lead>('leads', this.id).subscribe({
      next: (l) => { this.lead = l; this.newStatus = l.status; },
      error: (e) => (this.error = handleServerError(e))
    });
    this.api.getAll<Activity>('activities', { leadId: this.id }).subscribe((a) => (this.activities = a));
    this.api.getAll<Opportunity>('opportunities').subscribe((o) => (this.opps = o.filter((x) => x.lead.leadId === this.id)));
  }

  updateStatus(): void {
    this.api.changeLeadStatus(this.id, this.newStatus).subscribe({
      next: (l) => { this.message = `Lead stage updated to ${l.status}.`; this.error = ''; this.reload(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }

  addActivity(): void {
    this.actForm.markAllAsTouched();
    if (this.actForm.invalid) return;
    const body = { ...this.actForm.getRawValue(), lead: { leadId: this.id } };
    this.api.create<Activity>('activities', body).subscribe({
      next: () => { this.message = 'Follow-up activity scheduled.'; this.error = ''; this.actForm.reset({ activityType: 'CALL' }); this.reload(); },
      error: (e) => (this.error = handleServerError(e, this.actForm))
    });
  }

  complete(a: Activity): void {
    this.api.completeActivity(a.activityId!, this.outcomes[a.activityId!] ?? '').subscribe({
      next: () => { this.message = 'Activity marked completed.'; this.error = ''; this.reload(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }

  convert(): void {
    this.oppForm.markAllAsTouched();
    if (this.oppForm.invalid) return;
    const body = { ...this.oppForm.getRawValue(), lead: { leadId: this.id } };
    this.api.create<Opportunity>('opportunities', body).subscribe({
      next: (o) => { this.message = `Opportunity "${o.opportunityName}" created.`; this.error = ''; this.oppForm.reset({ stage: 'PROSPECTING', probability: 20, estimatedValue: 0 }); this.reload(); },
      error: (e) => (this.error = handleServerError(e, this.oppForm))
    });
  }
}
