export interface PedidoAlertaDTO {
  id: number;
  codigo: string;
  clienteNombre: string;
  tipoProductoNombre: string;
  fechaEntregaEstimada: string;
  diasDiferencia: number; // Negativo = días de retraso; Positivo = días restantes
}

export interface CategoriaMetricaDTO {
  categoria: string;
  totalPedidos: number;
  porcentaje: number;
}

export interface DashboardResponse {
  totalPedidosEnProceso: number;
  totalPedidosListos: number;
  totalPedidosMes: number;
  ingresosMes: number;
  totalClientes: number;
  pedidosProximosAVencer: PedidoAlertaDTO[];
  pedidosAtrasados: PedidoAlertaDTO[];
  distribucionCategorias: CategoriaMetricaDTO[];
}
