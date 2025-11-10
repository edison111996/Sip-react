import type { RolePermission } from "./Permission";


export interface Usuario {
  idUser: string;
  username: string;
  passwordHash?: string;
  roleId: string;
  role?: string; // Para compatibilidad con código existente
  roleNavigation?: RolePermission;
  refreshToken?: string;
  refreshTokenExpiryTime?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewUserData {
  username: string;
  password: string;
  roleId: string;
}

export interface UserFormProps {
  nombre: string;
  password: string;
  role: string;
  isEditing?: boolean;
  isSaving?: boolean;
  onNombreChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRoleChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onSave: () => void;
  onCancel: () => void;
}

export interface UserTableProps {
  usuarios: Usuario[];
  onEdit: (user: Usuario) => void;
  onDelete: (userId: string) => void;
  currentUserId?: string;
}