# 📋 Encuesta Dinámica con FormArray

Componente de encuesta que demuestra el uso avanzado de **FormArray**, **formularios anidados** y **validaciones personalizadas** en Angular.

## 🎯 Objetivo

Aplicar el uso de FormArray para crear formularios dinámicos, formularios anidados y validar los datos ingresados.

## ✨ Características Implementadas

### 1. Formulario Anidado
- **FormGroup principal** con dos secciones:
  - `datosPersonales`: FormGroup anidado (nombre, edad, correo)
  - `respuestas`: FormArray dinámico con múltiples respuestas

### 2. Agregar y Eliminar Dinámicamente
- ✅ Botón **"➕ Agregar Respuesta"** para crear nuevas respuestas
- ✅ Botón **"🗑️ Eliminar"** por cada respuesta (mínimo 1 respuesta)
- ✅ Animaciones suaves al agregar/eliminar items

### 3. Validaciones

#### Datos Personales
- **Nombre**: Requerido, mínimo 3 caracteres
- **Edad**: Requerido, rango entre 18 y 100 años
- **Correo**: Requerido, formato email válido

#### Respuestas (FormArray)
- **Pregunta**: Requerido (selector con 8 preguntas predefinidas)
- **Respuesta**: Requerido, mínimo 10 caracteres
- **Validador personalizado del FormArray**: Mínimo 2 respuestas requeridas

### 4. Manejo de Estados

#### Indicadores Visuales
- 🟢 **Verde**: Campo válido
- 🔴 **Rojo**: Campo inválido
- ⚪ **Gris**: Campo sin modificar (pristine)
- 🔵 **Azul**: Campo modificado (dirty)

#### Estados por Campo
- **Valid/Invalid**: Indica si el campo cumple las validaciones
- **Pristine/Dirty**: Indica si el campo ha sido modificado
- **Touched/Untouched**: Indica si el campo ha sido tocado

#### Barra de Progreso
- Calcula automáticamente el **porcentaje de completitud**
- Cambia de color según el progreso:
  - 🔴 0-49%: Incompleto
  - 🟠 50-99%: Parcial
  - 🟢 100%: Completo

### 5. Resumen al Enviar

#### Si el formulario es válido
- ✅ Modal de éxito con resumen completo
- 📋 Datos personales formateados
- 💬 Lista de todas las respuestas
- 🖥️ Log detallado en consola con `console.table()`
- 🔄 Opción para resetear el formulario

#### Si el formulario es inválido
- ❌ Modal de error indicando campos faltantes
- 🔍 Log de errores en consola agrupados
- 📍 Scroll automático al primer error

## 🏗️ Estructura del Código

### Componente Principal (`encuesta.ts`)

