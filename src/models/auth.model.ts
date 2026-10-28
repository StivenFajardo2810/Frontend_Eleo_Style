export type RolUsuario = 'ROLE_ADMIN' | 'ROLE_OPERARIO';

export interface AuthResponse {
  token: string;
  tipo: string;
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UsuarioDTO {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  createdAt: string;
}

export interface UsuarioCreateDTO {
  nombre: string;
  email: string;
  password: string;
  rol: RolUsuario;
}

export interface UsuarioUpdateDTO {
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface PasswordUpdateDTO {
  passwordActual?: string;
  passwordNueva: string;
}
