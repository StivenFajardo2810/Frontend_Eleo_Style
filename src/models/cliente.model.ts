import { PedidoResumenDTO } from './pedido.model';

export interface ClienteDTO {
  id: number;
  nombre: string;
  telefono: string;
  email: string;
  direccion?: string;
  createdAt: string;
  totalPedidos?: number;
}

export interface ClienteDetalleDTO extends ClienteDTO {
  pedidos: PedidoResumenDTO[];
}

export interface ClienteCreateDTO {
  nombre: string;
  telefono: string;
  email: string;
  direccion?: string;
}
