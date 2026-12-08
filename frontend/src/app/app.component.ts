import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
      <div class="container-fluid">
        <a class="navbar-brand" routerLink="/dashboard">CRM &middot; Sales Lead Management</a>
        <button class="navbar-toggler" type="button" (click)="open = !open"><span class="navbar-toggler-icon"></span></button>
        <div class="collapse navbar-collapse" [class.show]="open">
          <ul class="navbar-nav me-auto">
            <li class="nav-item" *ngFor="let l of links">
              <a class="nav-link" [routerLink]="l.path" routerLinkActive="active fw-semibold">{{ l.label }}</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
    <div class="progress rounded-0" style="height:3px" *ngIf="api.loading() > 0">
      <div class="progress-bar progress-bar-striped progress-bar-animated w-100"></div>
    </div>
    <main class="container-fluid py-3 px-4"><router-outlet></router-outlet></main>
  `
})
export class AppComponent {
  api = inject(ApiService);
  open = false;
  links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/companies', label: 'Companies' },
    { path: '/contacts', label: 'Contacts' },
    { path: '/leads', label: 'Leads' },
    { path: '/activities', label: 'Activities' },
    { path: '/opportunities', label: 'Opportunities' }
  ];
}
