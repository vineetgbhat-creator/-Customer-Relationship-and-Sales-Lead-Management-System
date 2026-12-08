import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="message" class="alert alert-dismissible" [ngClass]="'alert-' + type" role="alert">
      {{ message }}
      <button type="button" class="btn-close" (click)="closed.emit()"></button>
    </div>`
})
export class AlertComponent {
  @Input() message = '';
  @Input() type: 'success' | 'danger' | 'warning' = 'success';
  @Output() closed = new EventEmitter<void>();
}
