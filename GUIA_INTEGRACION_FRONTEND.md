# 🚀 Guía de Integración y Especificación Lógica para Frontend — Eleo Style

> **Propósito de este documento:** Este archivo contiene toda la especificación técnica, modelos TypeScript, endpoints, reglas de negocio, flujos de usuario y arquitectura de servicios para que cualquier IA o desarrollador frontend construya la aplicación cliente de **Eleo Style** sin ambigüedades.

---

## 📌 1. Visión General y Stack Recomendado

- **Dominio:** Sistema de gestión integral para taller de confección, sastrería y alta costura (*Eleo Style*).
- **Backend Base URL:** `http://localhost:8080` (en Docker/local) o `http://<IP_LOCAL>:8080` (en red local).
- **Formato de datos:** `application/json` con codificación UTF-8.
- **Autenticación:** JSON Web Token (JWT) mediante Header HTTP `Authorization: Bearer <token>`.

---

## 🔐 2. Flujo de Autenticación y Manejo de Sesión

### 2.1 Credenciales por Defecto (Seed Data)
- **Email:** `admin@eleostyle.com`
- **Password:** `Admin123*`

### 2.2 Ciclo de Vida del Token
1. El usuario envía `POST /api/auth/login`.
2. El backend retorna:
   ```json
   {
     "token": "eyJhbGciOiJIUzI1NiIsIn...",
     "tipo": "Bearer",
     "id": 1,
     "nombre": "Administrador Eleo Style",
     "email": "admin@eleostyle.com",
     "rol": "ROLE_ADMIN"
   }
   ```
3. **Frontend Action:** Guardar `token` y los datos del usuario en `localStorage` o `sessionStorage`.
4. **HTTP Interceptor:** En todas las peticiones salientes (excepto `/api/auth/login` y `/health`), inyectar:
   ```http
   Authorization: Bearer <token>
   ```
5. **Manejo de 401 Unauthorized:** Si cualquier petición retorna HTTP 401 (token expirado o inválido), limpiar el almacenamiento local y redirigir automáticamente a `/login`.

---

## 📐 3. Interfaces / Modelos de Datos (TypeScript)

```typescript
// ==========================================
// Tipos Base y Paginación
// ==========================================
export interface PageResponse<T> {
  content: T[];
  pagina: number;
  tamano: number;
  totalElementos: number;
  totalPaginas: number;
  esUltima: boolean;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  errors?: Record<string, string>; // Errores por campo de formulario
}

// ==========================================
// Autenticación y Usuarios
// ==========================================
export type RolUsuario = 'ROLE_ADMIN' | 'ROLE_OPERARIO';

export interface AuthResponse {
  token: string;
  tipo: string;
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface UsuarioDTO {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  createdAt: string;
}

// ==========================================
// Clientes
// ==========================================
export interface ClienteDTO {
  id: number;
  nombre: string;
  telefono: string;
  email: string;
  direccion?: string;
  createdAt: string;
  totalPedidos?: number;
}

export interface ClienteDetalleDTO extends ClienteDTO {
  pedidos: PedidoResumenDTO[];
}

// ==========================================
// Catálogo (Categorías y Tipos de Producto)
// ==========================================
export interface CategoriaDTO {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  totalTiposProducto?: number;
}

export interface TipoProductoDTO {
  id: number;
  nombre: string;
  descripcion?: string;
  categoriaId: number;
  categoriaNombre?: string;
  activo: boolean;
}

// ==========================================
// Medidas y Pedidos
// ==========================================
export type EstadoPedido = 'EN_PROCESO' | 'LISTO_PARA_ENTREGAR' | 'ENTREGADO';

export interface MedidaPedidoDTO {
  id?: number;
  nombreMedida: string; // Ej: "Busto", "Cintura", "Cadera", "Largo Total"
  valor: number;        // Decimal > 0
  unidad: string;       // Ej: "cm", "pulgadas"
}

export interface HistorialEstadoDTO {
  id: number;
  estadoAnterior?: EstadoPedido;
  estadoNuevo: EstadoPedido;
  fechaCambio: string;
  notas?: string;
  usuarioNombre?: string;
}

export interface PedidoResumenDTO {
  id: number;
  codigo: string;             // Formato: PED-YYYY-XXXX (ej: PED-2026-0001)
  clienteId: number;
  clienteNombre: string;
  clienteTelefono: string;
  categoriaNombre: string;
  tipoProductoNombre: string;
  precio: number;
  estado: EstadoPedido;
  fechaInicio: string;        // YYYY-MM-DD
  fechaEntregaEstimada: string;
  fechaEntregaReal?: string;
}

export interface PedidoDetalleDTO extends PedidoResumenDTO {
  categoriaId: number;
  tipoProductoId: number;
  notas?: string;
  medidas: MedidaPedidoDTO[];
  historialEstados: HistorialEstadoDTO[];
  createdAt: string;
}

// ==========================================
// Dashboard y Métricas
// ==========================================
export interface PedidoAlertaDTO {
  id: number;
  codigo: string;
  clienteNombre: string;
  tipoProductoNombre: string;
  fechaEntregaEstimada: string;
  diasDiferencia: number; // Negativo = días de retraso; Positivo = días restantes
}

export interface CategoriaMetricaDTO {
  categoria: string;
  totalPedidos: number;
  porcentaje: number;
}

export interface DashboardResponse {
  totalPedidosEnProceso: number;
  totalPedidosListos: number;
  totalPedidosMes: number;
  ingresosMes: number;
  totalClientes: number;
  pedidosProximosAVencer: PedidoAlertaDTO[];
  pedidosAtrasados: PedidoAlertaDTO[];
  distribucionCategorias: CategoriaMetricaDTO[];
}
```

