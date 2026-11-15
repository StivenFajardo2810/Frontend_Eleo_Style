# 🗺️ Índice Técnico y Mapa de Arquitectura — Frontend Eleo Style

> **Aplicación:** Interfaz de Gestión de Taller & Atelier de Sastrería  
> **Framework:** React 19 + TypeScript + Vite 6  
> **Enrutamiento:** React Router DOM v7  
> **Estilos:** Tailwind CSS + Lucide Icons + Recharts  
> **Consumo HTTP:** Axios (con interceptores JWT)  

---

## 1. 📁 Estructura del Proyecto

```text
Frontend_Eleo_Style/
├── index.html                     # Entrada HTML principal de Vite
├── package.json                   # Dependencias y scripts
├── vite.config.ts                 # Configuración del bundler Vite
├── tailwind.config.js             # Paleta de colores (Gold, Slate, Emerald)
├── tsconfig.json                  # Configuración de TypeScript
├── FRONTEND_INDEX.md              # Este índice técnico
├── DICCIONARIO_DOCUMENTACION.md   # Glosario de vistas, componentes y estados
├── README.md                      # Guía de instalación y ejecución
└── src/
    ├── App.tsx                    # Componente raíz con AuthProvider y ToastProvider
    ├── main.tsx                   # Punto de montaje ReactDOM en `#root`
    ├── index.css                  # Directivas Tailwind y estilos de degradados dorados
    ├── components/                # Componentes reutilizables
    │   ├── layout/                # Estructura visual de la aplicación
    │   │   ├── AppLayout.tsx      # Sidebar, Header y contenedor dinámico
    │   │   ├── ProtectedRoute.tsx # Guard de autenticación y control de roles
    │   │   ├── Sidebar.tsx        # Navegación lateral con menú activo
    │   │   └── Header.tsx         # Barra superior con estado API y datos de sesión
    │   ├── shared/                # Componentes de negocio compartidos
    │   │   ├── ConfirmDialog.tsx  # Modal de confirmación para acciones destructivas
    │   │   └── OrderStatusBadge.tsx # Badges con estilos por estado de producción
    │   └── ui/                    # Componentes atómicos de diseño (UI)
    │       ├── Button.tsx         # Botones con variantes ('gold', 'primary', 'outline', etc.)
    │       ├── Card.tsx           # Contenedor tipo vidrio ('glass') y tarjetas
    │       ├── EmptyState.tsx     # Ilustración y llamada a la acción para listas vacías
    │       ├── Input.tsx          # Inputs accesibles con soporte de iconos y errores
    │       ├── LoadingSpinner.tsx # Indicadores de carga animados
    │       ├── Modal.tsx          # Ventanas modales accesibles con backdrop
    │       └── Select.tsx         # Desplegables estilizados
    ├── context/                   # Gestión de estado global (Context API)
    │   ├── AuthContext.tsx        # Sesión JWT, login, logout y rol del usuario
    │   └── ToastContext.tsx       # Notificaciones flotantes (éxito, error, advertencia)
    ├── models/                    # Definición de tipos e interfaces TypeScript
    │   ├── auth.model.ts          # UsuarioDTO, LoginRequest, AuthResponse, PasswordUpdateDTO
    │   ├── catalogo.model.ts      # CategoriaDTO, TipoProductoDTO
    │   ├── cliente.model.ts       # ClienteDTO, ClienteCreateDTO, ClienteDetalleDTO
    │   ├── common.model.ts        # PageResponse<T>, ErrorResponse
    │   ├── dashboard.model.ts     # DashboardResponse, PedidoAlertaDTO, CategoriaMetricaDTO
    │   └── pedido.model.ts        # PedidoResumenDTO, PedidoDetalleDTO, MedidaPedidoDTO
    ├── routes/
    │   └── AppRoutes.tsx          # Definición de rutas protegidas y públicas
    ├── services/                  # Clientes API con Axios
    │   ├── api.client.ts          # Instancia Axios con interceptor Bearer Token
    │   ├── auth.service.ts        # Login y obtención de credenciales
    │   ├── catalogo.service.ts    # Consulta y mantenimiento de categorías y prendas
    │   ├── cliente.service.ts     # CRUD de clientes
    │   ├── dashboard.service.ts   # Métricas y analítica del taller
    │   ├── pedido.service.ts      # CRUD, paginación, cambio de estado y medidas
    │   └── usuario.service.ts     # Administración de usuarios y contraseñas
    └── views/                     # Pantallas principales del sistema
        ├── auth/
        │   └── LoginView.tsx      # Formulario de inicio de sesión
        ├── catalogos/
        │   └── CatalogosView.tsx  # Gestión de categorías y tipos de producto
        ├── clientes/
        │   └── ClientesListView.tsx # Directorio y creación de clientes
        ├── dashboard/
        │   └── DashboardView.tsx  # Tarjetas de KPI, gráficas y alertas de entrega
        ├── error/
        │   └── NotFoundView.tsx   # Página de error 404
        ├── pedidos/
        │   ├── PedidosListView.tsx    # Listado con filtros, buscador y paginación
        │   ├── PedidoCreateWizard.tsx # Asistente paso a paso para nuevo pedido
        │   └── PedidoDetailView.tsx   # Expediente, medidas corporales y trazabilidad
        └── usuarios/
            └── UsuariosView.tsx   # Gestión de cuentas y asignación de roles
```

---

## 2. 🚦 Matriz de Rutas y Permisos

| Ruta | Componente | Acceso | Propósito |
| :--- | :--- | :--- | :--- |
| `/login` | `LoginView` | Público | Autenticación con email y contraseña |
| `/dashboard` | `DashboardView` | Autenticado | Panel general de métricas e indicadores de taller |
| `/pedidos` | `PedidosListView` | Autenticado | Directorio general de pedidos con filtros |
| `/pedidos/nuevo` | `PedidoCreateWizard` | Autenticado | Registro asistido de nueva orden con medidas |
| `/pedidos/:id` | `PedidoDetailView` | Autenticado | Expediente de confección, medidas y trazabilidad |
| `/clientes` | `ClientesListView` | Autenticado | Directorio y fichas de clientes |
| `/catalogos` | `CatalogosView` | Autenticado | Catálogo de prendas y categorías |
| `/usuarios` | `UsuariosView` | Solo `ROLE_ADMIN` | Gestión de operarios, administradores y claves |
