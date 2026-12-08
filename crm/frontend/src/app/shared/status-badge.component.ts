import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="'badge ' + cls">{{ value }}</span>`
})
export class StatusBadgeComponent {
  @Input() value = '';
  get cls(): string {
    switch (this.value) {
      case 'ACTIVE': case 'WON': case 'CONVERTED': case 'HOT': return 'text-bg-success';
      case 'QUALIFIED': case 'NEGOTIATION': case 'PROPOSAL': return 'text-bg-primary';
      case 'CONTACTED': case 'WARM': case 'PROSPECTING': return 'text-bg-warning';
      case 'INACTIVE': case 'LOST': case 'COLD': return 'text-bg-secondary';
      default: return 'text-bg-info';
    }
  }
}
