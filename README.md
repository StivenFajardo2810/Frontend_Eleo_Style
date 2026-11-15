# 🪡 Frontend — Eleo Style (Atelier & Sastrería)

Aplicación web de gestión de alta costura, confección a medida y trazabilidad de pedidos desarrollada en **React 19**, **TypeScript** y **Vite**, estilizada con **Tailwind CSS**.

---

## ⚡ Tecnologías

- **Librería UI:** React 19 + TypeScript
- **Empaquetador & Dev Server:** Vite 6
- **Enrutador:** React Router DOM v7
- **Estilos:** Tailwind CSS 3.4 (con paleta exclusiva Dark & Gold)
- **Gráficas:** Recharts 2.15
- **Iconografía:** Lucide React
- **Cliente HTTP:** Axios 1.7 (con interceptores JWT y gestión de errores)

---

## 🚀 Inicio Rápido

### 1. Requisitos Previos
- [Node.js](https://nodejs.org/) v18 o superior.
- [Backend Eleo Style](https://github.com/StivenFajardo2810/Backend_Eleo_Style) corriendo en `http://localhost:8080`.

### 2. Instalación de Dependencias
```powershell
npm install
```

*(En Windows, si existe algún conflicto de binarios de Rollup):*
```powershell
npm install @rollup/rollup-win32-x64-msvc -D
```

### 3. Iniciar Servidor de Desarrollo
```powershell
npm run dev
```

La aplicación abrirá por defecto en: [http://localhost:5173](http://localhost:5173).

### 4. Compilación para Producción
```powershell
npm run build
```

---

## 🔑 Credenciales de Acceso

Puedes ingresar utilizando cualquiera de los usuarios iniciales provistos por el backend:

- **Administrador General:**
  - **Email:** `admin@eleostyle.com`
  - **Contraseña:** `Admin123*`
  - *(Acceso completo a pedidos, clientes, catálogo y gestión de usuarios).*

- **Operario de Taller:**
  - **Email:** `operario@eleostyle.com`
  - **Contraseña:** `Operario123*`
  - *(Acceso a la gestión operativa de pedidos, medidas y cambios de estado).*

---

## 📁 Documentación de Soporte

- Consulta [FRONTEND_INDEX.md](file:///c:/Users/stive/OneDrive/Documentos/GitHub/Frontend_Eleo_Style/FRONTEND_INDEX.md) para ver la arquitectura completa de carpetas, componentes, hooks y servicios.
- Consulta [DICCIONARIO_DOCUMENTACION.md](file:///c:/Users/stive/OneDrive/Documentos/GitHub/Frontend_Eleo_Style/DICCIONARIO_DOCUMENTACION.md) para el glosario de vistas, diseño y flujos de autenticación.
