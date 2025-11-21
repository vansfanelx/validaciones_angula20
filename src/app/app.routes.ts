import { Routes } from '@angular/router';
import { RegistroUsuario } from './components/registro-usuario/registro-usuario';
import { EncuestaComponent } from './components/encuesta/encuesta';

export const routes: Routes = [
  { path: '', redirectTo: '/registro', pathMatch: 'full' },
  { path: 'registro', component: RegistroUsuario },
  { path: 'encuesta', component: EncuestaComponent }
];
