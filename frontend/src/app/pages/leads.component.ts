import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Company, Contact, LEAD_RATINGS, LEAD_STATUSES, Lead } from '../models/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { AlertComponent } from '../shared/alert.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { fieldError, handleServerError } from '../shared/form-utils';

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, StatusBadgeComponent, AlertComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="m-0">Leads</h4>
      <button class="btn btn-primary" (click)="openForm()">+ Register Lead</button>
    </div>
    <app-alert [message]="message" type="success" (closed)="message = ''"></app-alert>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="card mb-3" *ngIf="showForm">
      <div class="card-header bg-white fw-semibold">{{ editingId ? 'Edit Lead #' + editingId : 'Register / Assign Lead' }}</div>
      <form class="card-body row g-3" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="col-md-4"><label class="form-label">Company *</label>
          <select class="form-select" formControlName="companyId" (change)="onCompanyChange()" [class.is-invalid]="fe('companyId')">
            <option [ngValue]="null">-- select company --</option>
            <option *ngFor="let c of companies" [ngValue]="c.companyId" [disabled]="c.status === 'INACTIVE'">{{ c.companyName }}</option>
          </select><div class="invalid-feedback">{{ fe('companyId') }}</div></div>
        <div class="col-md-4"><label class="form-label">Contact (optional)</label>
          <select class="form-select" formControlName="contactId">
            <option [ngValue]="null">-- none --</option>
            <option *ngFor="let k of contacts" [ngValue]="k.contactId">{{ k.firstName }} {{ k.lastName }}</option>
          </select></div>
        <div class="col-md-4"><label class="form-label">Lead source *</label>
          <input class="form-control" formControlName="leadSource" placeholder="Website, Referral, Trade Show..." [class.is-invalid]="fe('leadSource')">
          <div class="invalid-feedback">{{ fe('leadSource') }}</div></div>
        <div class="col-md-4"><label class="form-label">Assigned to (sales rep) *</label>
          <input class="form-control" formControlName="assignedTo" [class.is-invalid]="fe('assignedTo')">
          <div class="invalid-feedback">{{ fe('assignedTo') }}</div></div>
        <div class="col-md-4"><label class="form-label">Status *</label>
          <select class="form-select" formControlName="status"><option *ngFor="let s of statuses">{{ s }}</option></select></div>
        <div class="col-md-4"><label class="form-label">Rating *</label>
          <select class="form-select" formControlName="rating"><option *ngFor="let r of ratings">{{ r }}</option></select></div>
        <div class="col-12"><label class="form-label">Notes</label>
          <textarea class="form-control" rows="2" formControlName="notes" [class.is-invalid]="fe('notes')"></textarea>
          <div class="invalid-feedback">{{ fe('notes') }}</div></div>
        <div class="col-12">
          <button class="btn btn-success me-2" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
          <button class="btn btn-outline-secondary" type="button" (click)="showForm = false">Cancel</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-body row g-2">
        <div class="col-md-3"><select class="form-select" [(ngModel)]="statusFilter" (change)="load()">
          <option value="">All statuses</option><option *ngFor="let s of statuses" [value]="s">{{ s }}</option></select></div>
        <div class="col-md-5"><form class="input-group" (ngSubmit)="load()">
          <input class="form-control" name="rep" [(ngModel)]="repFilter" placeholder="Filter by sales rep">
          <button class="btn btn-outline-primary" type="submit">Search</button>
          <button class="btn btn-outline-secondary" type="button" (click)="statusFilter = ''; repFilter = ''; load()">Clear</button></form></div>
      </div>
      <table class="table table-hover mb-0 align-middle">
        <thead><tr><th>ID</th><th>Company</th><th>Contact</th><th>Source</th><th>Assigned to</th><th>Created</th><th>Status</th><th>Rating</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let l of leads">
            <td>{{ l.leadId }}</td><td class="fw-semibold">{{ l.company.companyName }}</td>
            <td>{{ l.contact ? l.contact.firstName + ' ' + l.contact.lastName : '-' }}</td>
            <td>{{ l.leadSource }}</td><td>{{ l.assignedTo }}</td><td>{{ l.createdDate }}</td>
            <td><app-status-badge [value]="l.status"></app-status-badge></td>
            <td><app-status-badge [value]="l.rating"></app-status-badge></td>
            <td class="text-end text-nowrap">
              <a class="btn btn-sm btn-outline-info me-1" [routerLink]="['/leads', l.leadId]">Details</a>
              <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(l)">Edit</button>
              <button class="btn btn-sm btn-outline-secondary me-1" *ngIf="l.status !== 'LOST'" (click)="markLost(l)">Mark Lost</button>
              <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = l">Delete</button>
            </td>
          </tr>
          <tr *ngIf="leads.length === 0"><td colspan="9" class="text-center text-muted py-3">No leads found</td></tr>
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [show]="!!deleteTarget" title="Delete lead"
      [message]="'Delete lead #' + deleteTarget?.leadId + '? Leads with activities or opportunities cannot be deleted - mark them Lost instead.'"
      (confirmed)="remove()" (cancelled)="deleteTarget = null"></app-confirm-dialog>`
})
export class LeadsComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  leads: Lead[] = [];
  companies: Company[] = [];
  contacts: Contact[] = [];
  statuses = LEAD_STATUSES;
  ratings = LEAD_RATINGS;
  statusFilter = '';
  repFilter = '';
  deleteTarget: Lead | null = null;
  showForm = false;
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.group({
    companyId: this.fb.control<number | null>(null, Validators.required),
    contactId: this.fb.control<number | null>(null),
    leadSource: ['', [Validators.required, Validators.maxLength(50)]],
    assignedTo: ['', [Validators.required, Validators.maxLength(60)]],
    status: ['NEW', Validators.required],
    rating: ['WARM', Validators.required],
    notes: ['', Validators.maxLength(500)]
  });

  fe = (name: string, msg?: string) => fieldError(this.form, name, msg);

  ngOnInit(): void {
    this.load();
    this.api.getAll<Company>('companies').subscribe((r) => (this.companies = r));
  }

  load(): void {
    this.api.getAll<Lead>('leads', { status: this.statusFilter, assignedTo: this.repFilter }).subscribe({
      next: (r) => (this.leads = r),
      error: (e) => (this.error = handleServerError(e))
    });
  }

  onCompanyChange(): void {
    this.form.patchValue({ contactId: null });
    this.loadContacts(this.form.value.companyId ?? null);
  }

  private loadContacts(companyId: number | null): void {
    if (!companyId) { this.contacts = []; return; }
    this.api.getAll<Contact>('contacts', { companyId }).subscribe((r) => (this.contacts = r));
  }

  openForm(): void {
    this.editingId = null;
    this.contacts = [];
    this.form.reset({ status: 'NEW', rating: 'WARM' });
    this.showForm = true;
  }

  edit(l: Lead): void {
    this.editingId = l.leadId!;
    this.loadContacts(l.company.companyId!);
    this.form.reset({
      companyId: l.company.companyId, contactId: l.contact?.contactId ?? null, leadSource: l.leadSource,
      assignedTo: l.assignedTo, status: l.status, rating: l.rating, notes: l.notes
    });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body = {
      leadSource: v.leadSource, assignedTo: v.assignedTo, status: v.status, rating: v.rating, notes: v.notes,
      company: { companyId: v.companyId }, contact: v.contactId ? { contactId: v.contactId } : null
    };
    const call = this.editingId
      ? this.api.update<Lead>('leads', this.editingId, body)
      : this.api.create<Lead>('leads', body);
    call.subscribe({
      next: (l) => {
        this.message = `Lead #${l.leadId} ${this.editingId ? 'updated' : 'registered'} successfully and assigned to ${l.assignedTo}.`;
        this.error = '';
        this.showForm = false;
        this.load();
      },
      error: (e) => (this.error = handleServerError(e, this.form))
    });
  }

  markLost(l: Lead): void {
    this.api.changeLeadStatus(l.leadId!, 'LOST').subscribe({
      next: () => { this.message = `Lead #${l.leadId} marked as LOST.`; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }

  remove(): void {
    const l = this.deleteTarget!;
    this.deleteTarget = null;
    this.api.remove('leads', l.leadId!).subscribe({
      next: (r) => { this.message = r.message; this.error = ''; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }
}
