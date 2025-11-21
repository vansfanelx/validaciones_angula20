# 📦 Gestión de DNIs con localStorage

## Descripción

El validador asíncrono de DNI ahora utiliza **localStorage** para persistir los DNIs registrados entre sesiones del navegador. Esto simula de manera más realista un sistema de verificación de duplicados.

## 🔑 Clave de Almacenamiento

- **Clave:** `registered_dnis`
- **Formato:** Array de strings en JSON
- **Ejemplo:** `["12345678", "87654321", "11111111"]`

## 📋 DNIs Iniciales por Defecto

Al iniciar la aplicación por primera vez, se crean 4 DNIs de prueba:

- `12345678`
- `87654321`
- `11111111`
- `22222222`

**Formato:** 8 dígitos numéricos

## 🛠️ Funciones Disponibles

### `saveDNI(dni: string): void`

Guarda un nuevo DNI en localStorage.

```typescript
import { saveDNI } from './validators/dni-unique.validator';

saveDNI('99999999');
```

### `removeDNI(dni: string): void`

Elimina un DNI específico del localStorage.

```typescript
import { removeDNI } from './validators/dni-unique.validator';

removeDNI('12345678');
```

### `clearAllDNIs(): void`

Limpia todos los DNIs registrados (útil para testing).

```typescript
import { clearAllDNIs } from './validators/dni-unique.validator';

clearAllDNIs();
```

## 🧪 Pruebas desde la Consola del Navegador

Puedes interactuar con localStorage directamente desde la consola del navegador:

### Ver todos los DNIs registrados

```javascript
JSON.parse(localStorage.getItem('registered_dnis'))
```

### Agregar un DNI manualmente

```javascript
const dnis = JSON.parse(localStorage.getItem('registered_dnis') || '[]');
dnis.push('88888888');
localStorage.setItem('registered_dnis', JSON.stringify(dnis));
```

### Eliminar un DNI específico

```javascript
const dnis = JSON.parse(localStorage.getItem('registered_dnis') || '[]');
const filtered = dnis.filter(d => d !== '12345678');
localStorage.setItem('registered_dnis', JSON.stringify(filtered));
```

### Limpiar todos los DNIs

```javascript
localStorage.removeItem('registered_dnis');
```

### Ver todos los datos en localStorage

```javascript
console.table(localStorage);
```

## ✅ Comportamiento de la Validación

1. **Usuario ingresa un DNI** → El validador espera 1 segundo (simula llamada al servidor)
2. **Durante la espera** → Se muestra "Verificando..." con un spinner
3. **DNI existe en localStorage** → Error: "Este DNI ya está registrado"
4. **DNI no existe** → Campo válido ✓
5. **Registro exitoso** → DNI se guarda automáticamente en localStorage

## 🔄 Persistencia

- Los DNIs se mantienen entre sesiones del navegador
- Los datos persisten hasta que se limpien manualmente
- Cada registro exitoso agrega el DNI al localStorage
- No se permiten DNIs duplicados

## 🚀 Ventajas de usar localStorage

✅ Persistencia entre sesiones  
✅ No requiere backend para pruebas  
✅ Simula comportamiento real de base de datos  
✅ Fácil de inspeccionar y debuggear  
✅ Ideal para desarrollo y demostraciones  

## ⚠️ Limitaciones

- Capacidad máxima: ~5-10 MB (varía según navegador)
- Datos en texto plano (no encriptados)
- Específico del dominio y navegador
- No compartido entre pestañas en tiempo real (requiere refresh)

## 🎯 Casos de Uso para Testing

### Caso 1: Probar DNI duplicado
1. Registrar usuario con DNI: `12345678`
2. Error: "Este DNI ya está registrado" ✓

### Caso 2: Probar DNI nuevo
1. Registrar usuario con DNI: `99999999`
2. Validación exitosa → DNI guardado ✓

### Caso 3: Verificar persistencia
1. Registrar usuario con DNI: `55555555`
2. Refrescar la página (F5)
3. Intentar registrar con DNI: `55555555`
4. Error: "Este DNI ya está registrado" ✓

### Caso 4: Limpiar datos de prueba
1. Abrir consola del navegador
2. Ejecutar: `localStorage.removeItem('registered_dnis')`
3. Refrescar la página
4. Los DNIs por defecto se restauran

## 📊 Inspección de Datos

### Chrome DevTools
1. F12 → Application → Local Storage → http://localhost:4200
2. Buscar clave: `registered_dnis`

### Firefox DevTools
1. F12 → Storage → Local Storage → http://localhost:4200
2. Buscar clave: `registered_dnis`

## 🔐 Seguridad

**Nota:** En producción, NUNCA almacenes información sensible en localStorage:
- No guardes contraseñas
- No guardes tokens de autenticación
- No guardes datos personales sensibles

Para este proyecto educativo, solo almacenamos DNIs con propósito de validación de duplicados.
