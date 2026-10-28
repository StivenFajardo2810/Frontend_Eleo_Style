import { apiClient } from './api.client';
import { PageResponse } from '../models/common.model';
import { ClienteDTO, ClienteDetalleDTO, ClienteCreateDTO } from '../models/cliente.model';

export const clienteService = {
  async getClientes(params?: { query?: string; page?: number; size?: number }): Promise<ClienteDTO[]> {
    const response = await apiClient.get<ClienteDTO[]>('/api/clientes', { params });
    return response.data;
  },

  async getClienteById(id: number): Promise<ClienteDetalleDTO> {
    const response = await apiClient.get<ClienteDetalleDTO>(`/api/clientes/${id}`);
    return response.data;
  },

  async createCliente(data: ClienteCreateDTO): Promise<ClienteDTO> {
    const response = await apiClient.post<ClienteDTO>('/api/clientes', data);
    return response.data;
  },

  async updateCliente(id: number, data: ClienteCreateDTO): Promise<ClienteDTO> {
    const response = await apiClient.put<ClienteDTO>(`/api/clientes/${id}`, data);
    return response.data;
  },

  async deleteCliente(id: number): Promise<void> {
    await apiClient.delete(`/api/clientes/${id}`);
  }
};
