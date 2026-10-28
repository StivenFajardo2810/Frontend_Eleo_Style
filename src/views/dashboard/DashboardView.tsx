import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../../services/dashboard.service';
import { DashboardResponse } from '../../models/dashboard.model';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Clock,
  Sparkles,
  CalendarCheck2,
  DollarSign,
  Users,
  AlertOctagon,
  AlertTriangle,
  PlusCircle,
  RefreshCw,
  ArrowRight,
  TrendingUp,
  Scissors
} from 'lucide-react';
import { getErrorMessage } from '../../services/api.client';
import { useToast } from '../../context/ToastContext';

export const DashboardView: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchDashboard = async (showToast = false) => {
    try {
      if (showToast) setIsRefreshing(true);
      const res = await dashboardService.getDashboardMetrics();
      setData(res);
      if (showToast) toast.success('Dashboard actualizado con éxito');
    } catch (err) {
      toast.error('Error al cargar dashboard', getErrorMessage(err));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (isLoading) {
    return <LoadingSpinner label="Cargando métricas del taller..." />;
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-100 flex items-center gap-2.5">
            Dashboard del <span className="gold-gradient-text font-serif">Atelier</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Resumen ejecutivo de confecciones activas, métricas financieras y tiempos de entrega.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDashboard(true)}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Actualizar
          </Button>
          <Button
            variant="gold"
            size="sm"
            onClick={() => navigate('/pedidos/nuevo')}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Nuevo Pedido
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* En Proceso */}
        <Card variant="glass" className="p-5 border-amber-500/20 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">En Proceso</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-100 mt-3 font-serif">
            {data?.totalPedidosEnProceso || 0}
          </p>
          <p className="text-[11px] text-amber-400/90 mt-1 font-medium flex items-center gap-1">
            <span>En corte y costura</span>
          </p>
        </Card>

        {/* Listos para Entrega */}
        <Card variant="glass" className="p-5 border-purple-500/20 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Listos Entrega</span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-100 mt-3 font-serif">
            {data?.totalPedidosListos || 0}
          </p>
          <p className="text-[11px] text-purple-400/90 mt-1 font-medium">Prendas finalizadas</p>
        </Card>

        {/* Pedidos del Mes */}
        <Card variant="glass" className="p-5 border-sky-500/20 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pedidos Mes</span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-100 mt-3 font-serif">
            {data?.totalPedidosMes || 0}
          </p>
          <p className="text-[11px] text-sky-400/90 mt-1 font-medium">Confecciones del mes</p>
        </Card>

        {/* Ingresos Mes */}
        <Card variant="glass" className="p-5 border-emerald-500/20 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ingresos Mes</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-3 font-serif truncate">
            {formatCurrency(data?.ingresosMes || 0)}
          </p>
          <p className="text-[11px] text-emerald-400/80 mt-1 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Facturación del mes</span>
          </p>
        </Card>

        {/* Clientes */}
        <Card variant="glass" className="p-5 border-slate-700/60 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clientes</span>
            <div className="p-2.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-100 mt-3 font-serif">
            {data?.totalClientes || 0}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Cartera registrada</p>
        </Card>
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pedidos Atrasados */}
        <Card variant="glass" className="border-rose-500/30 bg-rose-950/20">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base text-rose-300">Pedidos Atrasados</CardTitle>
                <CardDescription>Requieren atención inmediata del taller</CardDescription>
              </div>
            </div>
            <Badge variant="rose">
              {(data?.pedidosAtrasados || []).length} urgentes
            </Badge>
          </CardHeader>

          {(data?.pedidosAtrasados || []).length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 bg-slate-900/30 rounded-xl border border-slate-800/50">
              ✨ ¡Excelente! No hay pedidos con retraso en la fecha de entrega.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data?.pedidosAtrasados.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/pedidos/${item.id}`)}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-rose-500/20 hover:border-rose-500/50 transition-all cursor-pointer group"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-300">{item.codigo}</span>
                      <span className="text-xs text-slate-300 font-medium">{item.clienteNombre}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.tipoProductoNombre}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="rose" size="sm">
                      {Math.abs(item.diasDiferencia)} días atrasado
                    </Badge>
                    <p className="text-[10px] text-slate-400 mt-1">Estimada: {item.fechaEntregaEstimada}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Pedidos Próximos a Vencer */}
        <Card variant="glass" className="border-amber-500/30 bg-amber-950/10">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base text-amber-300">Próximos a Vencer (7 días)</CardTitle>
                <CardDescription>Fechas de entrega cercanas por finalizar</CardDescription>
              </div>
            </div>
            <Badge variant="amber">
              {(data?.pedidosProximosAVencer || []).length} pendientes
            </Badge>
          </CardHeader>

          {(data?.pedidosProximosAVencer || []).length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 bg-slate-900/30 rounded-xl border border-slate-800/50">
              No hay pedidos con fecha de entrega próxima esta semana.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data?.pedidosProximosAVencer.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/pedidos/${item.id}`)}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all cursor-pointer group"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-300">{item.codigo}</span>
                      <span className="text-xs text-slate-200 font-medium">{item.clienteNombre}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.tipoProductoNombre}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="amber" size="sm">
                      {item.diasDiferencia === 0 ? 'Vence hoy' : `${item.diasDiferencia} días restantes`}
                    </Badge>
                    <p className="text-[10px] text-slate-400 mt-1">{item.fechaEntregaEstimada}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Distribution by Category */}
      <Card variant="glass">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base text-slate-100">Distribución de Confecciones por Categoría</CardTitle>
              <CardDescription>Porcentaje de demanda sobre el total de pedidos</CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/pedidos')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Ver todos los pedidos
          </Button>
        </CardHeader>

        {(data?.distribucionCategorias || []).length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No hay información estadística suficiente registrada.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {data?.distribucionCategorias.map((cat) => (
              <div
                key={cat.categoria}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-sm text-slate-200">{cat.categoria}</span>
                  <Badge variant="gold" size="sm">
                    {cat.totalPedidos} pedidos
                  </Badge>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Participación</span>
                    <span className="font-semibold text-amber-400">{cat.porcentaje.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-brand-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(5, cat.porcentaje))}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
