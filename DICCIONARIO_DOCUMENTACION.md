# 📖 Diccionario de Términos y Documentación Técnica — Frontend Eleo Style

Guía conceptual de la arquitectura del frontend de **Eleo Style**, diseñada para que cualquier desarrollador frontend comprenda la estructura de componentes, la gestión del estado, el flujo de autenticación y las reglas de diseño.

---

## 1. 🎨 Sistema de Diseño & Identidad Visual

- **Tema "Atelier & Sastrería de Lujo":**  
  La interfaz utiliza un esquema de diseño oscuro (*Dark Mode*) con contrastes en tonalidades pizarra (`slate-900`/`slate-950`) combinados con acentos en dorado/ámbar (`amber-400`, `amber-500`, degradados dorados `gold-gradient-text`), evocando exclusividad, alta costura y precisión textil.
- **Efecto Vidrio (*Glassmorphism*):**  
  Implementado mediante la variante `variant="glass"` del componente `Card`, que combina fondos translúcidos (`bg-slate-900/60`), desenfoque de fondo (*backdrop blur*) y bordes tenues (`border-slate-800`).
- **Insignias de Estado (*OrderStatusBadge*):**  
  Representaciones visuales del ciclo de vida del pedido:
  - `EN_PROCESO`: Tono ámbar/dorado con icono de reloj.
  - `LISTO_PARA_ENTREGAR`: Tono azul zafiro con icono de chispas/confección lista.
  - `ENTREGADO`: Tono esmeralda con icono de verificación de entrega.

---

## 2. 🔐 Flujo de Autenticación y Sesión

```mermaid
sequenceDiagram
    participant User as Usuario
    participant Login as LoginView
    participant AuthCtx as AuthContext
    participant API as Backend (/api/auth/login)
    participant Storage as localStorage

    User->>Login: Ingresa email y contraseña
    Login->>API: POST /api/auth/login { email, password }
    API-->>Login: 200 OK { token, id, nombre, email, rol }
    Login->>AuthCtx: login(authResponse)
    AuthCtx->>Storage: Guarda 'token' y 'user'
    AuthCtx->>Login: Estado autenticado = true
    Login->>User: Redirige a /dashboard
```

- **`AuthContext`:** Contexto React que almacena en memoria el usuario actual (`user`), el token y expone métodos de acción (`login`, `logout`) junto con banderas de conveniencia como `isAdmin` (evalúa si `rol === 'ROLE_ADMIN'`).
- **`ProtectedRoute`:** Componente de orden superior que intercepta la navegación hacia rutas protegidas. Si el usuario no tiene token, lo redirige automáticamente a `/login`. Si la ruta requiere un rol específico (como `/usuarios` para administradores) y el usuario no lo posee, redirige a `/dashboard`.
- **`api.client.ts`:** Instancia configurada de **Axios** que añade automáticamente el encabezado `Authorization: Bearer <token>` en cada petición saliente mediante un interceptor de solicitudes. En caso de recibir un error `401 Unauthorized`, elimina las credenciales almacenadas y redirige a `/login`.

---

## 3. 🧩 Catálogo de Vistas Principales

| Vista | Archivo | Responsabilidad |
| :--- | :--- | :--- |
| **`LoginView`** | `src/views/auth/LoginView.tsx` | Formulario de autenticación con validaciones y feedback de errores. |
| **`DashboardView`** | `src/views/dashboard/DashboardView.tsx` | Resumen ejecutivo con tarjetas KPI, gráficas de pedidos por categoría (Recharts) y lista de pedidos próximos a vencer. |
| **`PedidosListView`** | `src/views/pedidos/PedidosListView.tsx` | Grilla paginada de pedidos con buscador en tiempo real, filtros de estado, categoría y rango de fechas. |
| **`PedidoCreateWizard`**| `src/views/pedidos/PedidoCreateWizard.tsx`| Asistente por pasos para registrar cliente, prenda cotizada, fechas y tabla dinámica de medidas corporales. |
| **`PedidoDetailView`** | `src/views/pedidos/PedidoDetailView.tsx` | Expediente completo de la prenda: contacto del cliente, cronograma, edición de medidas en modal y línea de tiempo de auditoría. |
| **`ClientesListView`** | `src/views/clientes/ClientesListView.tsx` | Directorio de clientes con buscador por nombre/teléfono y modal de registro/edición. |
| **`CatalogosView`** | `src/views/catalogos/CatalogosView.tsx` | Mantenimiento de categorías y catálogo de modelos de confección. |
| **`UsuariosView`** | `src/views/usuarios/UsuariosView.tsx` | Gestión de cuentas de operarios y administradores, cambio de claves y bloqueo de accesos. |

---

## 4. 📐 Modelos de Datos en TypeScript

- **`PageResponse<T>`:** Modelo estricto de paginación que espera los metadatos en español (`content`, `pagina`, `tamano`, `totalElementos`, `totalPaginas`, `esUltima`), alineado con el backend de Spring Boot.
- **`PedidoResumenDTO`:** Objeto ligero utilizado para renderizar filas de la tabla de pedidos sin sobrecargar la red.
- **`PedidoDetalleDTO`:** Objeto enriquecido que incluye la lista completa de medidas tomadas (`MedidaPedidoDTO[]`) y el historial inmutable de transiciones de estado (`HistorialEstadoDTO[]`).
- **`DashboardResponse`:** Modelo que mapea los contadores analíticos del taller (`totalPedidosEnProceso`, `totalPedidosListos`, `ingresosMes`, `pedidosProximosAVencer`, `distribucionCategorias`).
