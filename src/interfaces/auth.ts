export interface AuthUser {
  idUser: string;
  username: string;
  roleId: string;
  role?: string;
  email?: string;
  exp?: number; // Token expiration timestamp
}

export interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isRenewing: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<void | boolean>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  clearError: () => void;
}