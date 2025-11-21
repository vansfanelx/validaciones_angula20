import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validador personalizado para verificar que las contraseñas coincidan
 * Se aplica a nivel de FormGroup
 * Compatible con Angular 20
 */
export function passwordMatchValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    // Si no existen los controles, no validar
    if (!password || !confirmPassword) {
      return null;
    }

    // Solo validar si ambos campos tienen valor
    if (!password.value || !confirmPassword.value) {
      return null;
    }

    // Verificar si las contraseñas coinciden
    const isMatch = password.value === confirmPassword.value;

    // Si no coinciden, establecer el error en el campo confirmPassword
    if (!isMatch) {
      // Preservar otros errores existentes
      const currentErrors = confirmPassword.errors || {};
      confirmPassword.setErrors({ 
        ...currentErrors, 
        passwordMismatch: true 
      });
      return { passwordMismatch: true };
    } else {
      // Limpiar solo el error de passwordMismatch
      if (confirmPassword.errors?.['passwordMismatch']) {
        const { passwordMismatch, ...remainingErrors } = confirmPassword.errors;
        confirmPassword.setErrors(
          Object.keys(remainingErrors).length > 0 ? remainingErrors : null
        );
      }
    }

    return null;
  };
}
