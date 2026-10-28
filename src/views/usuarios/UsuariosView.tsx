import React, { useEffect, useState, useCallback } from 'react';
import { usuarioService } from '../../services/usuario.service';
import {
  UsuarioDTO,
  UsuarioCreateDTO,
  UsuarioUpdateDTO,
  PasswordUpdateDTO,
  RolUsuario
} from '../../models/auth.model';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import {
  ShieldAlert,
  UserPlus,
  KeyRound,
  ShieldCheck,
  User,
  Power,
  Trash2,
  Edit2,
  Mail,
  Calendar
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../../services/api.client';
import { useAuth } from '../../context/AuthContext';

export const UsuariosView: React.FC = () => {
  const toast = useToast();
  const { user: currentUser } = useAuth();

  const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create / Edit User Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UsuarioDTO | null>(null);
  const [formData, setFormData] = useState<UsuarioCreateDTO>({
    nombre: '',
    email: '',
    password: '',
    rol: 'ROLE_ADMIN',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Password Reset Modal
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [targetPasswordUser, setTargetPasswordUser] = useState<UsuarioDTO | null>(null);
  const [passwordData, setPasswordData] = useState<PasswordUpdateDTO>({ passwordNueva: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Delete User Modal
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsuarios = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await usuarioService.getUsuarios();
      setUsuarios(res);
    } catch (err) {
      toast.error('Error al cargar usuarios', getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormData({ nombre: '', email: '', password: '', rol: 'ROLE_ADMIN' });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: UsuarioDTO) => {
    setEditingUser(user);
    setFormData({
      nombre: user.nombre,
      email: user.email,
      password: '',
      rol: user.rol,
    });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleOpenPassword = (user: UsuarioDTO) => {
    setTargetPasswordUser(user);
    setPasswordData({ passwordNueva: '' });
    setIsPasswordModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    try {
      setIsSaving(true);
      if (editingUser) {
        await usuarioService.updateUsuario(editingUser.id, {
          nombre: formData.nombre,
          email: formData.email,
          rol: formData.rol,
        });
        toast.success('Usuario actualizado correctamente');
      } else {
        await usuarioService.createUsuario(formData);
        toast.success('Usuario creado exitosamente');
      }
      setIsModalOpen(false);
      fetchUsuarios();
    } catch (err) {
      const errors = getFieldErrors(err);
      setFieldErrors(errors);
      toast.error('Error al guardar usuario', getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPasswordUser) return;

    try {
      setIsChangingPassword(true);
      await usuarioService.updatePassword(targetPasswordUser.id, passwordData);
      toast.success('Contraseña cambiada exitosamente');
      setIsPasswordModalOpen(false);
    } catch (err) {
      toast.error('Error al actualizar contraseña', getErrorMessage(err));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleToggleEstado = async (id: number) => {
    try {
      await usuarioService.toggleEstado(id);
      toast.success('Estado del usuario actualizado');
      fetchUsuarios();
    } catch (err) {
      toast.error('Error al cambiar estado del usuario', getErrorMessage(err));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await usuarioService.deleteUsuario(deletingId);
      toast.success('Usuario eliminado exitosamente');
      setDeletingId(null);
      fetchUsuarios();
    } catch (err) {
      toast.error('Error al eliminar usuario', getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-100 flex items-center gap-2.5">
            Usuarios & <span className="gold-gradient-text font-serif">Permisos</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Administración de cuentas con acceso al sistema, roles y credenciales de seguridad.
          </p>
        </div>

        <Button
          variant="gold"
          onClick={handleOpenCreate}
          leftIcon={<UserPlus className="w-4 h-4" />}
        >
          Nuevo Usuario
        </Button>
      </div>

      {/* Users Table */}
      <Card variant="glass" className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Consultando usuarios del sistema..." />
          </div>
        ) : usuarios.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No hay usuarios registrados"
              description="Crea cuentas para tus operarios y administradores de taller."
              action={
                <Button variant="gold" onClick={handleOpenCreate} leftIcon={<UserPlus className="w-4 h-4" />}>
                  Crear Primer Usuario
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Usuario</th>
                  <th className="py-3.5 px-5">Correo Electrónico</th>
                  <th className="py-3.5 px-5">Rol Asignado</th>
                  <th className="py-3.5 px-5">Estado</th>
                  <th className="py-3.5 px-5">Fecha Creación</th>
                  <th className="py-3.5 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center">
                          {u.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-100">{u.nombre}</p>
                          {currentUser?.id === u.id && (
                            <span className="text-[10px] text-amber-400 font-mono">(Tu sesión actual)</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{u.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      {u.rol === 'ROLE_ADMIN' ? (
                        <Badge variant="gold" size="sm" className="gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Administrador</span>
                        </Badge>
                      ) : (
                        <Badge variant="sky" size="sm" className="gap-1">
                          <User className="w-3 h-3" />
                          <span>Operario</span>
                        </Badge>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <Badge variant={u.activo ? 'emerald' : 'rose'} size="sm">
                        {u.activo ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td className="py-4 px-5 text-slate-400 text-xs">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('es-CO') : '-'}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenPassword(u)}
                          title="Cambiar contraseña"
                          className="p-2 text-amber-400 hover:text-amber-300"
                        >
                          <KeyRound className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(u)}
                          title="Editar usuario"
                          className="p-2"
                        >
                          <Edit2 className="w-4 h-4 text-slate-300" />
                        </Button>
                        {currentUser?.id !== u.id && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleEstado(u.id)}
                              title={u.activo ? 'Desactivar usuario' : 'Activar usuario'}
                              className={`p-2 ${u.activo ? 'text-amber-400' : 'text-emerald-400'}`}
                            >
                              <Power className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingId(u.id)}
                              title="Eliminar usuario"
                              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create / Edit User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Editar Datos del Usuario' : 'Registrar Nuevo Usuario'}
        description="Gestión de accesos y roles en el sistema"
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <Input
            label="Nombre Completo *"
            placeholder="Ej: Maestro Sastre Juan Carlos"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            error={fieldErrors.nombre}
            required
          />

          <Input
            label="Correo Electrónico *"
            type="email"
            placeholder="usuario@eleostyle.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={fieldErrors.email}
            required
          />

          {!editingUser && (
            <Input
              label="Contraseña Inicial *"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={fieldErrors.password}
              required
            />
          )}

          <Select
            label="Rol en el Sistema *"
            value={formData.rol}
            onChange={(e) => setFormData({ ...formData, rol: e.target.value as RolUsuario })}
            options={[
              { value: 'ROLE_ADMIN', label: 'ROLE_ADMIN — Acceso Total (Dashboard, Catálogos, Pedidos, Usuarios)' },
              { value: 'ROLE_OPERARIO', label: 'ROLE_OPERARIO — Acceso Operativo (Consulta y Actualización de Pedidos)' },
            ]}
          />

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isSaving}
            >
              {editingUser ? 'Guardar Cambios' : 'Registrar Usuario'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title={`Cambiar Contraseña: ${targetPasswordUser?.nombre || ''}`}
        description="Asigna una nueva clave de acceso para este usuario"
      >
        <form onSubmit={handleSavePassword} className="space-y-4">
          <Input
            label="Nueva Contraseña *"
            type="password"
            placeholder="••••••••"
            value={passwordData.passwordNueva}
            onChange={(e) => setPasswordData({ passwordNueva: e.target.value })}
            required
          />

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsPasswordModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isChangingPassword}
            >
              Actualizar Contraseña
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete User */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="¿Eliminar Usuario?"
        message="Esta acción revocará el acceso de este usuario al sistema de manera permanente."
        confirmText="Sí, Eliminar Usuario"
        isLoading={isDeleting}
      />
    </div>
  );
};
