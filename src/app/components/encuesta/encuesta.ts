import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  FormBuilder, 
  FormGroup, 
  FormArray,
  ReactiveFormsModule, 
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { ModalComponent } from '../modal/modal';

@Component({
  selector: 'app-encuesta',
  imports: [CommonModule, ReactiveFormsModule, ModalComponent],
  templateUrl: './encuesta.html',
  styleUrl: './encuesta.css',
  standalone: true
})
export class EncuestaComponent implements OnInit {
  encuestaForm!: FormGroup;
  submitted = false;

  // Lista de preguntas predefinidas
  preguntasDisponibles = [
    '¿Cuál es tu experiencia con Angular?',
    '¿Qué te parece el uso de FormArray?',
    '¿Qué framework prefieres para frontend?',
    '¿Cuántos años de experiencia tienes en desarrollo?',
    '¿Qué te gustaría aprender próximamente?',
    '¿Cuál es tu lenguaje de programación favorito?',
    '¿Trabajas en equipo o individualmente?',
    '¿Qué herramientas de control de versiones utilizas?'
  ];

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
   * Inicializa el formulario con datos personales y FormArray de respuestas
   */
  private initForm(): void {
    this.encuestaForm = this.fb.group({
      // Formulario anidado: datos personales
      datosPersonales: this.fb.group({
        nombre: ['', [
          Validators.required,
          Validators.minLength(3)
        ]],
        edad: ['', [
          Validators.required,
          Validators.min(18),
          Validators.max(100)
        ]],
        correo: ['', [
          Validators.required,
          Validators.email
        ]]
      }),
      // FormArray para respuestas dinámicas
      respuestas: this.fb.array([], this.minimoRespuestasValidator(2))
    });

    // Agregar 2 respuestas iniciales
    this.agregarRespuesta();
    this.agregarRespuesta();
  }

  /**
   * Getter para el FormArray de respuestas
   */
  get respuestas(): FormArray {
    return this.encuestaForm.get('respuestas') as FormArray;
  }

  /**
   * Getter para el FormGroup de datos personales
   */
  get datosPersonales(): FormGroup {
    return this.encuestaForm.get('datosPersonales') as FormGroup;
  }

  /**
   * Agrega una nueva respuesta al FormArray
   */
  agregarRespuesta(): void {
    const respuestaGroup = this.fb.group({
      pregunta: ['', Validators.required],
      respuesta: ['', [
        Validators.required,
        Validators.minLength(10)
      ]]
    });

    this.respuestas.push(respuestaGroup);
  }

  /**
   * Elimina una respuesta del FormArray por índice
   */
  eliminarRespuesta(index: number): void {
    if (this.respuestas.length > 1) {
      this.respuestas.removeAt(index);
    } else {
      this.showModal(
        '⚠️ Advertencia',
        'Debes mantener al menos una respuesta en la encuesta.',
        'warning'
      );
    }
  }

  /**
   * Validador personalizado: mínimo de respuestas requeridas
   */
  private minimoRespuestasValidator(minimo: number) {
    return (control: AbstractControl): ValidationErrors | null => {
      const formArray = control as FormArray;
      return formArray.length >= minimo ? null : { minimoRespuestas: { minimo, actual: formArray.length } };
    };
  }

  /**
   * Obtiene el FormGroup de una respuesta específica
   */
  getRespuestaGroup(index: number): FormGroup {
    return this.respuestas.at(index) as FormGroup;
  }

  /**
   * Verifica si un campo del FormArray tiene errores
   */
  hasError(index: number, field: string): boolean {
    const control = this.getRespuestaGroup(index).get(field);
    return !!(control && control.invalid && (control.dirty || control.touched || this.submitted));
  }

  /**
   * Obtiene el mensaje de error para un campo de datos personales
   */
  getErrorPersonal(field: string): string {
    const control = this.datosPersonales.get(field);
    
    if (!control || !control.errors || !(control.dirty || control.touched || this.submitted)) {
      return '';
    }

    if (field === 'nombre') {
      if (control.hasError('required')) return 'El nombre es obligatorio';
      if (control.hasError('minlength')) return 'Mínimo 3 caracteres';
    }

    if (field === 'edad') {
      if (control.hasError('required')) return 'La edad es obligatoria';
      if (control.hasError('min')) return 'Debes ser mayor de 18 años';
      if (control.hasError('max')) return 'Edad máxima: 100 años';
    }

    if (field === 'correo') {
      if (control.hasError('required')) return 'El correo es obligatorio';
      if (control.hasError('email')) return 'Correo electrónico no válido';
    }

    return 'Error en el campo';
  }

  /**
   * Obtiene el mensaje de error para un campo de respuesta
   */
  getErrorRespuesta(index: number, field: string): string {
    const control = this.getRespuestaGroup(index).get(field);
    
    if (!control || !control.errors || !(control.dirty || control.touched || this.submitted)) {
      return '';
    }

    if (field === 'pregunta') {
      if (control.hasError('required')) return 'Selecciona una pregunta';
    }

    if (field === 'respuesta') {
      if (control.hasError('required')) return 'La respuesta es obligatoria';
      if (control.hasError('minlength')) return 'Mínimo 10 caracteres';
    }

    return 'Error en el campo';
  }

