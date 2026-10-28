# 🧵 Frontend Eleo Style — Atelier de Confección & Sastrería

Aplicación web cliente desarrollada en **React 19 + TypeScript + Vite + Tailwind CSS** para la gestión integral del taller de confección y alta costura **Eleo Style**.

---

## 🚀 Características Implementadas

1. **Autenticación & Seguridad JWT:**
   - Inicio de sesión con tokens Bearer JWT y guardias de ruta (`ROLE_ADMIN` vs `ROLE_OPERARIO`).
   - Interceptores HTTP automáticos con Axios y redirección inmediata en `401 Unauthorized`.
   - Monitor en tiempo real de salud de la API (`/health`).

2. **Dashboard Ejecutivo:**
   - KPIs de producción: Pedidos en proceso, listos, totales del mes, clientes e ingresos mensuales en COP.
   - Alertas visuales destacadas para pedidos atrasados y pedidos próximos a vencer (< 7 días).
   - Métricas y barras de distribución porcentual por categoría de prendas.

3. **Gestión de Pedidos & Máquina de Estados:**
   - Búsqueda multicriterio avanzada, filtros por estado, categoría, rango de fechas y paginación.
   - **Wizard de Creación de Pedido:**
     - Selectores dependientes: selección de categoría carga al instante los modelos/tipos de prendas.
     - Registro rápido de nuevo cliente sin perder el formulario.
     - Formulario dinámico de medidas corporales con plantillas rápidas (*Sastrería Masculina* y *Vestido de Gala*).
   - **Expediente de Pedido:**
     - Trazabilidad y máquina de estados interactiva (`EN_PROCESO` ➔ `LISTO_PARA_ENTREGAR` ➔ `ENTREGADO`) con modal de notas de auditoría.
     - Edición en caliente de medidas corporales.
     - Timeline de auditoría inmutable con registro de usuario y fecha.

4. **Directorio de Clientes:**
   - Listado con búsqueda reactiva por nombre, teléfono o email.
   - Modal de alta y edición con validación de campos.
   - Modal de expediente de cliente con listado de todos sus pedidos históricos y acceso directo.

5. **Catálogo & Modelos:**
   - Gestión con sistema de pestañas para **Categorías** y **Tipos de Prenda**.
   - Borrado lógico con advertencia de cascada para categorías.

6. **Administración de Usuarios (Solo Admin):**
   - Listado de usuarios, asignación de roles (`ROLE_ADMIN` / `ROLE_OPERARIO`), toggle de estado activo/inactivo y reseteo de contraseñas.

---

## 🛠️ Stack Tecnológico

- **Framework:** React 19
- **Lenguaje:** TypeScript 5.7+
- **Bundler:** Vite 6
- **Estilos:** Tailwind CSS con tokens de alta costura (*Obsidian, Gold, Emerald, Charcoal*)
- **Iconos:** Lucide React
- **Cliente HTTP:** Axios
- **Enrutamiento:** React Router v7

---

## 💻 Ejecución Local

### 1. Instalar dependencias
```bash
npm install
```

### 2. Iniciar servidor de desarrollo
```bash
npm run dev
```
La aplicación iniciará en `http://localhost:5173`. El proxy interno de Vite redirigirá las peticiones `/api` y `/health` a `http://localhost:8080`.

### 3. Compilar para producción
```bash
npm run build
```

---

## 🔑 Credenciales por Defecto (Seed Backend)
- **Email:** `admin@eleostyle.com`
- **Contraseña:** `Admin123*`
- **Rol:** `ROLE_ADMIN`
