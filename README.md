# Eleo Style — Panel Web de Atelier & Sastrería de Alta Costura

Panel de control para administración de clientes, fichas de patronaje y ciclo de vida de órdenes de confección.

Pensado para modistas, sastres y gestores de taller que necesitan ver en un solo vistazo qué prendas están en confección, cuáles están listas para entrega y cuáles están próximas a vencer, evitando pérdidas de medidas y retrasos en entregas.

---

## Cómo correrlo

```bash
# 1. Clonar el repositorio
git clone https://github.com/StivenFajardo2810/Frontend_Eleo_Style.git && cd Frontend_Eleo_Style

# 2. Instalar dependencias
npm install

# 3. Iniciar el entorno de desarrollo
npm run dev
```

- **Aplicación lista en:** `http://localhost:5173`
- **Backend requerido en:** `http://localhost:8080` ([Repositorio del Backend](https://github.com/StivenFajardo2810/Backend_Eleo_Style))
- **Credenciales para ingresar:**  
  - Administrador: `admin@eleostyle.com` / `Admin123*`  
  - Operario de Taller: `operario@eleostyle.com` / `Operario123*`

---

## Vista previa de la interfaz

```text
┌────────────────────────────────────────────────────────────────────────┐
│  ELEO STYLE — ATELIER & SASTRERÍA                     [API Online]     │
│                                                                        │
│  [Dashboard]          GESTIÓN DE PEDIDOS              [+ Nuevo Pedido] │
│  [Pedidos] ➔          [ Buscar... ] [ Todos los estados ▼ ] [ Limpiar ] │
│  [Clientes]           ------------------------------------------------ │
│  [Catálogo]           PED-0001  María Gómez   Vestido Gala  $450.000   │
│  [Usuarios]           PED-0002  Carlos Pérez  Traje Formal  $580.000   │
└────────────────────────────────────────────────────────────────────────┘
```

- **Dashboard:** Tarjetas de KPI, gráficas de pedidos por categoría y alertas de entrega.
- **Gestión de Pedidos:** Tabla paginada con filtros por estado, fechas, cliente y buscador en tiempo real.
- **Expediente del Pedido:** Ficha técnica con cliente, desglose de medidas corporales (`cm`/`in`) y trazabilidad cronológica de estados.
- **Asistente de Pedidos:** Formulario guiado por pasos para registrar cliente, tipo de prenda y medidas asociadas.
- **Portal Público de Seguimiento (`/seguimiento`):** Ventana adicional para que los clientes consulten el estado de sus pedidos ingresando su número de celular, correo o código, con resumen de perfil, filtros por estado, línea de avance, medidas y trazabilidad.

---

## Decisiones técnicas y arquitectura

- **React 19 + TypeScript + Vite 6:** Vite ofrece arranque y recarga en caliente instantáneos (<300ms) frente a bundlers tradicionales. TypeScript garantiza tipado estricto en los DTOs compartidos con el backend, evitando errores de propiedades indefinidas en tiempo de ejecución.
- **Tailwind CSS con estética Dark & Gold (Glassmorphism):** Un atelier de sastrería requiere transmitir sobriedad y elegancia artesanal. Se evitaron librerías de componentes prediseñados pesadas (como MUI o Bootstrap); en su lugar se crearon componentes atómicos limpios y reutilizables (`Card`, `Button`, `Modal`, `Input`).
- **Axios con Interceptors centralizados:** En lugar de `fetch` disperso, se configuró una instancia central (`api.client.ts`) que adjunta automáticamente el token Bearer JWT en cada solicitud y maneja el cierre de sesión si el token expira (401).
- **Recharts para métricas visuales:** Librería basada en SVG declarativo que permite renderizar la distribución de prendas y categorías sin penalizar el rendimiento ni el peso del paquete.
- **Enrutamiento Protegido (React Router DOM v7):** Control de acceso por roles (`ProtectedRoute`), restringiendo vistas administrativas como la gestión de usuarios exclusivamente a `ROLE_ADMIN`.

---

## Contexto del proyecto

Desarrollado como interfaz visual interactiva dentro de la solución de taller textil Eleo Style, complementando el backend de Spring Boot con una experiencia de usuario ágil y sin fricciones.
