import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  User as UserIcon,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { SERVICE_CATEGORIES } from '../types/index.ts';
import { SafeImage } from './SafeImage.tsx';
import { CommandMenu } from './CommandMenu.tsx';
import { Button } from './ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu.tsx';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet.tsx';
import { cn } from '@/lib/utils';

// Re-exported here so existing importers (`ProtectedRoute`, auth pages) keep
// working; the implementation lives in a leaf module to avoid import cycles.
export { getDashboardPath } from '../lib/navigation.ts';
import { getDashboardPath } from '../lib/navigation.ts';

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleSignOut = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-1 py-1 text-sm font-medium transition-colors',
      isActive
        ? 'text-primary'
        : 'text-muted-foreground hover:text-foreground'
    );

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-300',
        scrolled
          ? 'border-b bg-card/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] backdrop-blur-xl supports-[backdrop-filter]:bg-card/75'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-6">
        {/* Brand */}
        <Link
          to="/"
          className="group inline-flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 rounded-md"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[0_6px_16px_-8px_rgba(22,38,94,0.9)] transition-transform group-hover:scale-105">
            <Wrench className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
            Fix<span className="text-primary">Mate</span>
          </span>
        </Link>

        {/* Primary nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-md px-1 py-1 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:text-foreground">
              Services
              <ChevronDown className="size-3.5 transition-transform data-[state=open]:rotate-180" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuLabel>Browse by category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/services">
                  <Wrench aria-hidden="true" />
                  All repair services
                </Link>
              </DropdownMenuItem>
              {SERVICE_CATEGORIES.map((cat) => (
                <DropdownMenuItem key={cat} asChild>
                  <Link to={`/services?category=${encodeURIComponent(cat)}`}>{cat}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>

          {user && (
            <NavLink to={getDashboardPath(user.role)} className={linkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <CommandMenu />
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
          </Button>
          {!user ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/sign-in">Sign In</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/sign-up">
                  Get Started
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Open account menu"
                  className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2.5 text-sm font-medium shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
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
                  <span className="hidden max-w-[120px] truncate lg:block">{user.name}</span>
                  <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="font-normal">
                  <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  <span className="mt-1.5 inline-flex capitalize text-[11px] font-medium text-primary">
                    {user.role} account
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={getDashboardPath(user.role)}>
                    <LayoutDashboard aria-hidden="true" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/profile">
                    <UserIcon aria-hidden="true" />
                    Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={toggleTheme}>
                  {theme === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
                  {theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={handleSignOut}
                  className="text-destructive focus:text-destructive [&_svg]:text-destructive"
                >
                  <LogOut aria-hidden="true" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile trigger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-xs">
            <SheetHeader className="border-b px-5 py-4">
              <SheetTitle className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Wrench className="size-4" aria-hidden="true" />
                </span>
                FixMate
              </SheetTitle>
            </SheetHeader>

            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile navigation">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Main
              </p>
              <div className="space-y-0.5">
                {[
                  { to: '/', label: 'Home', end: true },
                  { to: '/services', label: 'All Services' },
                  { to: '/about', label: 'About' },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center rounded-md px-2.5 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                {user && (
                  <NavLink
                    to={getDashboardPath(user.role)}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center rounded-md px-2.5 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )
                    }
                  >
                    Dashboard
                  </NavLink>
                )}
              </div>

              <p className="px-2 pb-2 pt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Services
              </p>
              <div className="space-y-0.5">
                {SERVICE_CATEGORIES.map((cat) => (
                  <Link
                    key={cat}
                    to={`/services?category=${encodeURIComponent(cat)}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            </nav>

            <div className="border-t p-3">
              {!user ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" asChild>
                    <Link to="/sign-in" onClick={() => setMobileOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link to="/sign-up" onClick={() => setMobileOpen(false)}>
                      Get Started
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 px-2 pb-2">
                    {user.image ? (
                      <SafeImage
                        src={user.image}
                        alt={user.name}
                        className="size-9 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold uppercase text-primary-foreground">
                        {user.name.slice(0, 2)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/dashboard/profile" onClick={() => setMobileOpen(false)}>
                      <UserIcon aria-hidden="true" />
                      Profile Settings
                    </Link>
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="ghost" onClick={toggleTheme}>
                      {theme === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
                      {theme === 'light' ? 'Dark' : 'Light'}
                    </Button>
                    <Button variant="ghost" className="text-destructive" onClick={handleSignOut}>
                      <LogOut aria-hidden="true" />
                      Sign out
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
