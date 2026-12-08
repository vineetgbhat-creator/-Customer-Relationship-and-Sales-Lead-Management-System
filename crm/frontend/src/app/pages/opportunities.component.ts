import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Lead, Opportunity, STAGES } from '../models/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { AlertComponent } from '../shared/alert.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { fieldError, handleServerError } from '../shared/form-utils';

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, StatusBadgeComponent, AlertComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="m-0">Opportunity Pipeline</h4>
      <button class="btn btn-primary" (click)="openForm()">+ New Opportunity</button>
    </div>
    <app-alert [message]="message" type="success" (closed)="message = ''"></app-alert>
    <app-alert [message]="error" type="danger" (closed)="error = ''"></app-alert>

    <div class="row g-3 mb-3">
      <div class="col" *ngFor="let s of stages">
        <div class="card"><div class="card-body py-2 text-center">
          <app-status-badge [value]="s"></app-status-badge>
          <div class="fw-bold mt-1">{{ stageTotal(s) | currency:'INR':'symbol':'1.0-0' }}</div>
          <div class="small text-muted">{{ stageCount(s) }} deal(s)</div>
        </div></div>
      </div>
    </div>

    <div class="card mb-3" *ngIf="showForm">
      <div class="card-header bg-white fw-semibold">{{ editingId ? 'Edit Opportunity #' + editingId : 'Convert qualified lead into opportunity' }}</div>
      <form class="card-body row g-3" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="col-md-4"><label class="form-label">Qualified lead *</label>
          <select class="form-select" formControlName="leadId" [class.is-invalid]="fe('leadId')">
            <option [ngValue]="null">-- select lead --</option>
            <option *ngFor="let l of eligibleLeads" [ngValue]="l.leadId">#{{ l.leadId }} - {{ l.company.companyName }} ({{ l.status }})</option>
          </select><div class="invalid-feedback">{{ fe('leadId') }}</div></div>
        <div class="col-md-4"><label class="form-label">Opportunity name *</label>
          <input class="form-control" formControlName="opportunityName" [class.is-invalid]="fe('opportunityName')">
          <div class="invalid-feedback">{{ fe('opportunityName') }}</div></div>
        <div class="col-md-4"><label class="form-label">Estimated value (INR) *</label>
          <input type="number" class="form-control" formControlName="estimatedValue" [class.is-invalid]="fe('estimatedValue', 'Value must be greater than zero')">
          <div class="invalid-feedback">{{ fe('estimatedValue', 'Value must be greater than zero') }}</div></div>
        <div class="col-md-4"><label class="form-label">Expected close date *</label>
          <input type="date" class="form-control" formControlName="expectedCloseDate" [class.is-invalid]="fe('expectedCloseDate')">
          <div class="invalid-feedback">{{ fe('expectedCloseDate') }}</div></div>
        <div class="col-md-4"><label class="form-label">Stage *</label>
          <select class="form-select" formControlName="stage"><option *ngFor="let s of stages">{{ s }}</option></select></div>
        <div class="col-md-4"><label class="form-label">Probability % *</label>
          <input type="number" class="form-control" formControlName="probability" [class.is-invalid]="fe('probability')">
          <div class="invalid-feedback">{{ fe('probability') }}</div></div>
        <div class="col-12">
          <button class="btn btn-success me-2" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
          <button class="btn btn-outline-secondary" type="button" (click)="showForm = false">Cancel</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-body row g-2">
        <div class="col-md-3"><select class="form-select" [(ngModel)]="stageFilter" (change)="load()">
          <option value="">All stages</option><option *ngFor="let s of stages" [value]="s">{{ s }}</option></select></div>
        <div class="col-md-3"><div class="input-group"><span class="input-group-text">Close from</span>
          <input type="date" class="form-control" [(ngModel)]="from" (change)="load()"></div></div>
        <div class="col-md-3"><div class="input-group"><span class="input-group-text">to</span>
          <input type="date" class="form-control" [(ngModel)]="to" (change)="load()"></div></div>
        <div class="col-md-2"><button class="btn btn-outline-secondary" (click)="stageFilter = ''; from = ''; to = ''; load()">Clear</button></div>
      </div>
      <table class="table table-hover mb-0 align-middle">
        <thead><tr><th>ID</th><th>Opportunity</th><th>Lead</th><th class="text-end">Value</th><th>Close date</th><th>Stage</th><th>Prob.</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let o of opps">
            <td>{{ o.opportunityId }}</td><td class="fw-semibold">{{ o.opportunityName }}</td>
            <td><a [routerLink]="['/leads', o.lead.leadId]">#{{ o.lead.leadId }} {{ o.lead.company?.companyName }}</a></td>
            <td class="text-end">{{ o.estimatedValue | currency:'INR':'symbol':'1.0-0' }}</td>
            <td>{{ o.expectedCloseDate }}</td><td><app-status-badge [value]="o.stage"></app-status-badge></td><td>{{ o.probability }}%</td>
            <td class="text-end text-nowrap">
              <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(o)">Edit</button>
              <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = o">Delete</button>
            </td>
          </tr>
          <tr *ngIf="opps.length === 0"><td colspan="8" class="text-center text-muted py-3">No opportunities found</td></tr>
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [show]="!!deleteTarget" title="Delete opportunity"
      [message]="'Delete \"' + deleteTarget?.opportunityName + '\"? WON opportunities cannot be deleted.'"
      (confirmed)="remove()" (cancelled)="deleteTarget = null"></app-confirm-dialog>`
})
export class OpportunitiesComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  opps: Opportunity[] = [];
  all: Opportunity[] = [];
  eligibleLeads: Lead[] = [];
  stages = STAGES;
  stageFilter = '';
  from = '';
  to = '';
  deleteTarget: Opportunity | null = null;
  showForm = false;
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.group({
    leadId: this.fb.control<number | null>(null, Validators.required),
    opportunityName: ['', [Validators.required, Validators.maxLength(120)]],
    estimatedValue: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    expectedCloseDate: ['', Validators.required],
    stage: ['PROSPECTING', Validators.required],
    probability: this.fb.control<number | null>(20, [Validators.required, Validators.min(0), Validators.max(100)])
  });

  fe = (n: string, msg?: string) => fieldError(this.form, n, msg);

  ngOnInit(): void {
    this.load();
    this.refreshSummary();
    this.api.getAll<Lead>('leads').subscribe((r) => (this.eligibleLeads = r.filter((l) => l.status === 'QUALIFIED' || l.status === 'CONVERTED')));
  }

  stageTotal(s: string): number { return this.all.filter((o) => o.stage === s).reduce((t, o) => t + o.estimatedValue, 0); }
  stageCount(s: string): number { return this.all.filter((o) => o.stage === s).length; }

  private refreshSummary(): void { this.api.getAll<Opportunity>('opportunities').subscribe((r) => (this.all = r)); }

  load(): void {
    this.api.getAll<Opportunity>('opportunities', { stage: this.stageFilter, closeFrom: this.from, closeTo: this.to }).subscribe({
      next: (r) => (this.opps = r),
      error: (e) => (this.error = handleServerError(e))
    });
  }

  openForm(): void {
    this.editingId = null;
    this.form.reset({ stage: 'PROSPECTING', probability: 20 });
    this.form.controls.leadId.enable();
    this.showForm = true;
  }

  edit(o: Opportunity): void {
    this.editingId = o.opportunityId!;
    this.form.reset({
      leadId: o.lead.leadId, opportunityName: o.opportunityName, estimatedValue: o.estimatedValue,
      expectedCloseDate: o.expectedCloseDate, stage: o.stage, probability: o.probability
    });
    this.form.controls.leadId.disable();      // parent lead cannot be changed
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body = {
      opportunityName: v.opportunityName, estimatedValue: v.estimatedValue, expectedCloseDate: v.expectedCloseDate,
      stage: v.stage, probability: v.probability, lead: { leadId: v.leadId }
    };
    const call = this.editingId
      ? this.api.update<Opportunity>('opportunities', this.editingId, body)
      : this.api.create<Opportunity>('opportunities', body);
    call.subscribe({
      next: (o) => {
        this.message = `Opportunity "${o.opportunityName}" ${this.editingId ? 'updated' : 'created'} - value added to the pipeline summary.`;
        this.error = '';
        this.showForm = false;
        this.load(); this.refreshSummary();
      },
      error: (e) => (this.error = handleServerError(e, this.form))
    });
  }

  remove(): void {
    const o = this.deleteTarget!;
    this.deleteTarget = null;
    this.api.remove('opportunities', o.opportunityId!).subscribe({
      next: (r) => { this.message = r.message; this.error = ''; this.load(); this.refreshSummary(); },
      error: (e) => (this.error = handleServerError(e))
    });
  }
}
