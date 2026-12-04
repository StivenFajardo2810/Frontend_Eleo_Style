export type EstadoPedido = 'EN_PROCESO' | 'LISTO_PARA_ENTREGAR' | 'ENTREGADO';

export interface MedidaPedidoDTO {
  id?: number;
  nombreMedida: string;
  valor: number;
  unidad: string;
}

export interface HistorialEstadoDTO {
  id: number;
  estadoAnterior?: EstadoPedido;
  estadoNuevo: EstadoPedido;
  fechaCambio: string;
  notas?: string;
  usuarioNombre?: string;
}

export interface PedidoResumenDTO {
  id: number;
  codigo: string;
  clienteId: number;
  clienteNombre: string;
  clienteTelefono: string;
  categoriaNombre: string;
  tipoProductoNombre: string;
  precio: number;
  estado: EstadoPedido;
  fechaInicio: string;
  fechaEstimadaEntrega: string;
  fechaEntregaReal?: string;
}

export interface PedidoDetalleDTO extends PedidoResumenDTO {
  categoriaId: number;
  tipoProductoId: number;
  notas?: string;
  medidas: MedidaPedidoDTO[];
  historialEstados: HistorialEstadoDTO[];
  createdAt: string;
}

export interface PedidoCreateDTO {
  clienteId: number;
  categoriaId: number;
  tipoProductoId: number;
  precio: number;
  fechaEstimadaEntrega: string;
  notas?: string;
  medidas: MedidaPedidoDTO[];
}

export interface PedidoUpdateDTO {
  clienteId: number;
  categoriaId: number;
  tipoProductoId: number;
  precio: number;
  fechaEstimadaEntrega: string;
  notas?: string;
}

export interface PedidoEstadoUpdateDTO {
  nuevoEstado: EstadoPedido;
  notas?: string;
}

export interface PedidoSeguimientoDTO {
  id: number;
  codigo: string;
  categoriaNombre?: string;
  tipoProductoNombre?: string;
  fechaInicio: string;
  fechaEstimadaEntrega: string;
  fechaEntregaReal?: string;
  precio: number;
  descripcion?: string;
  estado: EstadoPedido;
  estadoDescripcion?: string;
  notas?: string;
  diasRestantes?: number | null;
  proximoATerminar: boolean;
  vencido: boolean;
  fechaCreacion?: string;
  fechaActualizacion?: string;
  medidas?: MedidaPedidoDTO[];
  historialEstados?: HistorialEstadoDTO[];
}

export interface ConsultaClienteDTO {
  cliente: {
    id: number;
    nombre: string;
    telefono?: string;
    email?: string;
    direccion?: string;
    observaciones?: string;
    fechaCreacion?: string;
    totalPedidos: number;
  };
  totalPedidos: number;
  pendientes: number;
  proximosATerminar: number;
  listosParaEntregar: number;
  entregados: number;
  pedidos: PedidoSeguimientoDTO[];
}

export interface PedidoSearchParams {
  query?: string;
  estado?: EstadoPedido;
  clienteId?: number;
  categoriaId?: number;
  desde?: string;
  hasta?: string;
  page?: number;
  size?: number;
  sort?: string;
}
