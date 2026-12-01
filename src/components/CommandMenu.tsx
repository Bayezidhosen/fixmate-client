import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Moon,
  Search,
  Sun,
  UserRound,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { SERVICE_CATEGORIES } from '../types/index.ts';
import { getDashboardPath } from '../lib/navigation.ts';
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command.tsx';

/**
 * Global ⌘K / Ctrl+K command menu. Navigates to key pages and service
 * categories without leaving the keyboard.
 */
export function CommandMenu({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const go = (to: string) => {
    setOpen(false);
    onNavigate?.();
    navigate(to);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        className="hidden h-9 items-center gap-2 rounded-md border bg-card px-2.5 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:flex"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="pr-6">Search…</span>
        <kbd className="pointer-events-none rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages and repair categories…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Navigate">
            <CommandItem onSelect={() => go('/')}>
              <Wrench aria-hidden="true" />
              Home
            </CommandItem>
            <CommandItem onSelect={() => go('/services')}>
              <Search aria-hidden="true" />
              All services
            </CommandItem>
            <CommandItem onSelect={() => go('/about')}>
              <MessageSquareText aria-hidden="true" />
              About FixMate
            </CommandItem>
            {user && (
              <CommandItem onSelect={() => go(getDashboardPath(user.role))}>
                <LayoutDashboard aria-hidden="true" />
                Dashboard
              </CommandItem>
            )}
            {user && (
              <CommandItem onSelect={() => go('/dashboard/profile')}>
                <UserRound aria-hidden="true" />
                Profile settings
              </CommandItem>
            )}
          </CommandGroup>

          <CommandGroup heading="Repair categories">
            {SERVICE_CATEGORIES.map((cat) => (
              <CommandItem
                key={cat}
                onSelect={() => go(`/services?category=${encodeURIComponent(cat)}`)}
              >
                <Wrench aria-hidden="true" />
                {cat}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Preferences">
            <CommandItem
              onSelect={() => {
                toggleTheme();
                setOpen(false);
              }}
            >
              {theme === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
              {theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            </CommandItem>
            {user && (
              <CommandItem
                onSelect={async () => {
                  setOpen(false);
                  await logout();
                  navigate('/');
                }}
              >
                <LogOut aria-hidden="true" />
                Sign out
              </CommandItem>
            )}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
