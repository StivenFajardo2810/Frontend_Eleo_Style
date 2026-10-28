export interface CategoriaDTO {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  totalTiposProducto?: number;
}

export interface CategoriaCreateDTO {
  nombre: string;
  descripcion?: string;
}

export interface TipoProductoDTO {
  id: number;
  nombre: string;
  descripcion?: string;
  categoriaId: number;
  categoriaNombre?: string;
  activo: boolean;
}

export interface TipoProductoCreateDTO {
  nombre: string;
  descripcion?: string;
  categoriaId: number;
}
