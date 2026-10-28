# 📘 Documentación Técnica Completa — Backend Eleo Style API

API REST para la gestión integral del taller de confección y sastrería **Eleo Style**. Permite administrar clientes, catálogo de prendas, toma de medidas, pedidos personalizados, trazabilidad de estados, auditoría, dashboard de métricas y control de acceso con seguridad JWT.

---

## 📑 Tabla de Contenidos
1. [Arquitectura y Stack Tecnológico](#1-arquitectura-y-stack-tecnológico)
2. [Estructura del Proyecto](#2-estructura-del-proyecto)
3. [Modelo de Datos y Entidades](#3-modelo-de-datos-y-entidades)
4. [Seguridad y Autenticación](#4-seguridad-y-autenticación)
5. [Manejo Global de Errores](#5-manejo-global-de-errores)
6. [Referencia Completa de la API REST](#6-referencia-completa-de-la-api-rest)
   - [Autenticación (`/api/auth`)](#autenticación-apiauth)
   - [Usuarios (`/api/usuarios`)](#usuarios-apiusuarios)
   - [Clientes (`/api/clientes`)](#clientes-apiclientes)
   - [Categorías (`/api/categorias`)](#categorías-apicategorias)
   - [Tipos de Producto (`/api/tipos-producto`)](#tipos-de-producto-apitipos-producto)
   - [Pedidos y Medidas (`/api/pedidos`)](#pedidos-y-medidas-apipedidos)
   - [Dashboard de Métricas (`/api/dashboard`)](#dashboard-de-métricas-apidashboard)
   - [Salud del Sistema (`/health`)](#salud-del-sistema-health)
7. [Reglas de Negocio y Flujos Clave](#7-reglas-de-negocio-y-flujos-clave)
8. [Configuración y Variables de Entorno](#8-configuración-y-variables-de-entorno)
9. [Despliegue y Ejecución con Docker](#9-despliegue-y-ejecución-con-docker)
10. [Pruebas Automatizadas y CI/CD](#10-pruebas-automatizadas-y-cicd)

---

## 1. Arquitectura y Stack Tecnológico

La aplicación está construida bajo una **arquitectura por capas orientada al dominio (Domain-Driven Layered Architecture)**:

```
┌─────────────────────────────────────────────────────────┐
│                   Capa de Presentación                  │
│       Controllers REST + OpenAPI/Swagger + DTOs         │
└───────────────────────────┬─────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    Capa de Seguridad                    │
│    Spring Security + JWT Authentication Filter + BCrypt │
└───────────────────────────┬─────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    Capa de Negocio                      │
│        Services Transaccionales + Validaciones          │
└───────────────────────────┬─────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    Capa de Persistencia                 │
│      Spring Data JPA + Hibernate ORM + PostgreSQL / H2  │
└─────────────────────────────────────────────────────────┘
```

### Tecnologías Principales
- **Lenguaje:** Java 25 (OpenJDK / Eclipse Temurin)
- **Framework:** Spring Boot 4.0.8 / Spring Framework 7
- **Seguridad:** Spring Security 6 + JSON Web Token (jjwt 0.12.6)
- **Persistencia:** Spring Data JPA + Hibernate 7
- **Bases de Datos Soportadas:**
  - **PostgreSQL 16** (Entorno de Desarrollo y Producción)
  - **H2 Database** (Memoria, para tests y pruebas locales rápidas)
- **Validación:** Jakarta Bean Validation (Hibernate Validator)
- **Documentación:** SpringDoc OpenAPI 3 / Swagger UI
- **Containerización:** Docker multi-stage & Docker Compose
- **Testing:** JUnit 5, Mockito, Spring Boot Test, MockMvc

---

## 2. Estructura del Proyecto

```text
com.eleostyle.api/
├── BackendEleoStyleApplication.java   # Clase principal de arranque
├── common/                            # Componentes transversales
│   ├── controller/                    # HealthController
│   ├── dto/                           # PageResponse, ApiResponse genérico
│   └── exception/                     # GlobalExceptionHandler, ResourceNotFoundException, etc.
├── config/                            # OpenApiConfig, DataInitializer, CorsConfig
├── modules/                           # Módulos funcionales del negocio
│   ├── catalogo/                      # Categorías y Tipos de Producto
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── repository/
│   │   └── service/
│   ├── cliente/                       # Gestión de clientes
│   ├── dashboard/                     # KPIs y agregaciones de negocio
│   ├── medida/                        # Registro de medidas corporales por pedido
│   ├── pedido/                        # Pedidos, máquina de estados e historial
│   └── usuario/                       # Gestión de usuarios del sistema
└── security/                          # Seguridad JWT y control de acceso
    ├── controller/                    # AuthController (Login)
    ├── dto/                           # LoginRequest, AuthResponse
    ├── jwt/                           # JwtUtils, JwtAuthenticationFilter, JwtEntryPoint
    └── service/                       # CustomUserDetailsService, UserPrincipal
```

---

## 3. Modelo de Datos y Entidades

### Diagrama Entidad-Relación (ER)

```mermaid
erDiagram
    USUARIO {
        Long id PK
        String nombre
        String email UK
        String password
        String rol
        Boolean activo
        LocalDateTime createdAt
    }

    CLIENTE {
        Long id PK
        String nombre
        String telefono
        String email UK
        String direccion
        LocalDateTime createdAt
    }

    CATEGORIA {
        Long id PK
        String nombre UK
        String descripcion
        Boolean activo
    }

    TIPO_PRODUCTO {
        Long id PK
        String nombre
        String descripcion
        Long categoria_id FK
        Boolean activo
    }

    PEDIDO {
        Long id PK
        String codigo UK
        Long cliente_id FK
        Long categoria_id FK
        Long tipo_producto_id FK
        BigDecimal precio
        String estado
        LocalDate fechaInicio
        LocalDate fechaEntregaEstimada
        LocalDate fechaEntregaReal
        String notas
        LocalDateTime createdAt
    }

    MEDIDA_PEDIDO {
        Long id PK
        Long pedido_id FK
        String nombreMedida
        BigDecimal valor
        String unidad
    }

    HISTORIAL_ESTADO {
        Long id PK
        Long pedido_id FK
        String estadoAnterior
        String estadoNuevo
        LocalDateTime fechaCambio
        String notas
        Long usuario_id FK
    }

    CATEGORIA ||--o{ TIPO_PRODUCTO : "contiene"
    CLIENTE ||--o{ PEDIDO : "solicita"
    CATEGORIA ||--o{ PEDIDO : "clasifica"
    TIPO_PRODUCTO ||--o{ PEDIDO : "especifica"
    PEDIDO ||--o{ MEDIDA_PEDIDO : "incluye"
    PEDIDO ||--o{ HISTORIAL_ESTADO : "registra trazabilidad"
    USUARIO ||--o{ HISTORIAL_ESTADO : "autoriza cambio"
```

### Detalle de Entidades

1. **Usuario (`usuarios`)**:
   - `id` (BIGSERIAL, PK)
   - `nombre` (VARCHAR, no nulo)
   - `email` (VARCHAR, único, no nulo)
   - `password` (VARCHAR, hash BCrypt)
   - `rol` (VARCHAR: `ROLE_ADMIN`, `ROLE_OPERARIO`)
   - `activo` (BOOLEAN, default true)

2. **Cliente (`clientes`)**:
   - `id` (BIGSERIAL, PK)
   - `nombre`, `telefono`, `email` (único), `direccion`, `created_at`.

3. **Categoría (`categorias`)**:
   - `id` (BIGSERIAL, PK), `nombre` (único), `descripcion`, `activo` (Soft-delete).

4. **Tipo de Producto (`tipos_producto`)**:
   - `id` (BIGSERIAL, PK), `nombre`, `descripcion`, `categoria_id` (FK), `activo`.

5. **Pedido (`pedidos`)**:
   - `id` (BIGSERIAL, PK), `codigo` (único, formato `PED-YYYY-XXXX`), `cliente_id` (FK), `categoria_id` (FK), `tipo_producto_id` (FK).
   - `precio` (DECIMAL >= 0), `estado` (`EN_PROCESO`, `LISTO_PARA_ENTREGAR`, `ENTREGADO`).
   - `fecha_inicio`, `fecha_entrega_estimada`, `fecha_entrega_real`, `notas`.

6. **MedidaPedido (`medidas_pedido`)**:
   - `id` (BIGSERIAL, PK), `pedido_id` (FK), `nombre_medida`, `valor` (DECIMAL > 0), `unidad` (e.g. `cm`, `pulgadas`).

7. **HistorialEstado (`historial_estados`)**:
   - `id` (BIGSERIAL, PK), `pedido_id` (FK), `estado_anterior`, `estado_nuevo`, `fecha_cambio`, `notas`, `usuario_id` (FK).

---

## 4. Seguridad y Autenticación

### Mecanismo de Autenticación
- **Esquema:** Bearer Token JWT (RFC 7519).
- **Algoritmo de firma:** HMAC-SHA256 con clave secreta configurable (`JWT_SECRET`).
- **Tiempo de expiración:** Configurable (por defecto 24 horas: `86400000 ms`).
- **Header de autorización en peticiones:**
  ```http
  Authorization: Bearer <token_jwt>
  ```

### Roles y Permisos
- `ROLE_ADMIN`: Acceso total a todas las operaciones CRUD, usuarios, pedidos, catálogos y dashboard.
- `ROLE_OPERARIO`: Rol reservado para consulta de pedidos y actualización de estados.

### Inicialización Automática (`DataInitializer`)
Al iniciar la aplicación por primera vez en una base de datos vacía, se crea automáticamente:
- **Usuario Administrador:**
  - Email: `admin@eleostyle.com`
  - Contraseña: `Admin123*`
  - Rol: `ROLE_ADMIN`
- **Catálogo Inicial Semilla:** Categorías de prendas (Sastrería, Vestidos, Alta Costura) y sus tipos de producto asociados.

---

## 5. Manejo Global de Errores

Todos los errores son interceptados por `GlobalExceptionHandler` y devuelven una estructura unificada:

### Estructura de Respuesta de Error
```json
{
  "timestamp": "2026-10-03T13:30:00.000Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Mensaje descriptivo del error",
  "path": "/api/pedidos",
  "errors": {
    "precio": "El precio debe ser mayor o igual a 0",
    "clienteId": "El cliente es obligatorio"
  }
}
```

### Códigos de Estado Comunes
- `200 OK` / `201 Created`: Operación exitosa.
- `400 Bad Request`: Error de validación de datos o violación de reglas de negocio.
- `401 Unauthorized`: Token JWT ausente, vencido o inválido.
- `403 Forbidden`: El usuario autenticado no posee los permisos necesarios.
- `404 Not Found`: El recurso solicitado no existe.
- `409 Conflict`: Conflicto de unicidad (e.g. email o nombre duplicado).
- `500 Internal Server Error`: Error inesperado del servidor.

---

## 6. Referencia Completa de la API REST

### Autenticación (`/api/auth`)

#### `POST /api/auth/login`
Inicia sesión y obtiene el token JWT.
- **Acceso:** Público
- **Body:**
```json
{
  "email": "admin@eleostyle.com",
  "password": "Admin123*"
}
```
- **Respuesta (`200 OK`):**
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

---

### Usuarios (`/api/usuarios`)
*Requiere `ROLE_ADMIN`*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/usuarios` | Listar todos los usuarios |
| `GET` | `/api/usuarios/{id}` | Obtener usuario por ID |
| `POST` | `/api/usuarios` | Crear un nuevo usuario |
| `PUT` | `/api/usuarios/{id}` | Actualizar datos del usuario |
| `PATCH` | `/api/usuarios/{id}/password` | Cambiar contraseña |
| `PATCH` | `/api/usuarios/{id}/estado` | Activar / Desactivar usuario |
| `DELETE` | `/api/usuarios/{id}` | Eliminar usuario |

---

### Clientes (`/api/clientes`)
*Requiere `ROLE_ADMIN`*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/clientes` | Búsqueda paginada y filtrado (`nombre`, `telefono`, `email`, `page`, `size`) |
| `GET` | `/api/clientes/{id}` | Detalle de un cliente con su historial de pedidos |
| `POST` | `/api/clientes` | Registrar un nuevo cliente |
| `PUT` | `/api/clientes/{id}` | Actualizar información del cliente |
| `DELETE` | `/api/clientes/{id}` | Eliminar cliente |

#### Ejemplo de Creación (`POST /api/clientes`):
```json
{
  "nombre": "María Fernanda Gómez",
  "telefono": "+57 310 1234567",
  "email": "maria.gomez@gmail.com",
  "direccion": "Calle 45 # 12-34, Bogotá"
}
```

---

### Categorías (`/api/categorias`)
*Requiere `ROLE_ADMIN`*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/categorias` | Listar categorías activas |
| `GET` | `/api/categorias/{id}` | Obtener detalle de categoría |
| `POST` | `/api/categorias` | Crear categoría |
| `PUT` | `/api/categorias/{id}` | Actualizar categoría |
| `DELETE` | `/api/categorias/{id}` | Borrado lógico (desactiva en cascada sus tipos de producto) |

---

### Tipos de Producto (`/api/tipos-producto`)
*Requiere `ROLE_ADMIN`*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/tipos-producto` | Listar todos los tipos de producto activos |
| `GET` | `/api/tipos-producto/categoria/{categoriaId}` | Listar tipos de producto por categoría |
| `GET` | `/api/tipos-producto/{id}` | Detalle de un tipo de producto |
| `POST` | `/api/tipos-producto` | Crear tipo de producto asociado a categoría |
| `PUT` | `/api/tipos-producto/{id}` | Actualizar tipo de producto |
| `DELETE` | `/api/tipos-producto/{id}` | Borrado lógico de tipo de producto |

---

### Pedidos y Medidas (`/api/pedidos`)
*Requiere `ROLE_ADMIN`*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/pedidos` | Búsqueda avanzada multicriterio paginada (`estado`, `clienteId`, `categoriaId`, `desde`, `hasta`, `query`, `page`, `size`, `sort`) |
| `GET` | `/api/pedidos/{id}` | Detalle completo de pedido, medidas e historial de estados |
| `GET` | `/api/pedidos/codigo/{codigo}` | Buscar pedido por su código (ej: `PED-2026-0001`) |
| `POST` | `/api/pedidos` | Crear pedido con medidas iniciales |
| `PUT` | `/api/pedidos/{id}` | Actualizar datos del pedido |
| `PATCH` | `/api/pedidos/{id}/estado` | Cambiar estado del pedido y registrar trazabilidad |
| `POST` | `/api/pedidos/{id}/medidas` | Añadir o actualizar medidas del pedido |
| `DELETE` | `/api/pedidos/{id}` | Eliminar pedido |

#### Ejemplo de Creación de Pedido (`POST /api/pedidos`):
```json
{
  "clienteId": 1,
  "categoriaId": 2,
  "tipoProductoId": 3,
  "precio": 350000.00,
  "fechaEntregaEstimada": "2026-10-25",
  "notas": "Vestido de gala azul noche con corte sirena",
  "medidas": [
    { "nombreMedida": "Busto", "valor": 92.5, "unidad": "cm" },
    { "nombreMedida": "Cintura", "valor": 68.0, "unidad": "cm" },
    { "nombreMedida": "Cadera", "valor": 98.0, "unidad": "cm" },
    { "nombreMedida": "Largo Total", "valor": 145.0, "unidad": "cm" }
  ]
}
```

#### Ejemplo de Cambio de Estado (`PATCH /api/pedidos/1/estado`):
```json
{
  "nuevoEstado": "LISTO_PARA_ENTREGAR",
  "notas": "Prenda planchada y empaquetada lista para entrega"
}
```

---

### Dashboard de Métricas (`/api/dashboard`)
*Requiere `ROLE_ADMIN`*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/dashboard` | Retorna resumen ejecutivo con KPIs, alertas y estadísticas |

#### Respuesta de Ejemplo:
```json
{
  "totalPedidosEnProceso": 12,
  "totalPedidosListos": 5,
  "totalPedidosMes": 28,
  "ingresosMes": 9850000.00,
  "totalClientes": 84,
  "pedidosProximosAVencer": [
    {
      "id": 15,
      "codigo": "PED-2026-0015",
      "clienteNombre": "Carolina Herrera",
      "fechaEntregaEstimada": "2026-10-06",
      "diasRestantes": 3
    }
  ],
  "pedidosAtrasados": [],
  "distribucionCategorias": [
    { "categoria": "Sastrería", "totalPedidos": 14, "porcentaje": 50.0 },
    { "categoria": "Vestidos", "totalPedidos": 10, "porcentaje": 35.7 },
    { "categoria": "Alta Costura", "totalPedidos": 4, "porcentaje": 14.3 }
  ]
}
```

---

### Salud del Sistema (`/health`)
*Público*

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/health` | Chequeo rápido de estado del servicio (`{"status": "UP"}`) |

---

## 7. Reglas de Negocio y Flujos Clave

1. **Máquina de Estados de Pedidos:**
   ```
   [CREACIÓN] ──> EN_PROCESO ──> LISTO_PARA_ENTREGAR ──> ENTREGADO
   ```
   - Al crearse, todo pedido inicia obligatoriamente en `EN_PROCESO`.
   - Cuando pasa a `ENTREGADO`, el sistema registra automáticamente la `fechaEntregaReal`.
   - Cada transición crea un registro inmutable en `HistorialEstado` vinculado al usuario logueado.

2. **Generación Determinista de Códigos de Pedido:**
   - Formato: `PED-YYYY-XXXX` (ej. `PED-2026-0001`).
   - El consecutivo es anual y secuencial garantizado sin colisiones.

3. **Validaciones Temporales y Financieras:**
   - La fecha estimada de entrega debe ser igual o posterior a la fecha de inicio.
   - El precio del pedido debe ser un valor decimal mayor o igual a cero (`>= 0.00`).
   - Las medidas corporales deben ser valores positivos (`> 0`).

4. **Borrado Lógico y Cascadas:**
   - Al desactivar una `Categoría`, todos sus `Tipos de Producto` asociados se desactivan de forma automática para mantener la integridad referencial histórica.

---

## 8. Configuración y Variables de Entorno

### Tabla de Variables de Entorno

| Variable | Descripción | Valor por Defecto |
|---|---|---|
| `PORT` | Puerto de escucha del servidor | `8080` |
| `SPRING_PROFILES_ACTIVE` | Perfil activo (`dev`, `prod`, `local`) | `dev` |
| `DB_HOST` | Host de la base de datos PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `DB_NAME` | Nombre de la base de datos | `eleo_style_db` |
| `DB_USER` | Usuario de PostgreSQL | `postgres` |
| `DB_PASSWORD` | Contraseña de PostgreSQL | `postgres` |
| `JWT_SECRET` | Clave secreta HMAC-SHA256 (32+ caracteres) | *(Clave por defecto de desarrollo)* |
| `JWT_EXPIRATION_MS` | Tiempo de vida del token JWT en ms | `86400000` (24 horas) |
| `CORS_ALLOWED_ORIGINS` | Orígenes permitidos separados por coma | `http://localhost:4200,http://localhost:3000` |
| `DEFAULT_ADMIN_NOMBRE` | Nombre del administrador inicial | `Administrador Eleo Style` |
| `DEFAULT_ADMIN_EMAIL` | Email del administrador inicial | `admin@eleostyle.com` |
| `DEFAULT_ADMIN_PASSWORD` | Contraseña del administrador inicial | `Admin123*` |

---

## 9. Despliegue y Ejecución con Docker

### Opción A: Despliegue Completo con Docker Compose (Recomendado)
Levanta la base de datos PostgreSQL 16 y el contenedor del backend con un solo comando:

```powershell
# Levantar en segundo plano
docker compose up --build -d

# Ver logs del backend
docker compose logs -f backend

# Detener los servicios
docker compose down
```

### Opción B: Ejecución Local en Desarrollo (IDE)
1. Iniciar únicamente la base de datos en Docker:
   ```powershell
   docker compose up -d postgres
   ```
2. Ejecutar la aplicación Spring Boot desde IntelliJ IDEA, VS Code o terminal:
   ```powershell
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```

### URLs de Acceso Local
- **API Base:** `http://localhost:8080`
- **Swagger UI (Interactiva):** [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **OpenAPI JSON Spec:** [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

---

## 10. Pruebas Automatizadas y CI/CD

### Ejecutar la Suite de Pruebas
```powershell
./mvnw test
```

### Cobertura de Pruebas
El proyecto cuenta con más de **50 pruebas automatizadas** que cubren:
- **Pruebas Unitarias (Mockito):** Lógica de negocio en `ClienteService`, `CatalogoService`, `PedidoService`, `DashboardService`, `UsuarioService` y `JwtUtils`.
- **Pruebas de Integración (MockMvc):** Validación de contratos HTTP, filtros de seguridad JWT, códigos de respuesta y manejo de excepciones en todos los controladores.

### Pipeline de Integración Continua (GitHub Actions)
Ubicado en `.github/workflows/ci.yml`. Ejecuta automáticamente en cada `push` y `pull_request` a la rama `main`:
1. Configuración de JDK 25.
2. Compilación del proyecto y verificación de sintaxis.
3. Ejecución de la suite completa de pruebas unitarias e integración.
4. Verificación de construcción del paquete final `JAR`.
