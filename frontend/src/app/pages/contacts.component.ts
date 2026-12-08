import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Company, Contact } from '../models/models';
import { AlertComponent } from '../shared/alert.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { fieldError, handleServerError } from '../shared/form-utils';

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, AlertComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="m-0">Contact Directory</h4>
      <button class="btn btn-primary" (click)="openForm()">+ Add Contact</button>
    </div>
    <app-alert [message]="message" type="success" (closed)="message = ''"></app-alert>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="card mb-3" *ngIf="showForm">
      <div class="card-header bg-white fw-semibold">{{ editingId ? 'Edit Contact #' + editingId : 'New Contact' }}</div>
      <form class="card-body row g-3" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="col-md-4"><label class="form-label">Company *</label>
          <select class="form-select" formControlName="companyId" [class.is-invalid]="fe('companyId')">
            <option [ngValue]="null">-- select company --</option>
            <option *ngFor="let c of companies" [ngValue]="c.companyId" [disabled]="c.status === 'INACTIVE'">
              {{ c.companyName }} {{ c.status === 'INACTIVE' ? '(inactive)' : '' }}</option>
          </select><div class="invalid-feedback">{{ fe('companyId') }}</div></div>
        <div class="col-md-4"><label class="form-label">First name *</label>
          <input class="form-control" formControlName="firstName" [class.is-invalid]="fe('firstName')">
          <div class="invalid-feedback">{{ fe('firstName') }}</div></div>
        <div class="col-md-4"><label class="form-label">Last name *</label>
          <input class="form-control" formControlName="lastName" [class.is-invalid]="fe('lastName')">
          <div class="invalid-feedback">{{ fe('lastName') }}</div></div>
        <div class="col-md-4"><label class="form-label">Designation</label>
          <input class="form-control" formControlName="designation"></div>
        <div class="col-md-4"><label class="form-label">Email *</label>
          <input class="form-control" formControlName="email" [class.is-invalid]="fe('email')">
          <div class="invalid-feedback">{{ fe('email') }}</div></div>
        <div class="col-md-4"><label class="form-label">Phone (10 digits)</label>
          <input class="form-control" formControlName="phone" maxlength="10" [class.is-invalid]="fe('phone', 'Phone must be exactly 10 digits')">
          <div class="invalid-feedback">{{ fe('phone', 'Phone must be exactly 10 digits') }}</div></div>
        <div class="col-12">
          <button class="btn btn-success me-2" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
          <button class="btn btn-outline-secondary" type="button" (click)="showForm = false">Cancel</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-body">
        <form class="input-group" (ngSubmit)="load()">
          <input class="form-control" name="q" [(ngModel)]="q" placeholder="Search by name, email or company">
          <button class="btn btn-outline-primary" type="submit">Search</button>
          <button class="btn btn-outline-secondary" type="button" (click)="q = ''; load()">Clear</button>
        </form>
      </div>
      <table class="table table-hover mb-0 align-middle">
        <thead><tr><th>ID</th><th>Name</th><th>Designation</th><th>Company</th><th>Email</th><th>Phone</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let k of contacts">
            <td>{{ k.contactId }}</td><td class="fw-semibold">{{ k.firstName }} {{ k.lastName }}</td><td>{{ k.designation }}</td>
            <td>{{ k.company.companyName }}</td><td>{{ k.email }}</td><td>{{ k.phone }}</td>
            <td class="text-end text-nowrap">
              <button class="btn btn-sm btn-outline-info me-1" (click)="selected = k">Details</button>
              <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(k)">Edit</button>
              <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = k">Delete</button>
            </td>
          </tr>
          <tr *ngIf="contacts.length === 0"><td colspan="7" class="text-center text-muted py-3">No contacts found</td></tr>
        </tbody>
      </table>
    </div>

    <div class="card mt-3" *ngIf="selected">
      <div class="card-header bg-white d-flex justify-content-between">
        <span class="fw-semibold">Contact details</span><button class="btn-close" (click)="selected = null"></button></div>
      <div class="card-body">
        <h5>{{ selected.firstName }} {{ selected.lastName }}</h5>
        <p class="mb-1"><b>Company:</b> {{ selected.company.companyName }}</p>
        <p class="mb-1"><b>Designation:</b> {{ selected.designation || '-' }}</p>
        <p class="mb-1"><b>Email:</b> {{ selected.email }}</p>
        <p class="mb-0"><b>Phone:</b> {{ selected.phone || '-' }}</p>
      </div>
    </div>

    <app-confirm-dialog [show]="!!deleteTarget" title="Delete contact"
      [message]="'Delete ' + deleteTarget?.firstName + ' ' + deleteTarget?.lastName + '? Contacts linked to leads cannot be deleted.'"
      (confirmed)="remove()" (cancelled)="deleteTarget = null"></app-confirm-dialog>`
})
export class ContactsComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  contacts: Contact[] = [];
  companies: Company[] = [];
  selected: Contact | null = null;
  deleteTarget: Contact | null = null;
  q = '';
  showForm = false;
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.group({
    companyId: this.fb.control<number | null>(null, Validators.required),
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    designation: ['', Validators.maxLength(60)],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    phone: ['', Validators.pattern(/^$|^[0-9]{10}$/)]
  });

  fe = (name: string, msg?: string) => fieldError(this.form, name, msg);

  ngOnInit(): void {
    this.load();
    this.api.getAll<Company>('companies').subscribe((r) => (this.companies = r));
  }

  load(): void {
    this.api.getAll<Contact>('contacts', { q: this.q }).subscribe({
      next: (r) => (this.contacts = r),
      error: (e) => (this.error = handleServerError(e))
    });
  }

  openForm(): void {
    this.editingId = null;
    this.form.reset();
    this.showForm = true;
  }

  edit(k: Contact): void {
    this.editingId = k.contactId!;
    this.form.reset({
      companyId: k.company.companyId, firstName: k.firstName, lastName: k.lastName,
      designation: k.designation, email: k.email, phone: k.phone
    });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body = { ...v, company: { companyId: v.companyId } };
    const call = this.editingId
      ? this.api.update<Contact>('contacts', this.editingId, body)
      : this.api.create<Contact>('contacts', body);
    call.subscribe({
      next: (k) => {
        this.message = `Contact "${k.firstName} ${k.lastName}" ${this.editingId ? 'updated' : 'saved'} successfully (ID ${k.contactId}).`;
        this.error = '';
        this.showForm = false;
        this.load();
      },
      error: (e) => (this.error = handleServerError(e, this.form))
    });
  }

  remove(): void {
    const k = this.deleteTarget!;
    this.deleteTarget = null;
    this.api.remove('contacts', k.contactId!).subscribe({
      next: (r) => { this.message = r.message; this.error = ''; this.load(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }
}
