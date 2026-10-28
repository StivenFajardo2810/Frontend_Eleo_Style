import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pedidoService } from '../../services/pedido.service';
import {
  PedidoDetalleDTO,
  EstadoPedido,
  MedidaPedidoDTO
} from '../../models/pedido.model';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { OrderStatusBadge } from '../../components/shared/OrderStatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  ArrowLeft,
  Scissors,
  User,
  Calendar,
  DollarSign,
  Ruler,
  History,
  Sparkles,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Plus,
  Trash2,
  FileEdit
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api.client';

export const PedidoDetailView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [pedido, setPedido] = useState<PedidoDetalleDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // State Transition Modal
  const [isStateModalOpen, setIsStateModalOpen] = useState(false);
  const [nextEstado, setNextEstado] = useState<EstadoPedido | null>(null);
  const [estadoNotas, setEstadoNotas] = useState('');
  const [isUpdatingState, setIsUpdatingState] = useState(false);

  // Measurements Modal
  const [isMedidasModalOpen, setIsMedidasModalOpen] = useState(false);
  const [medidasTemp, setMedidasTemp] = useState<MedidaPedidoDTO[]>([]);
  const [isSavingMedidas, setIsSavingMedidas] = useState(false);

  const fetchPedido = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const data = await pedidoService.getPedidoById(Number(id));
      setPedido(data);
    } catch (err) {
      toast.error('Error al cargar pedido', getErrorMessage(err));
      navigate('/pedidos');
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    fetchPedido();
  }, [fetchPedido]);

  // Open State modal
  const handleOpenStateModal = (targetState: EstadoPedido) => {
    setNextEstado(targetState);
    setEstadoNotas('');
    setIsStateModalOpen(true);
  };

  const handleConfirmStateChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pedido || !nextEstado) return;

    try {
      setIsUpdatingState(true);
      const updated = await pedidoService.updateEstado(pedido.id, {
        nuevoEstado: nextEstado,
        notas: estadoNotas.trim() || undefined,
      });
      setPedido(updated);
      toast.success('Estado del pedido actualizado exitosamente');
      setIsStateModalOpen(false);
    } catch (err) {
      toast.error('Error al cambiar estado', getErrorMessage(err));
    } finally {
      setIsUpdatingState(false);
    }
  };

  // Open Edit Measurements modal
  const handleOpenMedidasModal = () => {
    if (!pedido) return;
    setMedidasTemp([...pedido.medidas]);
    setIsMedidasModalOpen(true);
  };

  const handleSaveMedidas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pedido) return;

    try {
      setIsSavingMedidas(true);
      const valid = medidasTemp.filter((m) => m.nombreMedida.trim() && m.valor > 0);
      const updatedMedidas = await pedidoService.updateMedidas(pedido.id, valid);
      setPedido({ ...pedido, medidas: updatedMedidas });
      toast.success('Medidas actualizadas correctamente');
      setIsMedidasModalOpen(false);
    } catch (err) {
      toast.error('Error al guardar medidas', getErrorMessage(err));
    } finally {
      setIsSavingMedidas(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (isLoading || !pedido) {
    return <LoadingSpinner label="Consultando expediente de la prenda..." />;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/pedidos')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold font-mono text-amber-400">
                {pedido.codigo}
              </h1>
              <OrderStatusBadge estado={pedido.estado} />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Orden registrada el {pedido.createdAt ? new Date(pedido.createdAt).toLocaleDateString('es-CO') : pedido.fechaInicio}
            </p>
          </div>
        </div>

        {/* State Machine Transition Actions */}
        <div className="flex items-center gap-2">
          {pedido.estado === 'EN_PROCESO' && (
            <Button
              variant="gold"
              onClick={() => handleOpenStateModal('LISTO_PARA_ENTREGAR')}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Marcar Listo para Entrega
            </Button>
          )}

          {pedido.estado === 'LISTO_PARA_ENTREGAR' && (
            <Button
              variant="primary"
              className="bg-emerald-600 hover:bg-emerald-500 text-white"
              onClick={() => handleOpenStateModal('ENTREGADO')}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Registrar Entrega al Cliente
            </Button>
          )}

          {pedido.estado === 'ENTREGADO' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Confección Completada y Entregada</span>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Client & Garment Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client Card */}
        <Card variant="glass">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <User className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">Datos del Cliente</CardTitle>
                <CardDescription>Información de contacto</CardDescription>
              </div>
            </div>
          </CardHeader>

          <div className="space-y-3.5 text-sm">
            <div>
              <p className="text-xs text-slate-400 font-medium">Nombre Completo</p>
              <p className="text-base font-bold text-slate-100">{pedido.clienteNombre}</p>
            </div>

            <div className="flex items-center gap-2 text-slate-300">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{pedido.clienteTelefono || 'No registrado'}</span>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/clientes/${pedido.clienteId}`)}
              >
                Ver Perfil e Historial del Cliente
              </Button>
            </div>
          </div>
        </Card>

        {/* Garment Details Card */}
        <Card variant="glass" className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">Especificación de Prenda & Fechas</CardTitle>
                <CardDescription>Categoría, modelo cotizado y cronograma</CardDescription>
              </div>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <p className="text-xs text-slate-400 font-medium">Prenda / Modelo</p>
              <p className="text-base font-bold text-slate-100 mt-0.5">{pedido.tipoProductoNombre}</p>
              <p className="text-xs text-amber-400/90">{pedido.categoriaNombre}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <p className="text-xs text-slate-400 font-medium">Precio Total</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">{formatCurrency(pedido.precio)}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <p className="text-xs text-slate-400 font-medium">Fecha Estimada</p>
              <p className="text-base font-bold text-slate-100 mt-0.5">{pedido.fechaEstimadaEntrega}</p>
              <p className="text-xs text-slate-500">Iniciado: {pedido.fechaInicio}</p>
            </div>

            {pedido.fechaEntregaReal && (
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 sm:col-span-2 lg:col-span-3">
                <p className="text-xs text-emerald-300 font-medium">Fecha de Entrega Real Efectiva</p>
                <p className="text-base font-bold text-emerald-200 mt-0.5">{pedido.fechaEntregaReal}</p>
              </div>
            )}

            {pedido.notas && (
              <div className="sm:col-span-2 lg:col-span-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <p className="text-xs text-slate-400 font-medium mb-1">Notas de Diseño y Confección:</p>
                <p className="text-xs text-slate-200 leading-relaxed">{pedido.notas}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Body Measurements Section */}
      <Card variant="glass">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base">Medidas Corporales de la Orden</CardTitle>
              <CardDescription>Dimensiones registradas para el corte y confección</CardDescription>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenMedidasModal}
            leftIcon={<FileEdit className="w-3.5 h-3.5 text-amber-400" />}
          >
            Editar Medidas
          </Button>
        </CardHeader>

        {pedido.medidas.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No se han registrado medidas corporales para este pedido.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {pedido.medidas.map((m) => (
              <div
                key={m.id || m.nombreMedida}
                className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
              >
                <span className="text-xs font-semibold text-slate-300">{m.nombreMedida}</span>
                <span className="text-sm font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                  {m.valor} {m.unidad}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* State Machine History & Traceability Timeline */}
      <Card variant="glass">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base">Trazabilidad & Auditoría de Estados</CardTitle>
              <CardDescription>Historial cronológico de cambios de estado</CardDescription>
            </div>
          </div>
        </CardHeader>

        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {(pedido.historialEstados || []).map((h, idx) => (
            <div key={h.id || idx} className="relative flex items-start gap-4">
              <div className="absolute -left-6 sm:-left-8 top-1 w-3 h-3 rounded-full bg-amber-500 ring-4 ring-slate-900" />
              <div className="flex-1 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-2">
                    <OrderStatusBadge estado={h.estadoNuevo} size="sm" />
                    {h.estadoAnterior && (
                      <span className="text-xs text-slate-500">
                        (desde {h.estadoAnterior.replace(/_/g, ' ')})
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {new Date(h.fechaCambio).toLocaleString('es-CO')}
                  </span>
                </div>
                {h.notas && <p className="text-xs text-slate-300 italic mb-2">"{h.notas}"</p>}
                <p className="text-[10px] text-slate-500">
                  Autorizado por: <span className="text-slate-300">{h.usuarioNombre || 'Sistema'}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* State Change Confirmation Modal */}
      <Modal
        isOpen={isStateModalOpen}
        onClose={() => setIsStateModalOpen(false)}
        title="Cambio de Estado de Producción"
        description={`Transición hacia: ${nextEstado?.replace(/_/g, ' ')}`}
      >
        <form onSubmit={handleConfirmStateChange} className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Esta acción registrará un evento inmutable en el historial de trazabilidad del taller asociado a su usuario.
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Observaciones / Notas del Cambio (Opcional)
            </label>
            <textarea
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Ej: Prenda planchada, prueba de talle realizada satisfactoriamente..."
              value={estadoNotas}
              onChange={(e) => setEstadoNotas(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsStateModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isUpdatingState}
            >
              Confirmar Cambio de Estado
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Measurements Modal */}
      <Modal
        isOpen={isMedidasModalOpen}
        onClose={() => setIsMedidasModalOpen(false)}
        title="Modificar Medidas del Pedido"
        description="Ajusta o añade nuevas medidas tomadas al cliente"
        maxWidth="2xl"
      >
        <form onSubmit={handleSaveMedidas} className="space-y-4">
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {medidasTemp.map((m, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="flex-1">
                  <Input
                    placeholder="Medida"
                    value={m.nombreMedida}
                    onChange={(e) => {
                      const copy = [...medidasTemp];
                      copy[idx].nombreMedida = e.target.value;
                      setMedidasTemp(copy);
                    }}
                    required
                  />
                </div>
                <div className="w-28">
                  <Input
                    type="number"
                    step="0.5"
                    value={m.valor || ''}
                    onChange={(e) => {
                      const copy = [...medidasTemp];
                      copy[idx].valor = Number(e.target.value);
                      setMedidasTemp(copy);
                    }}
                    required
                  />
                </div>
                <div className="w-24">
                  <Select
                    value={m.unidad}
                    onChange={(e) => {
                      const copy = [...medidasTemp];
                      copy[idx].unidad = e.target.value;
                      setMedidasTemp(copy);
                    }}
                    options={[
                      { value: 'cm', label: 'cm' },
                      { value: 'pulgadas', label: 'in' },
                    ]}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMedidasTemp(medidasTemp.filter((_, i) => i !== idx))}
                  className="p-2 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMedidasTemp([...medidasTemp, { nombreMedida: '', valor: 0, unidad: 'cm' }])}
            leftIcon={<Plus className="w-4 h-4" />}
            className="w-full border-dashed"
          >
            Añadir Fila de Medida
          </Button>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsMedidasModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isSavingMedidas}
            >
              Guardar Medidas
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
