import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ACTIVITY_TYPES, Activity, Lead } from '../models/models';
import { AlertComponent } from '../shared/alert.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { fieldError, handleServerError, todayStr } from '../shared/form-utils';

@Component({
  selector: 'app-activities',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, AlertComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="m-0">Activities &amp; Follow-ups</h4>
      <button class="btn btn-primary" (click)="openForm()">+ Schedule Activity</button>
    </div>
    <app-alert [message]="message" type="success" (closed)="message = ''"></app-alert>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="card mb-3" *ngIf="showForm">
      <div class="card-header bg-white fw-semibold">{{ editingId ? 'Edit Activity #' + editingId : 'New Activity' }}</div>
      <form class="card-body row g-3" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="col-md-4"><label class="form-label">Lead *</label>
          <select class="form-select" formControlName="leadId" [class.is-invalid]="fe('leadId')">
            <option [ngValue]="null">-- select lead --</option>
            <option *ngFor="let l of leads" [ngValue]="l.leadId" [disabled]="l.status === 'LOST'">#{{ l.leadId }} - {{ l.company.companyName }} ({{ l.status }})</option>
          </select><div class="invalid-feedback">{{ fe('leadId') }}</div></div>
        <div class="col-md-2"><label class="form-label">Type *</label>
          <select class="form-select" formControlName="activityType"><option *ngFor="let t of types">{{ t }}</option></select></div>
        <div class="col-md-4"><label class="form-label">Subject *</label>
          <input class="form-control" formControlName="subject" [class.is-invalid]="fe('subject')"><div class="invalid-feedback">{{ fe('subject') }}</div></div>
        <div class="col-md-2"><label class="form-label">Due date *</label>
          <input type="date" class="form-control" formControlName="dueDate" [class.is-invalid]="fe('dueDate')"><div class="invalid-feedback">{{ fe('dueDate') }}</div></div>
        <div class="col-12"><label class="form-label">Notes</label><textarea class="form-control" rows="2" formControlName="notes"></textarea></div>
        <div class="col-12">
          <button class="btn btn-success me-2" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
          <button class="btn btn-outline-secondary" type="button" (click)="showForm = false">Cancel</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-body">
        <div class="btn-group">
          <button class="btn btn-outline-primary" [class.active]="filter === 'all'" (click)="setFilter('all')">All</button>
          <button class="btn btn-outline-primary" [class.active]="filter === 'pending'" (click)="setFilter('pending')">Pending / due</button>
          <button class="btn btn-outline-primary" [class.active]="filter === 'done'" (click)="setFilter('done')">Completed</button>
        </div>
      </div>
      <table class="table table-hover mb-0 align-middle">
        <thead><tr><th>ID</th><th>Lead</th><th>Type</th><th>Subject</th><th>Due</th><th>Status</th><th>Outcome</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let a of activities">
            <td>{{ a.activityId }}</td>
            <td><a [routerLink]="['/leads', a.lead.leadId]">#{{ a.lead.leadId }} {{ a.lead.company?.companyName }}</a></td>
            <td>{{ a.activityType }}</td><td>{{ a.subject }}</td><td>{{ a.dueDate }}</td>
            <td><span class="badge" [ngClass]="a.completedDate ? 'text-bg-success' : (a.dueDate < today ? 'text-bg-danger' : 'text-bg-primary')">
              {{ a.completedDate ? 'Completed' : (a.dueDate < today ? 'Overdue' : 'Pending') }}</span></td>
            <td>{{ a.outcome || '-' }}</td>
            <td class="text-end text-nowrap">
              <ng-container *ngIf="!a.completedDate">
                <input class="form-control form-control-sm d-inline-block w-auto me-1" style="width:150px!important" placeholder="Outcome"
                  [(ngModel)]="outcomes[a.activityId!]">
                <button class="btn btn-sm btn-outline-success me-1" (click)="complete(a)">Complete</button>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(a)">Edit</button>
              </ng-container>
              <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = a">Delete</button>
            </td>
          </tr>
          <tr *ngIf="activities.length === 0"><td colspan="8" class="text-center text-muted py-3">No activities found</td></tr>
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [show]="!!deleteTarget" title="Delete activity"
      [message]="'Delete activity \"' + deleteTarget?.subject + '\"?'" (confirmed)="remove()" (cancelled)="deleteTarget = null"></app-confirm-dialog>`
})
export class ActivitiesComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  activities: Activity[] = [];
  leads: Lead[] = [];
  types = ACTIVITY_TYPES;
  filter: 'all' | 'pending' | 'done' = 'all';
  outcomes: Record<number, string> = {};
  today = todayStr();
  deleteTarget: Activity | null = null;
  showForm = false;
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.group({
    leadId: this.fb.control<number | null>(null, Validators.required),
    activityType: ['CALL', Validators.required],
    subject: ['', [Validators.required, Validators.maxLength(120)]],
    dueDate: ['', Validators.required],
    notes: ['', Validators.maxLength(500)]
  });

  fe = (n: string) => fieldError(this.form, n);

  ngOnInit(): void {
    this.load();
    this.api.getAll<Lead>('leads').subscribe((r) => (this.leads = r));
  }

  setFilter(f: 'all' | 'pending' | 'done'): void { this.filter = f; this.load(); }

  load(): void {
    const completed = this.filter === 'all' ? null : this.filter === 'done';
    this.api.getAll<Activity>('activities', { completed }).subscribe({
      next: (r) => (this.activities = r),
      error: (e) => (this.error = handleServerError(e))
    });
  }

  openForm(): void {
    this.editingId = null;
    this.form.reset({ activityType: 'CALL' });
    this.showForm = true;
  }

  edit(a: Activity): void {
    this.editingId = a.activityId!;
    this.form.reset({ leadId: a.lead.leadId, activityType: a.activityType, subject: a.subject, dueDate: a.dueDate, notes: a.notes });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body = { activityType: v.activityType, subject: v.subject, dueDate: v.dueDate, notes: v.notes, lead: { leadId: v.leadId } };
    const call = this.editingId
      ? this.api.update<Activity>('activities', this.editingId, body)
      : this.api.create<Activity>('activities', body);
    call.subscribe({
      next: () => { this.message = `Activity ${this.editingId ? 'updated' : 'scheduled'} successfully.`; this.error = ''; this.showForm = false; this.load(); },
      error: (e) => (this.error = handleServerError(e, this.form))
    });
  }

  complete(a: Activity): void {
    this.api.completeActivity(a.activityId!, this.outcomes[a.activityId!] ?? '').subscribe({
      next: () => { this.message = 'Activity marked completed with outcome.'; this.error = ''; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }

  remove(): void {
    const a = this.deleteTarget!;
    this.deleteTarget = null;
    this.api.remove('activities', a.activityId!).subscribe({
      next: (r) => { this.message = r.message; this.error = ''; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }
}
