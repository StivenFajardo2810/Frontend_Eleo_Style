import { apiClient } from './api.client';
import { PageResponse } from '../models/common.model';
import {
  PedidoResumenDTO,
  PedidoDetalleDTO,
  PedidoCreateDTO,
  PedidoUpdateDTO,
  PedidoEstadoUpdateDTO,
  PedidoSearchParams,
  MedidaPedidoDTO,
  ConsultaClienteDTO
} from '../models/pedido.model';

export const pedidoService = {
  async getPedidos(params?: PedidoSearchParams): Promise<PageResponse<PedidoResumenDTO>> {
    const response = await apiClient.get<PageResponse<PedidoResumenDTO>>('/api/pedidos', { params });
    return response.data;
  },

  async getPedidoById(id: number): Promise<PedidoDetalleDTO> {
    const response = await apiClient.get<PedidoDetalleDTO>(`/api/pedidos/${id}`);
    return response.data;
  },

  async getPedidoByCodigo(codigo: string): Promise<PedidoDetalleDTO> {
    const response = await apiClient.get<PedidoDetalleDTO>(`/api/pedidos/codigo/${codigo}`);
    return response.data;
  },

  async createPedido(data: PedidoCreateDTO): Promise<PedidoDetalleDTO> {
    const response = await apiClient.post<PedidoDetalleDTO>('/api/pedidos', data);
    return response.data;
  },

  async updatePedido(id: number, data: PedidoUpdateDTO): Promise<PedidoDetalleDTO> {
    const response = await apiClient.put<PedidoDetalleDTO>(`/api/pedidos/${id}`, data);
    return response.data;
  },

  async updateEstado(id: number, data: PedidoEstadoUpdateDTO): Promise<PedidoDetalleDTO> {
    const response = await apiClient.patch<PedidoDetalleDTO>(`/api/pedidos/${id}/estado`, data);
    return response.data;
  },

  async updateMedidas(id: number, medidas: MedidaPedidoDTO[]): Promise<MedidaPedidoDTO[]> {
    const response = await apiClient.post<MedidaPedidoDTO[]>(`/api/pedidos/${id}/medidas`, medidas);
    return response.data;
  },

  async deletePedido(id: number): Promise<void> {
    await apiClient.delete(`/api/pedidos/${id}`);
  },

  async consultarPedidosPublico(contacto: string): Promise<ConsultaClienteDTO> {
    const response = await apiClient.get<ConsultaClienteDTO>('/api/pedidos/consulta-publica', {
      params: { contacto }
    });
    return response.data;
  }
};
