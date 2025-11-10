import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { Bell } from 'lucide-react';

interface NavbarProps {
  onMenuClick?: () => void;
  menuOpen?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick, menuOpen }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <nav className={`fixed top-0 right-0 left-0 bg-white shadow-sm border-b border-gray-200 transition-all duration-300 z-30 ${menuOpen ? 'lg:pl-64 xl:pl-72 2xl:pl-80' : 'lg:pl-0'}`}>
      <div className="px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 w-full">
        <div className="flex justify-between items-center h-16 xl:h-18 2xl:h-20 w-full">
          {/* Icono de menú */}
          <div className="flex items-center gap-3 xl:gap-4 2xl:gap-6 flex-1">
            {onMenuClick && (
              <button
                onClick={onMenuClick}
                className="bg-blue-600 text-white p-2 xl:p-2.5 2xl:p-3 rounded-md shadow-md hover:bg-blue-700 focus:outline-none border border-white transition-all duration-200 active:scale-95"
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              >
                {menuOpen ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 xl:w-7 xl:h-7 2xl:w-8 2xl:h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 xl:w-7 xl:h-7 2xl:w-8 2xl:h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            )}
            <h1 className="text-xl xl:text-2xl 2xl:text-3xl font-semibold text-gray-900">
              Mi Aplicación
            </h1>
          </div>

          {/* Información del usuario y logout */}
          <div className="flex items-center space-x-4 xl:space-x-6 2xl:space-x-8 flex-shrink-0">
            {user && (
              <>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 xl:w-10 xl:h-10 2xl:w-12 2xl:h-12 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm xl:text-base 2xl:text-lg font-medium">
                      {user.username?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <span className="text-gray-700 text-sm xl:text-base 2xl:text-lg hidden sm:block">
                    {user.username}
                  </span>
                  <button className="relative text-gray-600 hover:text-blue-600 transition">
                    <Bell className="w-5 h-5 xl:w-6 xl:h-6 2xl:w-7 2xl:h-7" />
                    {/* Indicador de notificación (punto rojo) */}
                    <span className="absolute top-0 right-0 block w-2 h-2 xl:w-2.5 xl:h-2.5 bg-red-500 rounded-full"></span>
                  </button>
                </div>

                <button
                  onClick={handleLogout}
                  className="bg-gray-600 hover:bg-gray-700 text-white text-sm xl:text-base 2xl:text-lg px-4 xl:px-6 2xl:px-8 py-2 xl:py-2.5 2xl:py-3 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Cerrar Sesión
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar