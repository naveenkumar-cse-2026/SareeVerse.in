import { Navigate, NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
  const { isAdmin, loading, profile, signOut } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6EE] text-[#5B0E1D]">
        <p className="text-sm font-semibold">Verifying administrator session...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EE] lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col justify-between border-b border-[#C89B3C]/30 bg-[#380711] p-5 text-[#FAF6EE] lg:w-64 lg:border-b-0 lg:border-r">
        <div>
          <div className="border-b border-[#C89B3C]/30 pb-4">
            <p className="font-display text-2xl font-bold text-[#E6C26E]">SareeVerse</p>
            <p className="text-[11px] uppercase tracking-widest text-[#E7DCC9]/75">
              Admin Console
            </p>
          </div>

          <nav className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#C89B3C] font-bold text-[#380711]'
                        : 'text-[#E7DCC9] hover:bg-[#5B0E1D]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-[#C89B3C]/30 pt-4">
          <p className="truncate px-2 text-xs text-[#E7DCC9]/70">{profile?.email}</p>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#E6C26E] hover:bg-[#5B0E1D]"
          >
            <ExternalLink className="h-4 w-4" /> View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-950/60"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