\`\`\`typescript
export class EncuestaComponent implements OnInit {
  encuestaForm!: FormGroup;
  
  // FormGroup anidado
  get datosPersonales(): FormGroup {
    return this.encuestaForm.get('datosPersonales') as FormGroup;
  }
  
  // FormArray dinámico
  get respuestas(): FormArray {
    return this.encuestaForm.get('respuestas') as FormArray;
  }
}
\`\`\`

### Inicialización del Formulario

\`\`\`typescript
private initForm(): void {
  this.encuestaForm = this.fb.group({
    datosPersonales: this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      edad: ['', [Validators.required, Validators.min(18), Validators.max(100)]],
      correo: ['', [Validators.required, Validators.email]]
    }),
    respuestas: this.fb.array([], this.minimoRespuestasValidator(2))
  });
}
\`\`\`

### Validador Personalizado

\`\`\`typescript
private minimoRespuestasValidator(minimo: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const formArray = control as FormArray;
    return formArray.length >= minimo 
      ? null 
      : { minimoRespuestas: { minimo, actual: formArray.length } };
  };
}
\`\`\`

### Agregar Respuesta al FormArray

\`\`\`typescript
agregarRespuesta(): void {
  const respuestaGroup = this.fb.group({
    pregunta: ['', Validators.required],
    respuesta: ['', [Validators.required, Validators.minLength(10)]]
  });
  this.respuestas.push(respuestaGroup);
}
\`\`\`

### Eliminar Respuesta del FormArray

\`\`\`typescript
eliminarRespuesta(index: number): void {
  if (this.respuestas.length > 1) {
    this.respuestas.removeAt(index);
  } else {
    this.showModal('⚠️ Advertencia', 
      'Debes mantener al menos una respuesta.', 
      'warning');
  }
}
\`\`\`

### Cálculo de Completitud

\`\`\`typescript
getCompletitud(): number {
  let totalCampos = 0;
  let camposCompletos = 0;
  
  // Contar datos personales
  Object.keys(this.datosPersonales.controls).forEach(key => {
    totalCampos++;
    if (this.datosPersonales.get(key)?.valid) camposCompletos++;
  });
  
  // Contar respuestas
  this.respuestas.controls.forEach(group => {
    const formGroup = group as FormGroup;
    Object.keys(formGroup.controls).forEach(key => {
      totalCampos++;
      if (formGroup.get(key)?.valid) camposCompletos++;
    });
  });
  
  return totalCampos > 0 ? Math.round((camposCompletos / totalCampos) * 100) : 0;
}
\`\`\`

## 🎨 Template (`encuesta.html`)

### Iteración del FormArray

\`\`\`html
<div formArrayName="respuestas">
  <div 
    *ngFor="let respuesta of respuestas.controls; let i = index" 
    [formGroupName]="i"
    class="respuesta-item">
    
    <!-- Campos de la respuesta -->
    <select formControlName="pregunta">
      <option *ngFor="let pregunta of preguntasDisponibles" [value]="pregunta">
        {{ pregunta }}
      </option>
    </select>
    
    <textarea formControlName="respuesta"></textarea>
    
    <!-- Botón eliminar -->
    <button (click)="eliminarRespuesta(i)">Eliminar</button>
  </div>
</div>
\`\`\`

### Estados Visuales con Clases Dinámicas

\`\`\`html
<div 
  [class.valid]="getRespuestaGroup(i).valid && getRespuestaGroup(i).touched"
  [class.invalid]="getRespuestaGroup(i).invalid && getRespuestaGroup(i).touched"
  [class.pristine]="getRespuestaGroup(i).pristine"
  [class.dirty]="getRespuestaGroup(i).dirty">
  <!-- Contenido -->
</div>
\`\`\`

## 📊 Estados del Formulario

### Nivel FormGroup (Datos Personales)
- ✓/✗ **Completo/Incompleto**
- 📝 **Modificado/Sin cambios**

### Nivel FormArray (Respuestas)
- 📈 **Total de respuestas**
- ✓/✗ **Válido/Inválido**
- 🔢 **Contador de respuestas**

### Nivel FormGroup Individual (Cada Respuesta)
- ✓/✗ **Completa/Incompleta**
- 🟢 **Sin modificar** (pristine)
- 🔵 **Modificado** (dirty)

### Nivel Formulario Completo
- ✓ **Válido/Inválido**
- 📝 **Modificado/Sin cambios**
- 👆 **Tocado/Sin tocar**
- ⏳ **Pendiente/Listo**

## 🎯 Requisitos Técnicos Cumplidos

| Requisito | Estado | Detalles |
|-----------|--------|----------|
| Formulario anidado | ✅ | FormGroup `datosPersonales` dentro del FormGroup principal |
| FormArray | ✅ | Array `respuestas` con FormGroups dinámicos |
| Agregar dinámicamente | ✅ | Método `agregarRespuesta()` |
| Eliminar dinámicamente | ✅ | Método `eliminarRespuesta(index)` |
| Validaciones nativas | ✅ | required, minLength, email, min, max |
| Validación personalizada | ✅ | `minimoRespuestasValidator(2)` |
| Estados visuales | ✅ | Clases CSS condicionales por estado |
| Colores/íconos | ✅ | Verde (✓), Rojo (✗), badges de estado |
| Resumen válido | ✅ | Modal + console.log() con datos completos |
| Mostrar errores | ✅ | Mensajes junto a campos + console.group() |

## 🚀 Uso

### Iniciar la aplicación
\`\`\`bash
npm start
\`\`\`

### Navegar a la encuesta
Visita: `http://localhost:4200/encuesta`