  /**
   * Obtiene el error del FormArray completo
   */
  getErrorRespuestas(): string {
    const control = this.respuestas;
    
    if (!control.errors || !(control.dirty || control.touched || this.submitted)) {
      return '';
    }

    if (control.hasError('minimoRespuestas')) {
      const error = control.errors['minimoRespuestas'];
      return `Se requieren al menos ${error.minimo} respuestas (actual: ${error.actual})`;
    }

    return '';
  }

  /**
   * Verifica si un campo de datos personales tiene errores
   */
  hasErrorPersonal(field: string): boolean {
    const control = this.datosPersonales.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched || this.submitted));
  }

  /**
   * Verifica si un campo de datos personales es válido
   */
  isValidPersonal(field: string): boolean {
    const control = this.datosPersonales.get(field);
    return !!(control && control.valid && (control.dirty || control.touched));
  }

  /**
   * Verifica si un campo de respuesta es válido
   */
  isValidRespuesta(index: number, field: string): boolean {
    const control = this.getRespuestaGroup(index).get(field);
    return !!(control && control.valid && (control.dirty || control.touched));
  }

  /**
   * Resetea el formulario
   */
  resetForm(): void {
    this.encuestaForm.reset();
    this.submitted = false;
    
    // Limpiar el FormArray y agregar 2 respuestas iniciales
    while (this.respuestas.length > 0) {
      this.respuestas.removeAt(0);
    }
    this.agregarRespuesta();
    this.agregarRespuesta();
  }

  /**
   * Maneja el envío del formulario
   */
  onSubmit(): void {
    this.submitted = true;

    if (this.encuestaForm.valid) {
      const formData = this.encuestaForm.value;
      
      console.log('📋 Encuesta completada:');
      console.log('Datos personales:', formData.datosPersonales);
      console.log('Respuestas:', formData.respuestas);
      console.table(formData.respuestas);
      
      // Crear resumen para el modal
      const resumen = this.generarResumen(formData);
      
      this.showModal(
        '✅ Encuesta Enviada',
        resumen,
        'success',
        () => {
          this.resetForm();
        }
      );
    } else {
      console.log('❌ Formulario inválido');
      this.logFormErrors();
      
      this.showModal(
        '❌ Formulario Incompleto',
        'Por favor, completa todos los campos requeridos antes de enviar la encuesta.',
        'error'
      );
    }
  }

  /**
   * Genera un resumen de la encuesta en formato HTML
   */
  private generarResumen(data: any): string {
    let resumen = `<div style="text-align: left;">`;
    resumen += `<strong>📋 Datos Personales:</strong><br>`;
    resumen += `• Nombre: ${data.datosPersonales.nombre}<br>`;
    resumen += `• Edad: ${data.datosPersonales.edad} años<br>`;
    resumen += `• Correo: ${data.datosPersonales.correo}<br><br>`;
    resumen += `<strong>💬 Respuestas (${data.respuestas.length}):</strong><br>`;
    
    data.respuestas.forEach((resp: any, index: number) => {
      resumen += `<br><strong>${index + 1}. ${resp.pregunta}</strong><br>`;
      resumen += `<em>"${resp.respuesta}"</em><br>`;
    });
    
    resumen += `<br><small>Revisa la consola (F12) para más detalles.</small>`;
    resumen += `</div>`;
    
    return resumen;
  }

  /**
   * Muestra los errores del formulario en consola
   */
  private logFormErrors(): void {
    console.group('🔍 Errores del formulario');
    
    // Errores de datos personales
    Object.keys(this.datosPersonales.controls).forEach(key => {
      const control = this.datosPersonales.get(key);
      if (control && control.errors) {
        console.log(`❌ ${key}:`, control.errors);
      }
    });

    // Errores de respuestas
    this.respuestas.controls.forEach((group, index) => {
      const formGroup = group as FormGroup;
      Object.keys(formGroup.controls).forEach(key => {
        const control = formGroup.get(key);
        if (control && control.errors) {
          console.log(`❌ Respuesta ${index + 1} - ${key}:`, control.errors);
        }
      });
    });

    // Errores del FormArray completo
    if (this.respuestas.errors) {
      console.log('❌ FormArray respuestas:', this.respuestas.errors);
    }

    console.groupEnd();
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
   * Cierra el modal
   */
  closeModal(): void {
    this.modalConfig.isOpen = false;
  }

  /**
   * Obtiene el porcentaje de completitud del formulario
   */
  getCompletitud(): number {
    let totalCampos = 0;
    let camposCompletos = 0;

    // Contar datos personales
    Object.keys(this.datosPersonales.controls).forEach(key => {
      totalCampos++;
      const control = this.datosPersonales.get(key);
      if (control && control.valid) {
        camposCompletos++;
      }
    });

    // Contar respuestas
    this.respuestas.controls.forEach(group => {
      const formGroup = group as FormGroup;
      Object.keys(formGroup.controls).forEach(key => {
        totalCampos++;
        const control = formGroup.get(key);
        if (control && control.valid) {
          camposCompletos++;
        }
      });
    });

    return totalCampos > 0 ? Math.round((camposCompletos / totalCampos) * 100) : 0;
  }

  /**
   * Obtiene la clase de color según el porcentaje de completitud
   */
  getCompletitudClass(): string {
    const porcentaje = this.getCompletitud();
    if (porcentaje === 100) return 'complete';
    if (porcentaje >= 50) return 'partial';
    return 'incomplete';
  }
}
