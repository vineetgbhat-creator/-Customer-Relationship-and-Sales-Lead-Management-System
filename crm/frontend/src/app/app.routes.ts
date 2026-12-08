import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { CompaniesComponent } from './pages/companies.component';
import { ContactsComponent } from './pages/contacts.component';
import { LeadsComponent } from './pages/leads.component';
import { LeadDetailComponent } from './pages/lead-detail.component';
import { ActivitiesComponent } from './pages/activities.component';
import { OpportunitiesComponent } from './pages/opportunities.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'companies', component: CompaniesComponent },
  { path: 'contacts', component: ContactsComponent },
  { path: 'leads', component: LeadsComponent },
  { path: 'leads/:id', component: LeadDetailComponent },
  { path: 'activities', component: ActivitiesComponent },
  { path: 'opportunities', component: OpportunitiesComponent },
  { path: '**', redirectTo: 'dashboard' }
];
