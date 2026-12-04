import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AppLayout } from '../components/layout/AppLayout';
import { LoginView } from '../views/auth/LoginView';
import { DashboardView } from '../views/dashboard/DashboardView';
import { PedidosListView } from '../views/pedidos/PedidosListView';
import { PedidoCreateWizard } from '../views/pedidos/PedidoCreateWizard';
import { PedidoDetailView } from '../views/pedidos/PedidoDetailView';
import { ClientesListView } from '../views/clientes/ClientesListView';
import { CatalogosView } from '../views/catalogos/CatalogosView';
import { UsuariosView } from '../views/usuarios/UsuariosView';
import { NotFoundView } from '../views/error/NotFoundView';
import { SeguimientoPedidosView } from '../views/tracking/SeguimientoPedidosView';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginView />} />
      <Route path="/seguimiento" element={<SeguimientoPedidosView />} />
      <Route path="/consulta-pedidos" element={<SeguimientoPedidosView />} />

      {/* Protected Routes inside AppLayout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardView />} />
        <Route path="pedidos" element={<PedidosListView />} />
        <Route path="pedidos/nuevo" element={<PedidoCreateWizard />} />
        <Route path="pedidos/:id" element={<PedidoDetailView />} />
        <Route path="clientes" element={<ClientesListView />} />
        <Route path="clientes/:id" element={<ClientesListView />} />
        <Route path="catalogos" element={<CatalogosView />} />
        <Route
          path="usuarios"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <UsuariosView />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundView />} />
    </Routes>
  );
};
