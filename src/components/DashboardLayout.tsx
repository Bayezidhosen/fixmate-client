import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  ChevronsLeft,
  ClipboardList,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Receipt,
  Sun,
  User as UserIcon,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { SafeImage } from './SafeImage.tsx';
import { Button } from './ui/button.tsx';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './ui/breadcrumb.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu.tsx';
import { Separator } from './ui/separator.tsx';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet.tsx';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip.tsx';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const COLLAPSE_KEY = 'fixmate.sidebar.collapsed';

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

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(COLLAPSE_KEY) === '1';
  });

  useEffect(() => {
    window.localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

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

  const crumbs = breadcrumb
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'group relative flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-all duration-200',
      collapsed ? 'justify-center px-2.5' : 'px-3',
      isActive
        ? 'bg-primary text-primary-foreground shadow-[0_6px_16px_-10px_rgba(22,38,94,0.9)]'
        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
    );

  const NavItems = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4" aria-label="Dashboard navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const link = (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={navLinkClass}
            title={collapsed ? item.label : undefined}
          >
            <Icon className="size-[18px] shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );

        return collapsed ? (
          <Tooltip key={item.to} delayDuration={0}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ) : (
          link
        );
      })}
    </nav>
  );

  const SidebarFooter = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="space-y-1 border-t px-2.5 py-3">
      <Link
        to="/services"
        onClick={onNavigate}
        className={cn(
          'flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
          collapsed ? 'justify-center px-2.5' : 'px-3'
        )}
        title={collapsed ? 'Back to Marketplace' : undefined}
      >
        <ArrowLeft className="size-[18px] shrink-0" aria-hidden="true" />
        {!collapsed && <span>Back to Marketplace</span>}
      </Link>

      <button
        type="button"
        onClick={() => {
          toggleTheme();
          onNavigate?.();
        }}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
          collapsed ? 'justify-center px-2.5' : 'px-3'
        )}
        title={collapsed ? 'Toggle theme' : undefined}
      >
        {theme === 'light' ? (
          <Moon className="size-[18px] shrink-0" aria-hidden="true" />
        ) : (
          <Sun className="size-[18px] shrink-0" aria-hidden="true" />
        )}
        {!collapsed && <span>{theme === 'light' ? 'Dark theme' : 'Light theme'}</span>}
      </button>

      <button
        type="button"
        onClick={handleLogout}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10',
          collapsed ? 'justify-center px-2.5' : 'px-3'
        )}
        title={collapsed ? 'Sign out' : undefined}
      >
        <LogOut className="size-[18px] shrink-0" aria-hidden="true" />
        {!collapsed && <span>Sign out</span>}
      </button>
    </div>
  );

  const ProfileBlock = () =>
    user ? (
      <div className={cn('flex items-center gap-3 border-t px-3 py-3.5', collapsed && 'justify-center px-2')}>
        {user.image ? (
          <SafeImage
            src={user.image}
            alt={user.name}
            className="size-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold uppercase text-primary-foreground">
            {user.name.slice(0, 2)}
          </span>
        )}
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs capitalize text-muted-foreground">{user.role} workspace</p>
          </div>
        )}
      </div>
    ) : null;

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void } = {}) => (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b',
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <Link
          to="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className="flex size-[30px] items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wrench className="size-4" aria-hidden="true" />
          </span>
          {!collapsed && (
            <span className="font-display text-base font-extrabold tracking-tight text-foreground">
              Fix<span className="text-primary">Mate</span>
            </span>
          )}
        </Link>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse sidebar"
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <ChevronsLeft className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <NavItems onNavigate={onNavigate} />
      <SidebarFooter onNavigate={onNavigate} />
      <ProfileBlock />
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <TooltipProvider delayDuration={100}>
        {/* Desktop sidebar */}
        <aside
          className={cn(
            'sticky top-0 hidden h-screen shrink-0 border-r bg-card transition-[width] duration-300 lg:flex lg:flex-col',
            collapsed ? 'w-[76px]' : 'w-64'
          )}
        >
          {SidebarContent()}
          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="absolute -right-3 top-20 flex size-6 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ChevronsLeft className="size-3.5 rotate-180" aria-hidden="true" />
            </button>
          )}
        </aside>

        {/* Mobile sidebar */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="fixed left-3 top-3 z-40 lg:hidden"
              aria-label="Open dashboard menu"
            >
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 max-w-[85vw] gap-0 p-0 sm:max-w-xs">
            <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b bg-card/85 backdrop-blur-xl supports-[backdrop-filter]:bg-card/75">
            <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <div className="min-w-0 pl-10 lg:pl-0">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink asChild>
                        <Link to="/">Home</Link>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    {crumbs.slice(0, -1).map((crumb) => (
                      <React.Fragment key={crumb}>
                        <BreadcrumbItem>
                          <BreadcrumbLink asChild>
                            <Link to="/dashboard" className="capitalize">
                              {crumb}
                            </Link>
                          </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                      </React.Fragment>
                    ))}
                    <BreadcrumbItem>
                      <BreadcrumbPage className="capitalize">{title}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
                <h1 className="truncate font-display text-base font-bold text-foreground sm:text-lg">
                  {title}
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/services">
                    Browse Services
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label="Toggle color theme"
                >
                  {theme === 'light' ? (
                    <Moon aria-hidden="true" />
                  ) : (
                    <Sun aria-hidden="true" />
                  )}
                </Button>

                {user && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label="Open account menu"
                        className="flex items-center gap-2 rounded-full border bg-card p-0.5 pr-2.5 shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
                      >
                        {user.image ? (
                          <SafeImage
                            src={user.image}
                            alt={user.name}
                            className="size-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-[11px] font-semibold uppercase text-primary-foreground">
                            {user.name.slice(0, 2)}
                          </span>
                        )}
                        <ChevronsLeft className="hidden size-3.5 rotate-[-90deg] text-muted-foreground sm:block" aria-hidden="true" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                      <DropdownMenuLabel className="font-normal">
                        <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard/profile">
                          <UserIcon aria-hidden="true" />
                          Profile Settings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/services">
                          <ArrowRight aria-hidden="true" />
                          Browse Marketplace
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={handleLogout}
                        className="text-destructive focus:text-destructive [&_svg]:text-destructive"
                      >
                        <LogOut aria-hidden="true" />
                        Sign out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
            <Separator className="hidden" />
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </TooltipProvider>
    </div>
  );
}
