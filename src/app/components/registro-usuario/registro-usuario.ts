import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  FormBuilder, 
  FormGroup, 
  ReactiveFormsModule, 
  Validators 
} from '@angular/forms';
import { passwordMatchValidator } from '../../validators/password-match.validator';
import { dniUniqueValidator, saveDNI, removeDNI, clearAllDNIs } from '../../validators/dni-unique.validator';
import { ModalComponent } from '../modal/modal';

@Component({
  selector: 'app-registro-usuario',
  imports: [CommonModule, ReactiveFormsModule, ModalComponent],
  templateUrl: './registro-usuario.html',
  styleUrl: './registro-usuario.css',
  standalone: true
})
export class RegistroUsuario implements OnInit {
  registroForm!: FormGroup;
  submitted = false;

  // Propiedades del modal
  modalConfig = {
    isOpen: false,
    title: '',
    message: '',
    type: 'info' as 'success' | 'error' | 'info' | 'warning',
    showCancel: false,
    onConfirm: () => {}
  };

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  /**
   * Inicializa el formulario con todas las validaciones
   */
  private initForm(): void {
    this.registroForm = this.fb.group({
      // Validadores nativos: required, minLength
      nombreCompleto: ['', [
        Validators.required,
        Validators.minLength(3)
      ]],
      // Validador nativo: email (suficiente sin pattern adicional)
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      // Validadores nativos: required, minLength, pattern
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
      ]],
      // Validador nativo: required
      // La comparación se hace con validador personalizado a nivel de grupo
      confirmPassword: ['', [
        Validators.required
      ]],
      // Validadores: nativos (required, pattern) + asíncrono personalizado (necesario para unicidad)
      dni: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{8}$/)
      ], [
        dniUniqueValidator() // Validador asíncrono personalizado (necesario)
      ]],
      // Validador nativo: requiredTrue
      aceptarTerminos: [false, [
        Validators.requiredTrue
      ]]
    }, {
      // Validador personalizado a nivel de grupo (necesario, Angular no tiene uno nativo para esto)
      validators: passwordMatchValidator()
    });
  }

  /**
   * Obtiene un control del formulario
   */
  get f() {
    return this.registroForm.controls;
  }

  /**
   * Verifica si un campo ha sido tocado
   */
  isTouched(field: string): boolean {
    return this.registroForm.get(field)?.touched || false;
  }

  /**
   * Verifica si un campo está sucio (modificado)
   */
  isDirty(field: string): boolean {
    return this.registroForm.get(field)?.dirty || false;
  }

  /**
   * Verifica si un campo es válido
   */
  isValid(field: string): boolean {
    return this.registroForm.get(field)?.valid || false;
  }

  /**
   * Verifica si un campo es inválido
   */
  isInvalid(field: string): boolean {
    return this.registroForm.get(field)?.invalid || false;
  }

  /**
   * Verifica si se debe mostrar el error de un campo
   */
  shouldShowError(field: string): boolean {
    const control = this.registroForm.get(field);
    return (control?.invalid && (control?.touched || this.submitted)) || false;
  }

  /**
   * Verifica si un campo está en validación asíncrona
   */
  isPending(field: string): boolean {
    return this.registroForm.get(field)?.pending || false;
  }

  /**
   * Obtiene el mensaje de error para un campo específico
   */
  getErrorMessage(field: string): string {
    const control = this.registroForm.get(field);
    
    if (!control || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'Este campo es obligatorio';
    }

    switch (field) {
      case 'nombreCompleto':
        if (control.errors['minlength']) {
          return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
        }
        break;

      case 'email':
        if (control.errors['email'] || control.errors['pattern']) {
          return 'Email no válido';
        }
        break;

      case 'password':
        if (control.errors['minlength']) {
          return 'La contraseña debe tener al menos 8 caracteres';
        }
        if (control.errors['pattern']) {
          return 'Debe contener al menos: 1 mayúscula, 1 minúscula y 1 número';
        }
        break;

      case 'confirmPassword':
        if (control.errors['passwordMismatch']) {
          return 'Las contraseñas no coinciden';
        }
        break;

      case 'dni':
        if (control.errors['pattern']) {
          return 'El DNI debe tener exactamente 8 dígitos numéricos';
        }
        if (control.errors['dniNotUnique']) {
          return 'Este DNI ya está registrado';
        }
        break;

      case 'aceptarTerminos':
        if (control.errors['required']) {
          return 'Debe aceptar los términos y condiciones';
        }
        break;
    }

    return 'Error de validación';
  }

  /**
   * Maneja el envío del formulario
   */
  onSubmit(): void {
    this.submitted = true;

    // Marcar todos los campos como tocados para mostrar errores
    this.registroForm.markAllAsTouched();

    if (this.registroForm.valid) {
      const formData = this.registroForm.value;
      
      // Guardar el DNI en localStorage
      saveDNI(formData.dni);
      
      console.log('Formulario válido:', formData);
      console.log('DNI guardado en localStorage:', formData.dni);
      
      // Mostrar modal de éxito
      this.showModal(
        '¡Registro Exitoso!',
        `El usuario <strong>${formData.nombreCompleto}</strong> ha sido registrado correctamente.\n\nDNI: ${formData.dni}\nEmail: ${formData.email}\n\nRevisa la consola para ver todos los datos.`,
        'success',
        () => {
          this.registroForm.reset();
          this.submitted = false;
        }
      );
    } else {
      console.log('Formulario inválido');
      this.logFormErrors();
    }
  }

  /**
   * Registra los errores del formulario en consola
   */
  private logFormErrors(): void {
    Object.keys(this.registroForm.controls).forEach(key => {
      const control = this.registroForm.get(key);
      if (control && control.invalid) {
        console.log(`Campo ${key}:`, control.errors);
      }
    });
  }

  /**
   * Resetea el formulario
   */
  resetForm(): void {
    this.registroForm.reset();
    this.submitted = false;
  }

  /**
   * Obtiene el estado del formulario para debugging
   */
  getFormStatus(): any {
    return {
      valid: this.registroForm.valid,
      invalid: this.registroForm.invalid,
      pending: this.registroForm.pending,
      touched: this.registroForm.touched,
      dirty: this.registroForm.dirty,
      pristine: this.registroForm.pristine
    };
  }

  /**
   * Muestra un modal informativo
   */
  private showModal(
    title: string, 
    message: string, 
    type: 'success' | 'error' | 'info' | 'warning' = 'info',
    onConfirm?: () => void
  ): void {
    this.modalConfig = {
      isOpen: true,
      title,
      message,
      type,
      showCancel: false,
      onConfirm: () => {
        if (onConfirm) onConfirm();
      }
    };
  }

  /**
   * Muestra un modal de confirmación
   */
  private showConfirmModal(
    title: string,
    message: string,
    type: 'success' | 'error' | 'info' | 'warning' = 'warning',
    onConfirm: () => void
  ): void {
    this.modalConfig = {
      isOpen: true,
      title,
      message,
      type,
      showCancel: true,
      onConfirm
    };
  }

  /**
   * Cierra el modal
   */
  closeModal(): void {
    this.modalConfig.isOpen = false;
  }

  /**
   * Obtiene los DNIs registrados desde localStorage
   */
  getRegisteredDNIs(): string[] {
    try {
      const stored = localStorage.getItem('registered_dnis');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Muestra los DNIs registrados en la consola
   */
  showRegisteredDNIs(): void {
    const dnis = this.getRegisteredDNIs();
    console.log('📋 DNIs registrados en localStorage:');
    console.table(dnis);
    
    const mensaje = dnis.length > 0 
      ? `<strong>Total de DNIs registrados: ${dnis.length}</strong>\n\n${dnis.map(dni => `• ${dni}`).join('\n')}\n\n<em>Revisa la consola (F12) para más detalles.</em>`
      : 'No hay DNIs registrados actualmente.';
    
    this.showModal(
      '📋 DNIs Registrados',
      mensaje,
      'info'
    );
  }

  /**
   * Limpia todos los DNIs de localStorage (para testing)
   */
  clearDNIs(): void {
    this.showConfirmModal(
      '⚠️ Confirmar Eliminación',
      '¿Estás seguro de que quieres eliminar <strong>TODOS</strong> los DNIs registrados?\n\nEsta acción no se puede deshacer y la página se recargará.',
      'warning',
      () => {
        clearAllDNIs();
        console.log('✅ Todos los DNIs han sido eliminados de localStorage');
        this.showModal(
          '✅ DNIs Eliminados',
          'Todos los DNIs han sido eliminados correctamente.\nLa página se recargará en 2 segundos...',
          'success',
          () => {
            setTimeout(() => window.location.reload(), 2000);
          }
        );
      }
    );
  }
}

