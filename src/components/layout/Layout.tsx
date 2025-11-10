import React, { useState, useMemo } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from './Navbar';
import { usePermissions } from '../../hooks/usePermissions';
import type { MenuItem, MenuSection } from '../../interfaces/Layout';

const Layout: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(true); // Empezar con el menú abierto
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
  const { hasAnyPermission } = usePermissions();

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Verificar si el usuario tiene acceso a algún ítem de configuración
  const hasUsuariosAccess = hasAnyPermission(["usuarios.view"]);
  const hasRolesAccess = hasAnyPermission(["roles.view"]);
  const hasModulosAccess = hasAnyPermission(["modulos.view"]);

  // Sección con hijos (solo Configuración) - FILTRADA DINÁMICAMENTE
  const configSection: MenuSection = useMemo(() => ({
    title: "Configuración",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.807-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    items: [
      ...(hasUsuariosAccess ? [{
        name: "Usuarios",
        path: "/usuarios",
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0z" />
          </svg>
        )
      }] : []),
      ...(hasRolesAccess ? [{
        name: "Roles",
        path: "/roles",
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159-.026-1.563.434L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 0 1 21.75 8.25z" />
          </svg>
        )
      }] : []),
      ...(hasModulosAccess ? [{
        name: "Módulos",
        path: "/modulos",
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25zM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25z" />
          </svg>
        )
      }] : [])
    ]
  }), [hasUsuariosAccess, hasRolesAccess, hasModulosAccess]);

  // Solo mostrar la sección de configuración si tiene al menos un item
  const showConfigSection = configSection.items.length > 0;

  // Sección de Servicios con hijos
  const serviciosSection: MenuSection = {
    title: "Servicios",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c.151.151.238.356.238.571v1.927a2.25 2.25 0 01-2.25 2.25h-15A2.25 2.25 0 012 18.5v-1.927c0-.215.087-.42.238-.571L3.64 15.3m16.16 0H3.64" />
      </svg>
    ),
    items: [
      {
        name: "Procesos",
        path: "/servicios/procesos",
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      },
      {
        name: "Máquinas",
        path: "/servicios/maquinas",
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0015 0m-15 0a7.5 7.5 0 1115 0m-15 0H3m16.5 0H21m-1.5 0H12m-8.457 3.077l1.41-.513m14.095-5.13l1.41-.513M5.106 17.785l1.15-.964m11.49-9.642l1.149-.964M7.501 19.795l.75-1.3m7.5-12.99l.75-1.3m-6.063 16.658l.26-1.477m2.605-14.772l.26-1.477m0 17.726l-.26-1.477M10.698 4.614l-.26-1.477M16.5 19.794l-.75-1.299M7.5 4.205L12 12M6.75 5.795l.75 1.3m7.5 12.99l.75 1.3" />
          </svg>
        )
      }
    ]
  };

  // Elementos individuales del menú
  const menuItems: MenuItem[] = [
    {
      name: "Ingeniería",
      path: "/ingenieria",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
        </svg>
      )
    },
    {
      name: "Producción",
      path: "/produccion",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0V8.25a1.5 1.5 0 013 0v10.5zM12 18.75a1.5 1.5 0 01-3 0V8.25a1.5 1.5 0 013 0v10.5zM15.75 18.75a1.5 1.5 0 01-3 0V8.25a1.5 1.5 0 013 0v10.5zM19.5 18.75a1.5 1.5 0 01-3 0v-7.5a1.5 1.5 0 013 0v7.5z" />
        </svg>
      )
    },
    {
      name: "Montajes",
      path: "/montajes",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655-4.653a2.548 2.548 0 010-3.586l.837-.836c.415-.415.862-.740 1.328-.988l4.655 4.655M7.51 4.445l.704-.705a1.125 1.125 0 011.59-.12l2.8 2.8c.316.318.696.554 1.131.708l1.204.434c.713.256 1.524.45 2.4.45.668 0 1.337-.06 1.995-.18v-3.14c0-.414-.336-.75-.75-.75H4.875A2.25 2.25 0 002.25 5.625v8.25a2.25 2.25 0 002.625 2.25h8.25" />
        </svg>
      )
    },
    {
      name: "Almacén",
      path: "/almacen",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V9.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 21h19.5m-18-18v18m18-18v18M6.75 9.75h.008v.008H6.75V9.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
        </svg>
      )
    },
    {
      name: "Suntec",
      path: "/suntec",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
        </svg>
      )
    },
    {
      name: "Logística",
      path: "/logistica",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0V8.25a1.5 1.5 0 013 0v10.5zM12 18.75a1.5 1.5 0 01-3 0V8.25a1.5 1.5 0 013 0v10.5zM15.75 18.75a1.5 1.5 0 01-3 0V8.25a1.5 1.5 0 013 0v10.5zM19.5 18.75a1.5 1.5 0 01-3 0v-7.5a1.5 1.5 0 013 0v7.5z" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen flex flex-col w-full">
      <Navbar onMenuClick={() => setMenuOpen(!menuOpen)} menuOpen={menuOpen} />

      <div className="flex flex-1 pt-16 xl:pt-18 2xl:pt-20">
        {/* Sidebar for desktop */}
        <aside className={`hidden lg:flex lg:flex-col lg:w-64 xl:w-72 2xl:w-80 lg:fixed lg:top-16 xl:top-18 2xl:top-20 lg:bottom-0 lg:z-20 bg-white border-r border-gray-200 transition-transform duration-300 ${menuOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'}`}>
          <nav className="flex-1 px-4 xl:px-6 2xl:px-8 py-6 xl:py-8 2xl:py-10 space-y-2 xl:space-y-3 2xl:space-y-4 overflow-y-auto">
            {/* Sección de Configuración */}
            {showConfigSection && (
              <div className="space-y-1 xl:space-y-2 2xl:space-y-3">
                <button
                  onClick={() => toggleSection(configSection.title)}
                  className="flex items-center justify-between w-full px-3 xl:px-4 2xl:px-5 py-2 xl:py-3 2xl:py-4 text-sm xl:text-base 2xl:text-lg font-medium text-gray-700 rounded-lg hover:bg-gray-100 group"
                >
                  <div className="flex items-center">
                    <span className="text-gray-400 group-hover:text-gray-500 mr-3 xl:mr-4 2xl:mr-5">
                      {configSection.icon}
                    </span>
                    {configSection.title}
                  </div>
                  <svg
                    className={`w-4 h-4 xl:w-5 xl:h-5 2xl:w-6 2xl:h-6 transition-transform ${expandedSections[configSection.title] ? 'transform rotate-90' : ''
                      }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {expandedSections[configSection.title] && (
                  <div className="ml-6 xl:ml-8 2xl:ml-10 space-y-1 xl:space-y-2 2xl:space-y-3">
                    {configSection.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="flex items-center px-3 xl:px-4 2xl:px-5 py-2 xl:py-2.5 2xl:py-3 text-sm xl:text-base 2xl:text-lg font-medium text-gray-600 rounded-lg hover:bg-gray-100 hover:text-gray-900"
                      >
                        <span className="text-gray-400 mr-3 xl:mr-4 2xl:mr-5">{item.icon}</span>
                        {item.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sección de Servicios */}
            <div className="space-y-1 xl:space-y-2 2xl:space-y-3">
              <button
                onClick={() => toggleSection(serviciosSection.title)}
                className="flex items-center justify-between w-full px-3 xl:px-4 2xl:px-5 py-2 xl:py-3 2xl:py-4 text-sm xl:text-base 2xl:text-lg font-medium text-gray-700 rounded-lg hover:bg-gray-100 group"
              >
                <div className="flex items-center">
                  <span className="text-gray-400 group-hover:text-gray-500 mr-3 xl:mr-4 2xl:mr-5">
                    {serviciosSection.icon}
                  </span>
                  {serviciosSection.title}
                </div>
                <svg
                  className={`w-4 h-4 xl:w-5 xl:h-5 2xl:w-6 2xl:h-6 transition-transform ${expandedSections[serviciosSection.title] ? 'transform rotate-90' : ''
                    }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {expandedSections[serviciosSection.title] && (
                <div className="ml-6 xl:ml-8 2xl:ml-10 space-y-1 xl:space-y-2 2xl:space-y-3">
                  {serviciosSection.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="flex items-center px-3 xl:px-4 2xl:px-5 py-2 xl:py-2.5 2xl:py-3 text-sm xl:text-base 2xl:text-lg font-medium text-gray-600 rounded-lg hover:bg-gray-100 hover:text-gray-900"
                    >
                      <span className="text-gray-400 mr-3 xl:mr-4 2xl:mr-5">{item.icon}</span>
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Elementos individuales del menú */}
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center px-3 xl:px-4 2xl:px-5 py-2 xl:py-3 2xl:py-4 text-sm xl:text-base 2xl:text-lg font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 group"
              >
                <span className="text-gray-400 group-hover:text-gray-500 mr-3 xl:mr-4 2xl:mr-5">
                  {item.icon}
                </span>
                {item.name}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Mobile sidebar overlay */}
        {menuOpen && (
          <div className="fixed inset-0 flex z-40 lg:hidden">
            <div
              className="fixed inset-0 bg-gray-600 bg-opacity-75"
              onClick={() => setMenuOpen(false)}
            />

            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                <button
                  type="button"
                  className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="sr-only">Close sidebar</span>
                  <svg
                    className="h-6 w-6 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {/* Sección de Configuración */}
                {showConfigSection && (
                  <div className="space-y-1">
                    <button
                      onClick={() => toggleSection(configSection.title)}
                      className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 group"
                    >
                      <div className="flex items-center">
                        <span className="text-gray-400 group-hover:text-gray-500 mr-3">
                          {configSection.icon}
                        </span>
                        {configSection.title}
                      </div>
                      <svg
                        className={`w-4 h-4 transition-transform ${expandedSections[configSection.title] ? 'transform rotate-90' : ''
                          }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>

                    {expandedSections[configSection.title] && (
                      <div className="ml-6 space-y-1">
                        {configSection.items.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100 hover:text-gray-900"
                            onClick={() => setMenuOpen(false)}
                          >
                            <span className="text-gray-400 mr-3">{item.icon}</span>
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Sección de Servicios */}
                <div className="space-y-1">
                  <button
                    onClick={() => toggleSection(serviciosSection.title)}
                    className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 group"
                  >
                    <div className="flex items-center">
                      <span className="text-gray-400 group-hover:text-gray-500 mr-3">
                        {serviciosSection.icon}
                      </span>
                      {serviciosSection.title}
                    </div>
                    <svg
                      className={`w-4 h-4 transition-transform ${expandedSections[serviciosSection.title] ? 'transform rotate-90' : ''
                        }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>

                  {expandedSections[serviciosSection.title] && (
                    <div className="ml-6 space-y-1">
                      {serviciosSection.items.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100 hover:text-gray-900"
                          onClick={() => setMenuOpen(false)}
                        >
                          <span className="text-gray-400 mr-3">{item.icon}</span>
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Elementos individuales del menú */}
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 group"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="text-gray-400 group-hover:text-gray-500 mr-3">
                      {item.icon}
                    </span>
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className={`flex-1 bg-gray-50 transition-all duration-300 ${menuOpen ? 'lg:pl-64 xl:pl-72 2xl:pl-80' : 'lg:pl-0'}`}>
          <div className="px-4 py-6 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 w-full">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className={`bg-white border-t border-gray-200 transition-all duration-300 ${menuOpen ? 'lg:pl-64 xl:pl-72 2xl:pl-80' : 'lg:pl-0'}`}>
        <div className="px-4 py-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 w-full">
          <p className="text-sm xl:text-base 2xl:text-lg text-gray-500 text-center">
            © 2024 SIP System. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
