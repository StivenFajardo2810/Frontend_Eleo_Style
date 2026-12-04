import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Phone,
  Mail,
  User,
  Scissors,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Ruler,
  ChevronDown,
  ChevronUp,
  MapPin,
  ArrowLeft,
  PackageCheck,
  Timer
} from 'lucide-react';
import { pedidoService } from '../../services/pedido.service';
import { ConsultaClienteDTO, PedidoSeguimientoDTO, EstadoPedido } from '../../models/pedido.model';
import { getErrorMessage } from '../../services/api.client';

export const SeguimientoPedidosView: React.FC = () => {
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [consultaData, setConsultaData] = useState<ConsultaClienteDTO | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'PENDIENTES' | 'PROXIMOS' | 'LISTOS' | 'ENTREGADOS'>('TODOS');
  const [expandedMedidas, setExpandedMedidas] = useState<Record<number, boolean>>({});
  const [expandedHistorial, setExpandedHistorial] = useState<Record<number, boolean>>({});

  const handleBuscar = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = terminoBusqueda.trim();
    if (!query) {
      setErrorMsg('Por favor ingresa tu número de celular, correo electrónico o código de pedido.');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMsg(null);
      const data = await pedidoService.consultarPedidosPublico(query);
      setConsultaData(data);
    } catch (err: unknown) {
      setConsultaData(null);
      const msg = getErrorMessage(
        err,
        'No pudimos encontrar pedidos asociados a los datos ingresados. Verifica el número o correo.'
      );
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMedidas = (pedidoId: number) => {
    setExpandedMedidas((prev) => ({ ...prev, [pedidoId]: !prev[pedidoId] }));
  };

  const toggleHistorial = (pedidoId: number) => {
    setExpandedHistorial((prev) => ({ ...prev, [pedidoId]: !prev[pedidoId] }));
  };

  const pedidosFiltrados = consultaData?.pedidos.filter((p) => {
    if (filtroEstado === 'TODOS') return true;
    if (filtroEstado === 'PENDIENTES') return p.estado === 'EN_PROCESO';
    if (filtroEstado === 'PROXIMOS') return p.estado === 'EN_PROCESO' && p.proximoATerminar;
    if (filtroEstado === 'LISTOS') return p.estado === 'LISTO_PARA_ENTREGAR';
    if (filtroEstado === 'ENTREGADOS') return p.estado === 'ENTREGADO';
    return true;
  }) || [];

  const renderBadgeEstado = (estado: EstadoPedido, proximoATerminar?: boolean, vencido?: boolean) => {
    if (estado === 'ENTREGADO') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Entregado
        </span>
      );
    }
    if (estado === 'LISTO_PARA_ENTREGAR') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400 animate-pulse">
          <PackageCheck className="w-3.5 h-3.5" />
          Listo para Recoger
        </span>
      );
    }
    if (vencido) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
          <AlertCircle className="w-3.5 h-3.5" />
          Fecha de entrega vencida
        </span>
      );
    }
    if (proximoATerminar) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-300">
          <Timer className="w-3.5 h-3.5" />
          Próximo a terminar
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-amber-300">
        <Clock className="w-3.5 h-3.5" />
        En Confección
      </span>
    );
  };

  const getEtapaProgreso = (estado: EstadoPedido) => {
    switch (estado) {
      case 'EN_PROCESO':
        return 1;
      case 'LISTO_PARA_ENTREGAR':
        return 2;
      case 'ENTREGADO':
        return 3;
      default:
        return 1;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-500/30 selection:text-amber-200 relative pb-16">
      {/* Luces decorativas de fondo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-amber-500/10 via-brand-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Barra de cabecera */}
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950">
              <Sparkles className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold font-serif tracking-wider text-slate-100 flex items-center gap-1.5">
                ELEO <span className="gold-gradient-text font-serif">STYLE</span>
              </h1>
              <p className="text-[10px] text-amber-400/80 uppercase tracking-widest font-semibold">
                Atelier & Sastrería de Alta Costura
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-900 border border-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Acceso Personal</span>
          </Link>
        </div>
      </header>

      {/* Contenedor Principal */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        {/* Sección de Introducción y Búsqueda */}
        <div className="max-w-3xl mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium mb-4">
            <Scissors className="w-3.5 h-3.5" />
            <span>Seguimiento de Confección & Pedidos</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-100 mb-3 tracking-wide">
            Consulta el Estado de tu <span className="gold-gradient-text">Pedido</span>
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Ingresa tu número de celular o correo electrónico registrado al momento de tu orden para consultar el avance de tus prendas en nuestro atelier.
          </p>

          {/* Formulario de búsqueda */}
          <form onSubmit={handleBuscar} className="mt-8">
            <div className="relative flex flex-col sm:flex-row items-stretch gap-2.5 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={terminoBusqueda}
                  onChange={(e) => setTerminoBusqueda(e.target.value)}
                  placeholder="Ej: 3101234567 o cliente@correo.com"
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 transition-all shadow-xl"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Buscando...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Consultar</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Mensaje de Error */}
          {errorMsg && (
            <div className="mt-6 p-4 rounded-2xl bg-rose-950/70 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-center justify-center gap-2.5 max-w-xl mx-auto animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Resultados de la Consulta */}
        {consultaData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Perfil del Cliente */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-700/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <User className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400">
                        Perfil del Cliente
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold font-serif text-slate-100">
                      {consultaData.cliente.nombre}
                    </h3>
                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-2 text-xs text-slate-400">
                      {consultaData.cliente.telefono && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-amber-400/80" />
                          {consultaData.cliente.telefono}
                        </span>
                      )}
                      {consultaData.cliente.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-amber-400/80" />
                          {consultaData.cliente.email}
                        </span>
                      )}
                      {consultaData.cliente.direccion && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-400/80" />
                          {consultaData.cliente.direccion}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Estadísticas Rápidas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="px-4 py-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-center">
                    <p className="text-[11px] text-slate-400 font-medium">Total Pedidos</p>
                    <p className="text-xl font-bold font-serif text-slate-100 mt-0.5">
                      {consultaData.totalPedidos}
                    </p>
                  </div>

                  <div className="px-4 py-3 rounded-2xl bg-amber-950/20 border border-amber-500/20 text-center">
                    <p className="text-[11px] text-amber-300 font-medium">En Confección</p>
                    <p className="text-xl font-bold font-serif text-amber-400 mt-0.5">
                      {consultaData.pendientes}
                    </p>
                  </div>

                  <div className="px-4 py-3 rounded-2xl bg-blue-950/20 border border-blue-500/20 text-center">
                    <p className="text-[11px] text-blue-300 font-medium">Listos para Entrega</p>
                    <p className="text-xl font-bold font-serif text-blue-400 mt-0.5">
                      {consultaData.listosParaEntregar}
                    </p>
                  </div>

                  <div className="px-4 py-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 text-center">
                    <p className="text-[11px] text-emerald-300 font-medium">Entregados</p>
                    <p className="text-xl font-bold font-serif text-emerald-400 mt-0.5">
                      {consultaData.entregados}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Alerta de pedidos listos para recoger */}
            {consultaData.listosParaEntregar > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-950/40 border border-blue-500/30 flex items-start gap-3.5 text-blue-200">
                <PackageCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-blue-300">
                    ¡Tienes {consultaData.listosParaEntregar} pedido(s) listo(s) para retirar!
                  </h4>
                  <p className="text-xs text-blue-200/80 mt-0.5">
                    Tus prendas han sido terminadas y revisadas por nuestros maestros de costura. Puedes acercarte a nuestro taller a recogerlas en nuestros horarios de atención.
                  </p>
                </div>
              </div>
            )}

            {/* Pestañas de Filtrado */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
              <button
                onClick={() => setFiltroEstado('TODOS')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filtroEstado === 'TODOS'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
              >
                Todos ({consultaData.totalPedidos})
              </button>
              <button
                onClick={() => setFiltroEstado('PENDIENTES')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filtroEstado === 'PENDIENTES'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
              >
                En Confección ({consultaData.pendientes})
              </button>
              {consultaData.proximosATerminar > 0 && (
                <button
                  onClick={() => setFiltroEstado('PROXIMOS')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filtroEstado === 'PROXIMOS'
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900 text-amber-400 hover:bg-slate-800'
                    }`}
                >
                  Próximos a Terminar ({consultaData.proximosATerminar})
                </button>
              )}
              <button
                onClick={() => setFiltroEstado('LISTOS')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filtroEstado === 'LISTOS'
                    ? 'bg-blue-500 text-slate-950 shadow-md shadow-blue-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
              >
                Listos para Entrega ({consultaData.listosParaEntregar})
              </button>
              <button
                onClick={() => setFiltroEstado('ENTREGADOS')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filtroEstado === 'ENTREGADOS'
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
              >
                Entregados ({consultaData.entregados})
              </button>
            </div>

            {/* Listado de Pedidos */}
            {pedidosFiltrados.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800/80">
                <Scissors className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h4 className="text-base font-semibold text-slate-300">No hay pedidos en esta sección</h4>
                <p className="text-xs text-slate-500 mt-1">Prueba seleccionando otra pestaña de estado.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {pedidosFiltrados.map((pedido: PedidoSeguimientoDTO) => {
                  const etapa = getEtapaProgreso(pedido.estado);
                  const isMedidasOpen = !!expandedMedidas[pedido.id];
                  const isHistorialOpen = !!expandedHistorial[pedido.id];

                  return (
                    <div
                      key={pedido.id}
                      className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 transition-all shadow-xl space-y-6"
                    >
                      {/* Cabecera del Pedido */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-base font-bold text-amber-400">
                              {pedido.codigo}
                            </span>
                            {renderBadgeEstado(pedido.estado, pedido.proximoATerminar, pedido.vencido)}
                          </div>
                          <h4 className="text-lg font-bold font-serif text-slate-100 mt-1">
                            {pedido.tipoProductoNombre || 'Prenda a Medida'}
                            {pedido.categoriaNombre && (
                              <span className="text-slate-400 text-sm font-normal ml-2">
                                • {pedido.categoriaNombre}
                              </span>
                            )}
                          </h4>
                        </div>

                        {/* Indicador de Entrega */}
                        <div className="text-left sm:text-right">
                          <p className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider">
                            Fecha Estimada de Entrega
                          </p>
                          <p className="text-sm font-bold text-slate-200 flex items-center sm:justify-end gap-1.5 mt-0.5">
                            <Calendar className="w-4 h-4 text-amber-400" />
                            {pedido.fechaEstimadaEntrega || 'Por acordar'}
                          </p>
                          {pedido.estado === 'EN_PROCESO' && pedido.diasRestantes !== null && pedido.diasRestantes !== undefined && (
                            <p
                              className={`text-[11px] mt-0.5 font-medium ${pedido.vencido
                                  ? 'text-rose-400'
                                  : pedido.proximoATerminar
                                    ? 'text-amber-400'
                                    : 'text-slate-400'
                                }`}
                            >
                              {pedido.vencido
                                ? `Venció hace ${Math.abs(pedido.diasRestantes)} día(s)`
                                : pedido.diasRestantes === 0
                                  ? '¡Entrega estimada hoy!'
                                  : `Faltan ${pedido.diasRestantes} día(s)`}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Stepper de Progreso */}
                      <div className="py-2">
                        <p className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider mb-4">
                          Línea de Avance
                        </p>
                        <div className="grid grid-cols-3 gap-2 relative">
                          {/* Paso 1 */}
                          <div className="flex flex-col items-center text-center">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${etapa >= 1
                                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                                  : 'bg-slate-800 text-slate-500'
                                }`}
                            >
                              <Scissors className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-slate-200 mt-2">
                              En Confección
                            </span>
                            <span className="text-[10px] text-slate-400">Patronaje y costura</span>
                          </div>

                          {/* Paso 2 */}
                          <div className="flex flex-col items-center text-center">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${etapa >= 2
                                  ? 'bg-blue-500 text-slate-950 shadow-md shadow-blue-500/20'
                                  : 'bg-slate-800 text-slate-500'
                                }`}
                            >
                              <PackageCheck className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-slate-200 mt-2">
                              Listo para Entrega
                            </span>
                            <span className="text-[10px] text-slate-400">Planchado & acabado</span>
                          </div>

                          {/* Paso 3 */}
                          <div className="flex flex-col items-center text-center">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${etapa >= 3
                                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                                  : 'bg-slate-800 text-slate-500'
                                }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-slate-200 mt-2">
                              Entregado
                            </span>
                            <span className="text-[10px] text-slate-400">Entregado al cliente</span>
                          </div>
                        </div>
                      </div>

                      {/* Descripción y Notas */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-950/40 p-4 rounded-2xl border border-slate-800/60">
                        <div>
                          <p className="text-slate-400 font-semibold mb-1">Detalles de la prenda:</p>
                          <p className="text-slate-300 leading-relaxed">
                            {pedido.descripcion || 'Sin descripción detallada.'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold mb-1">Observaciones del taller:</p>
                          <p className="text-slate-300 leading-relaxed italic">
                            {pedido.notas || 'Sin observaciones registradas por el sastre.'}
                          </p>
                        </div>
                      </div>

                      {/* Desplegables de Medidas e Historial */}
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        {pedido.medidas && pedido.medidas.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleMedidas(pedido.id)}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs text-amber-300 font-medium transition-colors"
                          >
                            <Ruler className="w-3.5 h-3.5" />
                            <span>Ver Medidas Tomadas ({pedido.medidas.length})</span>
                            {isMedidasOpen ? (
                              <ChevronUp className="w-3.5 h-3.5 ml-1" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 ml-1" />
                            )}
                          </button>
                        )}

                        {pedido.historialEstados && pedido.historialEstados.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleHistorial(pedido.id)}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs text-slate-300 font-medium transition-colors"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Trazabilidad ({pedido.historialEstados.length})</span>
                            {isHistorialOpen ? (
                              <ChevronUp className="w-3.5 h-3.5 ml-1" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 ml-1" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* Medidas Acordeón */}
                      {isMedidasOpen && pedido.medidas && (
                        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 animate-in fade-in">
                          <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-3">
                            Medidas Corporales Registradas
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                            {pedido.medidas.map((medida, idx) => (
                              <div
                                key={idx}
                                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                              >
                                <span className="text-slate-400">{medida.nombreMedida}:</span>
                                <span className="font-bold text-slate-200">
                                  {medida.valor} {medida.unidad}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Historial Acordeón */}
                      {isHistorialOpen && pedido.historialEstados && (
                        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 animate-in fade-in space-y-3">
                          <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                            Historial de Estados y Notas
                          </p>
                          <div className="space-y-2.5">
                            {pedido.historialEstados.map((h, i) => (
                              <div
                                key={i}
                                className="flex items-start gap-3 text-xs p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/60"
                              >
                                <div className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                                <div className="flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-slate-200">
                                      {h.estadoNuevo}
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                      {h.fechaCambio ? new Date(h.fechaCambio).toLocaleString() : ''}
                                    </span>
                                  </div>
                                  {h.notas && (
                                    <p className="text-slate-400 mt-1 text-[11px]">{h.notas}</p>
                                  )}
                                  {h.usuarioNombre && (
                                    <p className="text-[10px] text-amber-400/80 mt-0.5">
                                      Registrado por: {h.usuarioNombre}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