---

## 🌐 4. Referencia de Servicios API (Endpoints & Payloads)

### 4.1 `authService`
- **Login:** `POST /api/auth/login`
  - Body: `{ email: string, password: string }`
  - Retorna: `AuthResponse`

---

### 4.2 `clienteService`
- **Buscar paginado:** `GET /api/clientes`
  - Query Params: `query` (opcional), `page` (default 0), `size` (default 10)
  - Retorna: `PageResponse<ClienteDTO>`
- **Obtener por ID:** `GET /api/clientes/{id}`
  - Retorna: `ClienteDetalleDTO`
- **Crear:** `POST /api/clientes`
  - Body: `{ nombre: string, telefono: string, email: string, direccion?: string }`
  - Retorna: `ClienteDTO` (HTTP 201)
- **Actualizar:** `PUT /api/clientes/{id}`
  - Body: `{ nombre: string, telefono: string, email: string, direccion?: string }`
  - Retorna: `ClienteDTO`
- **Eliminar:** `DELETE /api/clientes/{id}`
  - Retorna: HTTP 204 No Content

---

### 4.3 `catalogoService`
- **Listar Categorías activas:** `GET /api/categorias` ➔ `CategoriaDTO[]`
- **Crear Categoría:** `POST /api/categorias` ➔ Body: `{ nombre, descripcion }` ➔ `CategoriaDTO`
- **Actualizar Categoría:** `PUT /api/categorias/{id}` ➔ Body: `{ nombre, descripcion }` ➔ `CategoriaDTO`
- **Eliminar Categoría (Soft-delete):** `DELETE /api/categorias/{id}` ➔ HTTP 204
- **Listar Tipos de Producto:** `GET /api/tipos-producto` ➔ `TipoProductoDTO[]`
- **Tipos de Producto por Categoría:** `GET /api/tipos-producto/categoria/{categoriaId}` ➔ `TipoProductoDTO[]`
- **Crear Tipo de Producto:** `POST /api/tipos-producto` ➔ Body: `{ nombre, descripcion, categoriaId }` ➔ `TipoProductoDTO`
- **Actualizar Tipo de Producto:** `PUT /api/tipos-producto/{id}` ➔ Body: `{ nombre, descripcion, categoriaId }` ➔ `TipoProductoDTO`
- **Eliminar Tipo de Producto (Soft-delete):** `DELETE /api/tipos-producto/{id}` ➔ HTTP 204

---

### 4.4 `pedidoService`
- **Búsqueda Avanzada Paginada:** `GET /api/pedidos`
  - Query Params:
    - `query`: Texto para buscar en código (`PED-2026-XXXX`) o nombre de cliente.
    - `estado`: `EN_PROCESO` | `LISTO_PARA_ENTREGAR` | `ENTREGADO` (opcional).
    - `clienteId`: number (opcional).
    - `categoriaId`: number (opcional).
    - `desde`: `YYYY-MM-DD` (filtro por fecha de inicio).
    - `hasta`: `YYYY-MM-DD`.
    - `page`: number (0-indexed).
    - `size`: number (default 10).
    - `sort`: string (ej: `fechaEntregaEstimada,asc` o `createdAt,desc`).
  - Retorna: `PageResponse<PedidoResumenDTO>`
