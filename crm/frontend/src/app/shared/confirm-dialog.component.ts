import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="show">
      <div class="modal-backdrop fade show"></div>
      <div class="modal d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">{{ title }}</h5></div>
            <div class="modal-body">{{ message }}</div>
            <div class="modal-footer">
              <button class="btn btn-outline-secondary" (click)="cancelled.emit()">Cancel</button>
              <button class="btn btn-danger" (click)="confirmed.emit()">{{ confirmText }}</button>
            </div>
          </div>
        </div>
      </div>
    </div>`
})
export class ConfirmDialogComponent {
  @Input() show = false;
  @Input() title = 'Please confirm';
  @Input() message = '';
  @Input() confirmText = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
