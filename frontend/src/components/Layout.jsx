import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
  LayoutDashboard, 
  Image, 
  Clock, 
  Search, 
  MessageSquare, 
  Settings, 
  Instagram,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Posts', href: '/posts', icon: Image },
  { name: 'Stories', href: '/stories', icon: Clock },
  { name: 'Search', href: '/search', icon: Search },
  { name: 'Chat', href: '/chat', icon: MessageSquare },
  { name: 'Instagram', href: '/instagram', icon: Instagram },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Layout() {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFFCF7' }}>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-64
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}
      style={{ backgroundColor: '#F5F1E8' }}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-20 px-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 organic-blob flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #E07856 0%, #C67B5C 100%)' }}>
                <Instagram className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-light tracking-wide" style={{ color: '#4A4238' }}>
                memory.
              </span>
            </Link>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden hover:opacity-70 transition"
              style={{ color: '#4A4238' }}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-light tracking-wide transition
                  `}
                  style={{
                    backgroundColor: isActive ? '#9CAF88' : 'transparent',
                    color: isActive ? '#FFFCF7' : '#4A4238'
                  }}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4">
            <div className="flex items-center gap-3 mb-4 p-3 rounded-2xl" style={{ backgroundColor: '#FFFCF7' }}>
              <div className="w-11 h-11 organic-blob flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)' }}>
                <span className="text-white font-light text-sm">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-light truncate" style={{ color: '#4A4238' }}>{user?.name}</p>
                <p className="text-xs truncate" style={{ color: '#B39B8D' }}>{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-light rounded-2xl transition"
              style={{ backgroundColor: '#E07856', color: '#FFFCF7' }}
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 h-16 lg:hidden soft-shadow" style={{ backgroundColor: '#F5F1E8' }}>
          <div className="flex items-center justify-between h-full px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="hover:opacity-70 transition"
              style={{ color: '#4A4238' }}
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 organic-blob flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #E07856 0%, #C67B5C 100%)' }}>
                <Instagram className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-light tracking-wide" style={{ color: '#4A4238' }}>memory.</span>
            </Link>
            <div className="w-6" />
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-screen p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
