import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, of, delay, map } from 'rxjs';

/**
 * Clave para almacenar DNIs en localStorage
 */
const STORAGE_KEY = 'registered_dnis';

/**
 * Obtiene los DNIs registrados desde localStorage
 */
function getRegisteredDNIs(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error al leer DNIs del localStorage:', error);
  }
  
  // DNIs iniciales por defecto (8 dígitos numéricos)
  const defaultDNIs = ['12345678', '87654321', '11111111', '22222222'];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultDNIs));
  return defaultDNIs;
}

/**
 * Guarda un nuevo DNI en localStorage
 */
export function saveDNI(dni: string): void {
  try {
    const dnis = getRegisteredDNIs();
    
    if (!dnis.includes(dni)) {
      dnis.push(dni);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dnis));
    }
  } catch (error) {
    console.error('Error al guardar DNI en localStorage:', error);
  }
}

/**
 * Elimina un DNI de localStorage
 */
export function removeDNI(dni: string): void {
  try {
    const dnis = getRegisteredDNIs();
    const filtered = dnis.filter(d => d !== dni);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error al eliminar DNI del localStorage:', error);
  }
}

/**
 * Limpia todos los DNIs registrados (útil para testing)
 */
export function clearAllDNIs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error al limpiar DNIs del localStorage:', error);
  }
}

/**
 * Validador asíncrono para verificar si un DNI ya existe
 * Consulta localStorage para verificar DNIs registrados
 * Simula una llamada al servidor con un delay de 1 segundo
 */
export function dniUniqueValidator(): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) {
      return of(null);
    }

    // Simular llamada asíncrona al servidor con delay de 1 segundo
    return of(control.value).pipe(
      delay(1000),
      map((dni: string) => {
        const existingDNIs = getRegisteredDNIs();
        const exists = existingDNIs.includes(dni);
        return exists ? { dniNotUnique: true } : null;
      })
    );
  };
}
