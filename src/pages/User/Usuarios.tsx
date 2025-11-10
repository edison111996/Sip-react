import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/api';
import type { NewUserData, Usuario } from '../../interfaces/User';
import { Modal } from '../../components/ui/Modal';
import { UserTable } from '../../components/features/users/UserTable';
import { UserForm } from '../../components/features/users/UserForm';
import { Button } from '../../components/ui/Button';
import { PermissionGate } from '../../components/security/RequirePermission';



const UsuariosPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<Usuario | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('User');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { user: currentUser } = useAuth();

  // Cargar usuarios al montar el componente
  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      
      const response = await api.get('/User');

      if (!response.ok) {
        // intenta leer mensaje de error, pero maneja cuerpo vacío
        let errMsg = 'Error al cargar usuarios';
        try {
          const text = await response.text();
          if (text) {
            const json = JSON.parse(text);
            errMsg = json.message || errMsg;
          }
        } catch (e) {
          // ignore parsing error
        }
        throw new Error(errMsg);
      }

      // Leer body de forma segura (puede venir vacío)
      let data: any = [];
      try {
        const text = await response.text();
        data = text ? JSON.parse(text) : [];
      } catch (e) {
        console.warn('Respuesta vacía o inválida al obtener usuarios, se usará []');
        data = [];
      }
      setUsuarios(data);
      console.log('✅ Usuarios cargados:', data.length);
    } catch (err: any) {
      console.error('❌ Error al cargar usuarios:', err);
      setErrorMessage(err.message || 'Error al cargar usuarios');
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (user?: Usuario) => {
    if (user) {
      setEditUser(user);
      setUsername(user.username);
      setPassword(''); // No mostrar password actual
      setRole(user.roleId);
    } else {
      setEditUser(null);
      setUsername('');
      setPassword('');
      setRole('User');
    }
    setModalOpen(true);
    setErrorMessage(null);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditUser(null);
    setUsername('');
    setPassword('');
    setRole('User');
    setErrorMessage(null);
  };

  const handleSave = async () => {
    // Validaciones
    if (!username.trim()) {
      setErrorMessage('El nombre de usuario es requerido');
      return;
    }

    if (!editUser && !password.trim()) {
      setErrorMessage('La contraseña es requerida para nuevos usuarios');
      return;
    }

    if (password && password.length < 6) {
      setErrorMessage('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      if (editUser) {
        // ACTUALIZAR usuario existente
        const updateData: Partial<Usuario> = {
          username: username.trim(),
          role,
        };

        // Solo incluir password si se proporcionó uno nuevo
        if (password.trim()) {
          updateData.passwordHash = password;
        }

        const response = await api.put(`/User/${editUser.idUser}`, updateData);

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Error al actualizar usuario');
        }

        const updatedUser = await response.json();
        
        setUsuarios(usuarios.map(u => 
          u.idUser === editUser.idUser ? updatedUser : u
        ));

        console.log('✅ Usuario actualizado');
      } else {
        // CREAR nuevo usuario
        const newUserData: NewUserData = {
          username: username.trim(),
          password: password.trim(),
          roleId: role,
        };

        const response = await api.post('/User', newUserData);

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Error al crear usuario');
        }

        const createdUser = await response.json();
        setUsuarios([...usuarios, createdUser]);

        console.log('✅ Usuario creado');
      }

      closeModal();
    } catch (err: any) {
      console.error('❌ Error al guardar usuario:', err);
      setErrorMessage(err.message || 'Error al guardar el usuario');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (userId: string) => {
    // Prevenir que el usuario se elimine a sí mismo
    if (userId === currentUser?.idUser) {
      alert('No puedes eliminar tu propio usuario');
      return;
    }

    if (!confirm('¿Estás seguro de eliminar este usuario?')) {
      return;
    }

    try {
      const response = await api.delete(`/User/${userId}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al eliminar usuario');
      }

      setUsuarios(usuarios.filter(u => u.idUser !== userId));
      console.log('✅ Usuario eliminado');
    } catch (err: any) {
      console.error('❌ Error al eliminar usuario:', err);
      alert(err.message || 'Error al eliminar el usuario');
    }
  };

  // Estados de carga
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h2 className="text-4xl font-extrabold text-gray-800 tracking-tight">
                Usuarios
              </h2>
              <p className="text-gray-600 mt-2">Gestiona los usuarios del sistema</p>
            </div>
            
            {/* Solo mostrar botón si tiene permiso de crear */}
            <PermissionGate permission="usuarios.create">
              <Button variant="primary" onClick={() => openModal()}>
                + Nuevo Usuario
              </Button>
            </PermissionGate>
          </div>

          {/* Error al cargar usuarios */}
          {errorMessage && !modalOpen && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{errorMessage}</p>
              <button
                onClick={fetchUsuarios}
                className="text-red-600 hover:text-red-800 underline mt-2"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* Tabla de usuarios */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando usuarios...</p>
            </div>
          ) : usuarios.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No hay usuarios registrados</p>
            </div>
          ) : (
            <UserTable 
              usuarios={usuarios} 
              onEdit={openModal}
              onDelete={handleDelete}
              currentUserId={currentUser?.idUser}
            />
          )}
        </div>
      </div>

      {/* Modal de edición/creación */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editUser ? 'Editar Usuario' : 'Nuevo Usuario'}
      >
        <div className="space-y-4">
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">{errorMessage}</p>
            </div>
          )}

          <UserForm
            nombre={username}
            password={password}
            role={role}
            isEditing={!!editUser}
            onNombreChange={(e) => setUsername(e.target.value)}
            onPasswordChange={(e) => setPassword(e.target.value)}
            onRoleChange={(e) => setRole(e.target.value)}
            onSave={handleSave}
            onCancel={closeModal}
            isSaving={isSaving}
          />
        </div>
      </Modal>
    </div>
  );
};

export default UsuariosPage;