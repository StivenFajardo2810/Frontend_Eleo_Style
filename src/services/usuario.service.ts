import { apiClient } from './api.client';
import {
  UsuarioDTO,
  UsuarioCreateDTO,
  UsuarioUpdateDTO,
  PasswordUpdateDTO
} from '../models/auth.model';

export const usuarioService = {
  async getUsuarios(): Promise<UsuarioDTO[]> {
    const response = await apiClient.get<UsuarioDTO[]>('/api/usuarios');
    return response.data;
  },

  async getUsuarioById(id: number): Promise<UsuarioDTO> {
    const response = await apiClient.get<UsuarioDTO>(`/api/usuarios/${id}`);
    return response.data;
  },

  async createUsuario(data: UsuarioCreateDTO): Promise<UsuarioDTO> {
    const response = await apiClient.post<UsuarioDTO>('/api/usuarios', data);
    return response.data;
  },

  async updateUsuario(id: number, data: UsuarioUpdateDTO): Promise<UsuarioDTO> {
    const response = await apiClient.put<UsuarioDTO>(`/api/usuarios/${id}`, data);
    return response.data;
  },

  async updatePassword(id: number, data: PasswordUpdateDTO): Promise<void> {
    await apiClient.patch(`/api/usuarios/${id}/password`, data);
  },

  async toggleEstado(id: number): Promise<void> {
    await apiClient.patch(`/api/usuarios/${id}/estado`);
  },

  async deleteUsuario(id: number): Promise<void> {
    await apiClient.delete(`/api/usuarios/${id}`);
  }
};
