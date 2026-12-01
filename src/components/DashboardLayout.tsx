import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  CreditCard,
  PlusCircle,
  Wrench,
  Inbox,
  Users,
  CheckSquare,
  Receipt,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

export function DashboardLayout({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const customerNav: NavItem[] = [
    { to: '/dashboard/customer', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/customer/bookings', label: 'My Bookings', icon: ClipboardList },
    { to: '/dashboard/customer/payments', label: 'Payment History', icon: CreditCard },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: UserIcon },
  ];

  const technicianNav: NavItem[] = [
    { to: '/dashboard/technician', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/technician/add-service', label: 'Add Service', icon: PlusCircle },
    { to: '/dashboard/technician/my-services', label: 'My Services', icon: Wrench },
    { to: '/dashboard/technician/requests', label: 'Repair Requests', icon: Inbox },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: UserIcon },
  ];

  const adminNav: NavItem[] = [
    { to: '/dashboard/admin', label: 'Analytics Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/admin/users', label: 'Manage Users', icon: Users },
    { to: '/dashboard/admin/services', label: 'Service Approvals', icon: CheckSquare },
    { to: '/dashboard/admin/bookings', label: 'All Bookings', icon: ClipboardList },
    { to: '/dashboard/admin/transactions', label: 'Transactions', icon: Receipt },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: UserIcon },
  ];

  const navItems =
    user?.role === 'admin'
      ? adminNav
      : user?.role === 'technician'
        ? technicianNav
        : customerNav;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
    }`;

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-base font-display font-bold text-slate-900 dark:text-white"
        >
          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <Wrench className="w-3.5 h-3.5" />
          </span>
          <span>FixMate</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800">
        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
          {user?.name}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
          {user?.email}
        </p>
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400 capitalize mt-1.5">
          {user?.role} Workspace
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Dashboard Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={linkClass}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
        <Link
          to="/services"
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          <span>{theme === 'light' ? 'Dark Theme' : 'Light Theme'}</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-left"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full border-r border-slate-200 dark:border-slate-800 z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {breadcrumb}
              </p>
              <h1 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white truncate">
                {title}
              </h1>
            </div>
          </div>

          <Link
            to="/services"
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Browse Services
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