### Completar la encuesta
1. Ingresa tus **datos personales**
2. Selecciona una **pregunta** del dropdown
3. Escribe tu **respuesta** (mínimo 10 caracteres)
4. Agrega más respuestas con el botón **➕**
5. Elimina respuestas no deseadas con **🗑️**
6. Observa la **barra de progreso** actualízarse
7. Haz clic en **📤 Enviar Encuesta**
8. Revisa el **resumen en el modal**
9. Verifica los detalles en la **consola (F12)**

## 💡 Consejos de Implementación

### Acceder a controles del FormArray
\`\`\`typescript
// Obtener el FormGroup en el índice i
getRespuestaGroup(index: number): FormGroup {
  return this.respuestas.at(index) as FormGroup;
}

// Acceder a un control específico
const preguntaControl = this.getRespuestaGroup(0).get('pregunta');
\`\`\`

### Validar campos del FormArray
\`\`\`typescript
hasError(index: number, field: string): boolean {
  const control = this.getRespuestaGroup(index).get(field);
  return !!(control?.invalid && (control.dirty || control.touched));
}
\`\`\`

### Iterar el FormArray en el template
\`\`\`html
<div *ngFor="let control of respuestas.controls; let i = index">
  <!-- Usar [formGroupName]="i" para vincular -->
</div>
\`\`\`

## 🎨 Personalización de Estilos

### Estados de respuestas
\`\`\`css
.respuesta-item.valid {
  border-color: #4caf50;
  background: #f1f8f4;
}

.respuesta-item.invalid {
  border-color: #f44336;
  background: #fef5f5;
}

.respuesta-item.pristine {
  border-left: 4px solid #9e9e9e;
}

.respuesta-item.dirty {
  border-left: 4px solid #2196f3;
}
\`\`\`

## 📝 Logs en Consola

### Al enviar (válido)
\`\`\`
📋 Encuesta completada:
Datos personales: { nombre: "...", edad: ..., correo: "..." }
Respuestas: [{ pregunta: "...", respuesta: "..." }, ...]
┌─────────┬──────────────────────────────────────┬─────────────────┐
│ (index) │ pregunta                             │ respuesta       │
├─────────┼──────────────────────────────────────┼─────────────────┤
│    0    │ '¿Cuál es tu experiencia con...'    │ 'Tengo 5 años'  │
└─────────┴──────────────────────────────────────┴─────────────────┘
\`\`\`

### Al enviar (inválido)
\`\`\`
🔍 Errores del formulario
  ❌ nombre: { required: true }
  ❌ Respuesta 0 - respuesta: { minlength: { requiredLength: 10, actualLength: 5 } }
  ❌ FormArray respuestas: { minimoRespuestas: { minimo: 2, actual: 1 } }
\`\`\`

## 🏆 Funcionalidades Destacadas

- 🎯 **8 preguntas predefinidas** en el selector
- 📊 **Barra de progreso** en tiempo real
- 🎨 **Animación de entrada** (slideIn) para nuevas respuestas
- 📱 **Diseño responsive** (mobile-first)
- ♿ **Accesibilidad**: Labels, aria-labels, focus states
- 🔢 **Contador de caracteres** en cada respuesta
- 🎭 **4 tipos de modales**: success, error, info, warning
- 🔄 **Reset completo**: Limpia FormArray y recrea 2 respuestas iniciales

## 🐛 Manejo de Errores

### Errores de validación
- Se muestran **debajo de cada campo**
- Se activan al **tocar** o **modificar** el campo
- Se agrupan en **consola** con `console.group()`

### Límites del FormArray
- **Mínimo 1 respuesta**: No permite eliminar si solo queda 1
- **Mínimo 2 respuestas**: Validador personalizado del FormArray
- **Sin máximo**: Puedes agregar tantas respuestas como desees

## 📚 Referencias

- [Angular Reactive Forms](https://angular.dev/guide/forms/reactive-forms)
- [FormArray API](https://angular.dev/api/forms/FormArray)
- [Custom Validators](https://angular.dev/guide/forms/form-validation#custom-validators)

---

**Desarrollado con Angular 20.3.0** 🅰️