- **Obtener Detalle:** `GET /api/pedidos/{id}` ➔ `PedidoDetalleDTO`
- **Obtener por Código:** `GET /api/pedidos/codigo/{codigo}` ➔ `PedidoDetalleDTO`
- **Crear Pedido:** `POST /api/pedidos`
  - Body:
    ```json
    {
      "clienteId": 1,
      "categoriaId": 2,
      "tipoProductoId": 3,
      "precio": 350000.00,
      "fechaEntregaEstimada": "2026-10-25",
      "notas": "Vestido de gala corte sirena",
      "medidas": [
        { "nombreMedida": "Busto", "valor": 92.5, "unidad": "cm" },
        { "nombreMedida": "Cintura", "valor": 68.0, "unidad": "cm" },
        { "nombreMedida": "Cadera", "valor": 98.0, "unidad": "cm" }
      ]
    }
    ```
  - Retorna: `PedidoDetalleDTO` (HTTP 201)
- **Actualizar Pedido:** `PUT /api/pedidos/{id}`
  - Body: `{ clienteId, categoriaId, tipoProductoId, precio, fechaEntregaEstimada, notas }`
- **Cambiar Estado (Trazabilidad):** `PATCH /api/pedidos/{id}/estado`
  - Body:
    ```json
    {
      "nuevoEstado": "LISTO_PARA_ENTREGAR",
      "notas": "Prenda lista para la prueba final"
    }
    ```
  - Retorna: `PedidoDetalleDTO`
- **Actualizar Medidas:** `POST /api/pedidos/{id}/medidas`
  - Body: `MedidaPedidoDTO[]`
- **Eliminar Pedido:** `DELETE /api/pedidos/{id}` ➔ HTTP 204

---

### 4.5 `dashboardService`
- **Consultar Métricas:** `GET /api/dashboard`
  - Retorna: `DashboardResponse`

---

## 🎨 5. Mapeo de Vistas y Componentes Clave

```text
/ (Redirección a /dashboard si está autenticado, sino a /login)
├── /login                         --> LoginView
├── /dashboard                     --> DashboardView (KPIs, Gráficas, Alertas)
├── /pedidos                       --> PedidosListView (Filtros, Tabla, Paginación)
│   ├── /pedidos/nuevo             --> PedidoCreateWizardView (Formulario + Medidas)
│   └── /pedidos/:id               --> PedidoDetailView (Medidas, Trazabilidad, Acciones)
├── /clientes                      --> ClientesListView (Buscador, Modales CRUD)
│   └── /clientes/:id              --> ClienteDetailView (Historial de pedidos del cliente)
├── /catalogos                     --> CatalogosView (Tabs: Categorías / Tipos de Producto)
└── /usuarios                      --> UsuariosView (Gestión de usuarios y contraseñas)
```

---

## ⚙️ 6. Reglas de Negocio a Implementar en el Frontend

1. **Selector Dependiente (Categoría ➔ Tipo de Producto):**
   - En el formulario de pedidos, al cambiar la `categoría`, se debe limpiar el `tipo de producto` y solicitar `GET /api/tipos-producto/categoria/{categoriaId}` para llenar el selector dependiente.
2. **Máquina de Estados & Botones de Acción:**
   - Si el pedido está en `EN_PROCESO`, mostrar botón de acción: **"Marcar como Listo para Entregar"** (`LISTO_PARA_ENTREGAR`).
   - Si está en `LISTO_PARA_ENTREGAR`, mostrar botón: **"Registrar Entrega al Cliente"** (`ENTREGADO`).
   - Si está en `ENTREGADO`, marcar el pedido como completado e inmutable para cambios de estado.
   - Cada cambio de estado debe abrir un modal solicitando opcionalmente una **nota u observación**.
3. **Formulario Dinámico de Medidas:**
   - Permitir añadir filas dinámicamente (`nombreMedida`, `valor`, `unidad`).
   - Incluir botones de plantilla rápida con medidas comunes para vestidos/sastrería (e.g. *Busto, Cintura, Cadera, Largo Talle, Espalda, Largo Manga*).
4. **Colores y Badges de Estados:**
   - `EN_PROCESO` ➔ Badge Azul / Amarillo (`bg-blue-100 text-blue-800` o `bg-amber-100 text-amber-800`).
   - `LISTO_PARA_ENTREGAR` ➔ Badge Naranja / Púrpura (`bg-purple-100 text-purple-800`).
   - `ENTREGADO` ➔ Badge Verde (`bg-emerald-100 text-emerald-800`).
5. **Validación de Fechas:**
   - La `fechaEntregaEstimada` no puede ser anterior al día actual ni anterior a la `fechaInicio`.

---

## 🚨 7. Manejo Centralizado de Errores en UI

Cuando el backend retorne un error HTTP 400 con el objeto `ErrorResponse`:
1. Si contiene `errors` (mapa clave-valor), vincular cada mensaje de error directamente debajo del input correspondiente en el formulario (e.g. `errors.precio` -> mensaje bajo el campo precio).
2. Si es un error general (mensaje simple), mostrar un **Toast / Notificación flotante** con `message`.
