import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { clienteService } from '../../services/cliente.service';
import { ClienteDTO, ClienteDetalleDTO, ClienteCreateDTO } from '../../models/cliente.model';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { OrderStatusBadge } from '../../components/shared/OrderStatusBadge';
import {
  Users,
  Search,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Scissors,
  ArrowRight
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../../services/api.client';
import { useAuth } from '../../context/AuthContext';

export const ClientesListView: React.FC = () => {
  const navigate = useNavigate();
  const { id: paramId } = useParams<{ id?: string }>();
  const toast = useToast();
  const { isAdmin } = useAuth();

  const [clientes, setClientes] = useState<ClienteDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const size = 10;

  // Create / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClienteDTO | null>(null);
  const [formData, setFormData] = useState<ClienteCreateDTO>({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Detail Modal
  const [selectedDetail, setSelectedDetail] = useState<ClienteDetalleDTO | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  // Delete Modal
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchClientes = useCallback(async () => {
    try {
      console.log('buscando clientes');

      setIsLoading(true);
      const res = await clienteService.getClientes({
        query: query.trim() || undefined,
        page,
        size,
      });
      console.log("respuesta cargando clientes");
      console.log(res);
      setClientes(Array.isArray(res) ? res : res.content || []);
      setTotalPages(1);
      setTotalElements(Array.isArray(res) ? res.length : 0);
    } catch (err) {
      toast.error('Error al cargar clientes', getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [query, page, size, toast]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchClientes();
    }, 300);
    return () => clearTimeout(timeout);
  }, [fetchClientes]);

  // If route has :id param, open client detail directly
  useEffect(() => {
    if (paramId) {
      handleOpenDetail(Number(paramId));
    }
  }, [paramId]);

  const handleOpenCreate = () => {
    setEditingClient(null);
    setFormData({ nombre: '', telefono: '', email: '', direccion: '' });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (client: ClienteDTO) => {
    setEditingClient(client);
    setFormData({
      nombre: client.nombre,
      telefono: client.telefono,
      email: client.email,
      direccion: client.direccion || '',
    });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleOpenDetail = async (clientId: number) => {
    try {
      setIsLoadingDetail(true);
      const res = await clienteService.getClienteById(clientId);
      setSelectedDetail(res);
    } catch (err) {
      toast.error('Error al cargar detalle del cliente', getErrorMessage(err));
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    try {
      setIsSaving(true);
      if (editingClient) {
        await clienteService.updateCliente(editingClient.id, formData);
        toast.success('Cliente actualizado correctamente');
      } else {
        await clienteService.createCliente(formData);
        toast.success('Cliente creado correctamente');
      }
      setIsModalOpen(false);
      fetchClientes();
    } catch (err) {
      const errors = getFieldErrors(err);
      setFieldErrors(errors);
      toast.error('Error al guardar cliente', getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await clienteService.deleteCliente(deletingId);
      toast.success('Cliente eliminado exitosamente');
      setDeletingId(null);
      fetchClientes();
    } catch (err) {
      toast.error('Error al eliminar cliente', getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-100 flex items-center gap-2.5">
            Directorio de <span className="gold-gradient-text font-serif">Clientes</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Gestión de cartera, datos de contacto e historial de pedidos y medidas.
          </p>
        </div>

        <Button
          variant="gold"
          onClick={handleOpenCreate}
          leftIcon={<UserPlus className="w-4 h-4" />}
        >
          Nuevo Cliente
        </Button>
      </div>

      {/* Search Bar */}
      <Card variant="glass" className="p-4">
        <div className="max-w-md">
          <Input
            placeholder="Buscar por nombre, teléfono o email..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </Card>

      {/* Clients Table */}
      <Card variant="glass" className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Buscando clientes en la base de datos..." />
          </div>
        ) : clientes.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No hay clientes registrados"
              description="Comienza registrando a tu primer cliente para asignarle pedidos y medidas."
              action={
                <Button variant="gold" onClick={handleOpenCreate} leftIcon={<UserPlus className="w-4 h-4" />}>
                  Registrar Primer Cliente
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Cliente</th>
                  <th className="py-3.5 px-5">Teléfono</th>
                  <th className="py-3.5 px-5">Correo Electrónico</th>
                  <th className="py-3.5 px-5">Dirección</th>
                  <th className="py-3.5 px-5">Fecha Registro</th>
                  <th className="py-3.5 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {clientes.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => handleOpenDetail(c.id)}
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center">
                          {c.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-100 group-hover:text-amber-400 transition-colors">
                            {c.nombre}
                          </p>
                          <p className="text-[11px] text-slate-400">{c.totalPedidos ?? 0} pedidos</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-amber-400" />
                        <span>{c.telefono}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{c.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-slate-400 text-xs">
                      {c.direccion || <span className="text-slate-600 italic">No registrada</span>}
                    </td>
                    <td className="py-4 px-5 text-slate-400 text-xs">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('es-CO') : '-'}
                    </td>
                    <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetail(c.id)}
                          title="Ver historial de pedidos"
                          className="p-2"
                        >
                          <Eye className="w-4 h-4 text-slate-300" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(c)}
                          title="Editar información"
                          className="p-2"
                        >
                          <Edit2 className="w-4 h-4 text-amber-400" />
                        </Button>
                        {isAdmin && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingId(c.id)}
                            title="Eliminar cliente"
                            className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalElements > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/40 text-xs text-slate-400">
            <div>
              Mostrando <span className="text-slate-200 font-semibold">{clientes.length}</span> de{' '}
              <span className="text-slate-200 font-semibold">{totalElements}</span> clientes
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
              >
                Anterior
              </Button>
              <span className="text-xs font-medium px-2">
                Página {page + 1} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Create / Edit Client Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? 'Editar Información del Cliente' : 'Registrar Nuevo Cliente'}
        description="Información básica de contacto para el atelier"
      >
        <form onSubmit={handleSaveClient} className="space-y-4">
          <Input
            label="Nombre Completo *"
            placeholder="Ej: Carolina Herrera Gómez"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            error={fieldErrors.nombre}
            required
          />
          <Input
            label="Teléfono / WhatsApp *"
            placeholder="Ej: +57 310 1234567"
            value={formData.telefono}
            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
            error={fieldErrors.telefono}
            required
          />
          <Input
            label="Correo Electrónico *"
            type="email"
            placeholder="ejemplo@gmail.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={fieldErrors.email}
            required
          />
          <Input
            label="Dirección de Envío / Domicilio"
            placeholder="Ej: Calle 123 # 45-67, Apto 802"
            value={formData.direccion || ''}
            onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
            error={fieldErrors.direccion}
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
              {editingClient ? 'Guardar Cambios' : 'Registrar Cliente'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Client Detail & Order History Modal */}
      <Modal
        isOpen={selectedDetail !== null}
        onClose={() => {
          setSelectedDetail(null);
          if (paramId) navigate('/clientes');
        }}
        title={`Expediente: ${selectedDetail?.nombre || ''}`}
        description="Historial completo de pedidos realizados por este cliente"
        maxWidth="2xl"
      >
        {isLoadingDetail ? (
          <div className="py-12">
            <LoadingSpinner label="Consultando expediente..." />
          </div>
        ) : selectedDetail ? (
          <div className="space-y-6">
            {/* Contact details mini card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-500 font-semibold uppercase">Teléfono:</span>
                <p className="text-slate-200 font-medium mt-0.5">{selectedDetail.telefono}</p>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase">Email:</span>
                <p className="text-slate-200 font-medium mt-0.5">{selectedDetail.email}</p>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase">Dirección:</span>
                <p className="text-slate-200 font-medium mt-0.5">{selectedDetail.direccion || 'No registrada'}</p>
              </div>
            </div>

            {/* Orders list */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-amber-400" />
                  <span>Historial de Confecciones ({selectedDetail.pedidos?.length || 0})</span>
                </h4>
                <Button
                  variant="gold"
                  size="sm"
                  onClick={() => {
                    setSelectedDetail(null);
                    navigate('/pedidos/nuevo');
                  }}
                  leftIcon={<Scissors className="w-3.5 h-3.5" />}
                >
                  Nuevo Pedido para este Cliente
                </Button>
              </div>

              {(!selectedDetail.pedidos || selectedDetail.pedidos.length === 0) ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-900/40 rounded-xl border border-slate-800">
                  Este cliente aún no registra órdenes de confección.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {selectedDetail.pedidos.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedDetail(null);
                        navigate(`/pedidos/${p.id}`);
                      }}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 transition-all cursor-pointer group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-amber-400 group-hover:underline">
                            {p.codigo}
                          </span>
                          <OrderStatusBadge estado={p.estado} size="sm" />
                        </div>
                        <p className="text-xs text-slate-200 font-medium mt-1">
                          {p.tipoProductoNombre} <span className="text-slate-500 font-normal">({p.categoriaNombre})</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-emerald-400">{formatCurrency(p.precio)}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Entrega: {p.fechaEntregaEstimada}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="¿Eliminar Cliente?"
        message="Se eliminará la información del cliente del sistema. Verifique que no tenga pedidos activos pendientes."
        confirmText="Sí, Eliminar Cliente"
        isLoading={isDeleting}
      />
    </div>
  );
};
