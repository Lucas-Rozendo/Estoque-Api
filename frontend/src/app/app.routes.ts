import { Routes } from '@angular/router';
import { Produtos } from './pages/produtos/produtos';
import { Notas } from './pages/notas/notas';

export const routes: Routes = [
  {
    path: '',
    component: Produtos
  },
  {
    path: 'notas',
    component: Notas
  }
];