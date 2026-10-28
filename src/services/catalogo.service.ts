import { apiClient } from './api.client';
import {
  CategoriaDTO,
  CategoriaCreateDTO,
  TipoProductoDTO,
  TipoProductoCreateDTO
} from '../models/catalogo.model';

export const catalogoService = {
  // Categorías
  async getCategorias(): Promise<CategoriaDTO[]> {
    const response = await apiClient.get<CategoriaDTO[]>('/api/categorias');
    return response.data;
  },

  async getCategoriaById(id: number): Promise<CategoriaDTO> {
    const response = await apiClient.get<CategoriaDTO>(`/api/?categoria=${id}`);
    return response.data;
  },

  async createCategoria(data: CategoriaCreateDTO): Promise<CategoriaDTO> {
    const response = await apiClient.post<CategoriaDTO>('/api/categorias', data);
    return response.data;
  },

  async updateCategoria(id: number, data: CategoriaCreateDTO): Promise<CategoriaDTO> {
    const response = await apiClient.put<CategoriaDTO>(`/api/categorias/${id}`, data);
    return response.data;
  },

  async deleteCategoria(id: number): Promise<void> {
    await apiClient.delete(`/api/categorias/${id}`);
  },

  // Tipos de Producto
  async getTiposProducto(): Promise<TipoProductoDTO[]> {
    const response = await apiClient.get<TipoProductoDTO[]>('/api/tipos-producto');
    return response.data;
  },

  async getTiposProductoByCategoria(categoriaId: number): Promise<TipoProductoDTO[]> {
    const response = await apiClient.get<TipoProductoDTO[]>('/api/tipos-producto', {
      params: {
        categoriaId,
        soloActivos: true,
      },
    });

    return response.data;
  },

  async getTipoProductoById(id: number): Promise<TipoProductoDTO> {
    const response = await apiClient.get<TipoProductoDTO>(`/api/tipos-producto/${id}`);
    return response.data;
  },

  async createTipoProducto(data: TipoProductoCreateDTO): Promise<TipoProductoDTO> {
    const response = await apiClient.post<TipoProductoDTO>('/api/tipos-producto', data);
    return response.data;
  },

  async updateTipoProducto(id: number, data: TipoProductoCreateDTO): Promise<TipoProductoDTO> {
    const response = await apiClient.put<TipoProductoDTO>(`/api/tipos-producto/${id}`, data);
    return response.data;
  },

  async deleteTipoProducto(id: number): Promise<void> {
    await apiClient.delete(`/api/tipos-producto/${id}`);
  }
};
