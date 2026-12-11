import React from 'react';
import { Church, ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import { menuItems } from '../Dashboard/data/menuItems';

const Sidebar = ({
  sidebarOpen,
  setSidebarOpen,
  mobileOpen,
  setMobileOpen,
  activeSection,
  setActiveSection,
  handleLogout,
}) => {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 lg:static flex flex-col bg-white border-r border-stone-200 shadow-sm transition-all duration-300 ${
        mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
      } ${sidebarOpen ? 'lg:w-64' : 'lg:w-20'}`}
    >
      <div className="flex items-center justify-between px-4 py-4 bg-gradient-to-r from-amber-800 to-amber-900 text-white border-b border-amber-900 min-h-[65px]">
        {(sidebarOpen || mobileOpen) && (
          <div className="flex items-center gap-2.5 min-w-0">
            <Church className="h-6 w-6 text-amber-200 shrink-0" />
            <span className="text-base font-bold tracking-tight truncate font-serif">
              Church Admin
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex p-1.5 hover:bg-amber-700/70 rounded-lg transition-colors mx-auto lg:mx-0"
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen?.(false)}
          className="lg:hidden p-1.5 hover:bg-amber-700/70 rounded-lg transition-colors"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const showLabel = sidebarOpen || mobileOpen;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group relative ${
                    active
                      ? 'bg-amber-800 text-white font-semibold shadow-sm'
                      : 'text-gray-700 hover:bg-amber-50 hover:text-amber-900 font-medium'
                  } ${!showLabel ? 'justify-center' : ''}`}
                  title={!showLabel ? item.label : ''}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-amber-100' : 'text-amber-800/75 group-hover:text-amber-900'
                    }`}
                  />
                  {showLabel && <span className="truncate">{item.label}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-3 border-t border-stone-200 bg-stone-50 mt-auto">
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 hover:text-red-800 transition-colors ${
            !(sidebarOpen || mobileOpen) ? 'justify-center' : ''
          }`}
          title={!(sidebarOpen || mobileOpen) ? 'Sign Out' : ''}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(sidebarOpen || mobileOpen) && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;