import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { pedidoService } from '../../services/pedido.service';
import { catalogoService } from '../../services/catalogo.service';
import { PedidoResumenDTO, EstadoPedido } from '../../models/pedido.model';
import { CategoriaDTO } from '../../models/catalogo.model';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { OrderStatusBadge } from '../../components/shared/OrderStatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import {
  Search,
  PlusCircle,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FilterX,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api.client';
import { useAuth } from '../../context/AuthContext';

export const PedidosListView: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { isAdmin } = useAuth();

  // Data states
  const [pedidos, setPedidos] = useState<PedidoResumenDTO[]>([]);
  const [categorias, setCategorias] = useState<CategoriaDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pagination states
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const size = 10;

  // Filter states
  const [query, setQuery] = useState('');
  const [selectedEstado, setSelectedEstado] = useState<EstadoPedido | ''>('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  // Delete modal state
  const [deletingPedidoId, setDeletingPedidoId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await catalogoService.getCategorias();
        setCategorias(res);
      } catch (err) {
        console.error('Error fetching categorias', err);
      }
    };
    fetchCats();
  }, []);

  const fetchPedidos = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await pedidoService.getPedidos({
        query: query.trim() || undefined,
        estado: (selectedEstado as EstadoPedido) || undefined,
        categoriaId: selectedCategoria ? Number(selectedCategoria) : undefined,
        desde: desde || undefined,
        hasta: hasta || undefined,
        page,
        size,
        sort: 'fechaCreacion,desc',
      });
      setPedidos(res.content || []);
      setTotalPages(res.totalPaginas || 1);
      setTotalElements(res.totalElementos || 0);
    } catch (err) {
      toast.error('Error al cargar pedidos', getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [query, selectedEstado, selectedCategoria, desde, hasta, page, size]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchPedidos();
    }, 300);
    return () => clearTimeout(timeout);
  }, [fetchPedidos]);

  const handleResetFilters = () => {
    setQuery('');
    setSelectedEstado('');
    setSelectedCategoria('');
    setDesde('');
    setHasta('');
    setPage(0);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingPedidoId) return;
    try {
      setIsDeleting(true);
      await pedidoService.deletePedido(deletingPedidoId);
      toast.success('Pedido eliminado exitosamente');
      setDeletingPedidoId(null);
      fetchPedidos();
    } catch (err) {
      toast.error('Error al eliminar pedido', getErrorMessage(err));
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
            Gestión de <span className="gold-gradient-text font-serif">Pedidos</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Control de órdenes de confección, medidas, trazabilidad y estado de producción.
          </p>
        </div>

        <Button
          variant="gold"
          onClick={() => navigate('/pedidos/nuevo')}
          leftIcon={<PlusCircle className="w-4 h-4" />}
        >
          Nuevo Pedido
        </Button>
      </div>

      {/* Filter Bar */}
      <Card variant="glass" className="p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Query search */}
          <div className="lg:col-span-2">
            <Input
              placeholder="Buscar por código (PED-...) o cliente..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          {/* Estado filter */}
          <div>
            <Select
              value={selectedEstado}
              onChange={(e) => {
                setSelectedEstado(e.target.value as EstadoPedido | '');
                setPage(0);
              }}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'EN_PROCESO', label: 'En Proceso' },
                { value: 'LISTO_PARA_ENTREGAR', label: 'Listo para Entrega' },
                { value: 'ENTREGADO', label: 'Entregado' },
              ]}
            />
          </div>

          {/* Categoria filter */}
          <div>
            <Select
              value={selectedCategoria}
              onChange={(e) => {
                setSelectedCategoria(e.target.value);
                setPage(0);
              }}
              options={[
                { value: '', label: 'Todas las categorías' },
                ...categorias.map((c) => ({ value: c.id, label: c.nombre })),
              ]}
            />
          </div>

          {/* Reset Filters button */}
          <div className="flex items-end">
            <Button
              variant="outline"
              size="md"
              className="w-full"
              onClick={handleResetFilters}
              leftIcon={<FilterX className="w-4 h-4" />}
            >
              Limpiar
            </Button>
          </div>
        </div>

        {/* Date Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-800">
          <Input
            label="Fecha Inicio Desde"
            type="date"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              setPage(0);
            }}
            leftIcon={<Calendar className="w-3.5 h-3.5" />}
          />
          <Input
            label="Fecha Inicio Hasta"
            type="date"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              setPage(0);
            }}
            leftIcon={<Calendar className="w-3.5 h-3.5" />}
          />
        </div>
      </Card>

      {/* Orders Table */}
      <Card variant="glass" className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Consultando órdenes de confección..." />
          </div>
        ) : pedidos.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No se encontraron pedidos"
              description="No hay pedidos que coincidan con los criterios de búsqueda seleccionados."
              action={
                <Button variant="gold" onClick={() => navigate('/pedidos/nuevo')} leftIcon={<PlusCircle className="w-4 h-4" />}>
                  Crear Primer Pedido
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Código</th>
                  <th className="py-3.5 px-5">Cliente</th>
                  <th className="py-3.5 px-5">Prenda / Categoría</th>
                  <th className="py-3.5 px-5">Precio</th>
                  <th className="py-3.5 px-5">Estado</th>
                  <th className="py-3.5 px-5">Entrega Estimada</th>
                  <th className="py-3.5 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {pedidos.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/pedidos/${p.id}`)}
                  >
                    <td className="py-4 px-5">
                      <span className="font-mono font-bold text-amber-400 group-hover:underline">
                        {p.codigo}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-semibold text-slate-200">{p.clienteNombre}</p>
                      <p className="text-xs text-slate-400">{p.clienteTelefono}</p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-slate-200">{p.tipoProductoNombre}</p>
                      <p className="text-xs text-amber-400/80">{p.categoriaNombre}</p>
                    </td>
                    <td className="py-4 px-5 font-semibold text-emerald-400">
                      {formatCurrency(p.precio)}
                    </td>
                    <td className="py-4 px-5">
                      <OrderStatusBadge estado={p.estado} size="sm" />
                    </td>
                    <td className="py-4 px-5">
                      <p className="text-xs font-medium text-slate-300">{p.fechaEstimadaEntrega}</p>
                      <p className="text-[10px] text-slate-500">Iniciado: {p.fechaInicio}</p>
                    </td>
                    <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/pedidos/${p.id}`)}
                          title="Ver detalle completo"
                          className="p-2"
                        >
                          <Eye className="w-4 h-4 text-slate-300" />
                        </Button>
                        {isAdmin && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingPedidoId(p.id)}
                            title="Eliminar pedido"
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
              Mostrando <span className="text-slate-200 font-semibold">{pedidos.length}</span> de{' '}
              <span className="text-slate-200 font-semibold">{totalElements}</span> pedidos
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

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={deletingPedidoId !== null}
        onClose={() => setDeletingPedidoId(null)}
        onConfirm={handleDeleteConfirm}
        title="¿Eliminar Pedido?"
        message="Esta acción eliminará permanentemente la orden de confección, sus medidas tomadas y el historial de trazabilidad. Esta acción no se puede deshacer."
        confirmText="Sí, Eliminar Pedido"
        isLoading={isDeleting}
      />
    </div>
  );
};
