import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Company, Contact } from '../models/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { AlertComponent } from '../shared/alert.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { fieldError, handleServerError } from '../shared/form-utils';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusBadgeComponent, AlertComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="m-0">Companies</h4>
      <button class="btn btn-primary" (click)="openForm()">+ Add Company</button>
    </div>
    <app-alert [message]="message" type="success" (closed)="message = ''"></app-alert>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="card mb-3" *ngIf="showForm">
      <div class="card-header bg-white fw-semibold">{{ editingId ? 'Edit Company #' + editingId : 'New Company' }}</div>
      <form class="card-body row g-3" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="col-md-4"><label class="form-label">Company name *</label>
          <input class="form-control" formControlName="companyName" [class.is-invalid]="fe('companyName')">
          <div class="invalid-feedback">{{ fe('companyName') }}</div></div>
        <div class="col-md-4"><label class="form-label">Industry</label>
          <input class="form-control" formControlName="industry" [class.is-invalid]="fe('industry')">
          <div class="invalid-feedback">{{ fe('industry') }}</div></div>
        <div class="col-md-4"><label class="form-label">Website</label>
          <input class="form-control" formControlName="website" placeholder="www.example.com" [class.is-invalid]="fe('website', 'Enter a valid website')">
          <div class="invalid-feedback">{{ fe('website', 'Enter a valid website') }}</div></div>
        <div class="col-md-4"><label class="form-label">City</label>
          <input class="form-control" formControlName="city" [class.is-invalid]="fe('city')">
          <div class="invalid-feedback">{{ fe('city') }}</div></div>
        <div class="col-md-4"><label class="form-label">Phone (10 digits)</label>
          <input class="form-control" formControlName="phone" maxlength="10" [class.is-invalid]="fe('phone', 'Phone must be exactly 10 digits')">
          <div class="invalid-feedback">{{ fe('phone', 'Phone must be exactly 10 digits') }}</div></div>
        <div class="col-md-4"><label class="form-label">Status *</label>
          <select class="form-select" formControlName="status"><option>ACTIVE</option><option>INACTIVE</option></select></div>
        <div class="col-12">
          <button class="btn btn-success me-2" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
          <button class="btn btn-outline-secondary" type="button" (click)="showForm = false">Cancel</button>
        </div>
      </form>
    </div>

    <div class="row g-3">
      <div [ngClass]="selected ? 'col-lg-8' : 'col-12'">
        <div class="card">
          <div class="card-body">
            <form class="input-group" (ngSubmit)="load()">
              <input class="form-control" name="q" [(ngModel)]="q" placeholder="Search by name, city or industry">
              <button class="btn btn-outline-primary" type="submit">Search</button>
              <button class="btn btn-outline-secondary" type="button" (click)="q = ''; load()">Clear</button>
            </form>
          </div>
          <table class="table table-hover mb-0 align-middle">
            <thead><tr><th>ID</th><th>Company</th><th>Industry</th><th>City</th><th>Phone</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
            <tbody>
              <tr *ngFor="let c of companies">
                <td>{{ c.companyId }}</td><td class="fw-semibold">{{ c.companyName }}</td><td>{{ c.industry }}</td>
                <td>{{ c.city }}</td><td>{{ c.phone }}</td><td><app-status-badge [value]="c.status"></app-status-badge></td>
                <td class="text-end text-nowrap">
                  <button class="btn btn-sm btn-outline-info me-1" (click)="details(c)">Details</button>
                  <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(c)">Edit</button>
                  <button class="btn btn-sm btn-outline-warning me-1" *ngIf="c.status === 'ACTIVE'" (click)="deactivate(c)">Deactivate</button>
                  <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = c">Delete</button>
                </td>
              </tr>
              <tr *ngIf="companies.length === 0"><td colspan="7" class="text-center text-muted py-3">No companies found</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="col-lg-4" *ngIf="selected">
        <div class="card">
          <div class="card-header bg-white d-flex justify-content-between">
            <span class="fw-semibold">Company details</span><button class="btn-close" (click)="selected = null"></button>
          </div>
          <div class="card-body">
            <h5>{{ selected.companyName }} <app-status-badge [value]="selected.status"></app-status-badge></h5>
            <p class="mb-1"><b>Industry:</b> {{ selected.industry || '-' }}</p>
            <p class="mb-1"><b>Website:</b> {{ selected.website || '-' }}</p>
            <p class="mb-1"><b>City:</b> {{ selected.city || '-' }}</p>
            <p><b>Phone:</b> {{ selected.phone || '-' }}</p>
            <h6>Contacts ({{ selectedContacts.length }})</h6>
            <ul class="list-unstyled mb-0">
              <li *ngFor="let k of selectedContacts">{{ k.firstName }} {{ k.lastName }} <span class="text-muted">- {{ k.designation }}</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog [show]="!!deleteTarget" title="Delete company"
      [message]="'Delete ' + deleteTarget?.companyName + '? Companies with contacts or leads cannot be deleted.'"
      (confirmed)="remove()" (cancelled)="deleteTarget = null"></app-confirm-dialog>`
})
export class CompaniesComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  companies: Company[] = [];
  selected: Company | null = null;
  selectedContacts: Contact[] = [];
  deleteTarget: Company | null = null;
  q = '';
  showForm = false;
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.nonNullable.group({
    companyName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    industry: ['', Validators.maxLength(60)],
    website: ['', Validators.pattern(/^$|^(https?:\/\/)?[\w.-]+\.[A-Za-z]{2,}(\/.*)?$/)],
    city: ['', Validators.maxLength(60)],
    phone: ['', Validators.pattern(/^$|^[0-9]{10}$/)],
    status: ['ACTIVE', Validators.required]
  });

  fe = (name: string, msg?: string) => fieldError(this.form, name, msg);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getAll<Company>('companies', { q: this.q }).subscribe({
      next: (r) => (this.companies = r),
      error: (e) => (this.error = handleServerError(e))
    });
  }

  openForm(): void {
    this.editingId = null;
    this.form.reset({ status: 'ACTIVE' });
    this.showForm = true;
  }

  edit(c: Company): void {
    this.editingId = c.companyId!;
    this.form.reset({ ...c } as any);
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  details(c: Company): void {
    this.selected = c;
    this.api.getAll<Contact>('contacts', { companyId: c.companyId }).subscribe((r) => (this.selectedContacts = r));
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const body = this.form.getRawValue();
    const call = this.editingId
      ? this.api.update<Company>('companies', this.editingId, body)
      : this.api.create<Company>('companies', body);
    call.subscribe({
      next: (c) => {
        this.message = `Company "${c.companyName}" ${this.editingId ? 'updated' : 'saved'} successfully (ID ${c.companyId}).`;
        this.error = '';
        this.showForm = false;
        this.load();
      },
      error: (e) => (this.error = handleServerError(e, this.form))
    });
  }

  deactivate(c: Company): void {
    this.api.update<Company>('companies', c.companyId!, { ...c, status: 'INACTIVE' }).subscribe({
      next: () => { this.message = `Company "${c.companyName}" deactivated.`; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }

  remove(): void {
    const c = this.deleteTarget!;
    this.deleteTarget = null;
    this.api.remove('companies', c.companyId!).subscribe({
      next: (r) => { this.message = r.message; this.error = ''; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }
}
