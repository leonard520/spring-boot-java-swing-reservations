import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'forms',
    loadChildren: () => import('./features/forms/forms.routes')
      .then(m => m.FORMS_ROUTES),
  },
  {
    path: 'reports',
    loadChildren: () => import('./features/reports/reports.routes')
      .then(m => m.REPORTS_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
