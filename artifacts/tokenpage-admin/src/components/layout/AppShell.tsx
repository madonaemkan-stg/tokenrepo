import React from 'react';
import { useLocation } from 'wouter';
import { Link } from 'wouter';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Activity, 
  Settings,
  Shield,
  Menu,
  Command,
  Search,
  Moon,
  Sun
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/users', label: 'Identity Operations', icon: Users },
  { href: '/tenants', label: 'Tenant Registry', icon: Building2 },
  { href: '/auth-events', label: 'Auth Events', icon: Activity },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-full flex-col bg-sidebar border-r border-sidebar-border">
      <div className="p-4 flex items-center gap-3 border-b border-sidebar-border h-14 shrink-0">
        <div className="w-8 h-8 rounded-md bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center shrink-0">
          <Shield className="h-5 w-5" />
        </div>
        <div className="font-semibold text-sidebar-foreground truncate tracking-tight">Tokenpage Admin</div>
      </div>
      
      <div className="flex-1 py-4 overflow-y-auto">
        <nav className="space-y-1 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
                <item.icon className={`h-4 w-4 ${isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/50'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/50 flex justify-between items-center">
        <span>Tokenpage Security Console</span>
        <span className="font-mono">v1.0</span>
      </div>
    </div>
  );
}

export function Topbar({ onOpenCmdK }: { onOpenCmdK: () => void }) {
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();
  
  const currentNav = NAV_ITEMS.find(i => location === i.href || (i.href !== '/' && location.startsWith(i.href))) || NAV_ITEMS[0];
  const isMock = import.meta.env.VITE_USE_MOCKS === 'true';

  return (
    <header className="h-14 shrink-0 flex items-center justify-between border-b border-border bg-background px-4 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <Sidebar />
          </SheetContent>
        </Sheet>
        
        <div className="flex items-center text-sm text-muted-foreground font-medium">
          <span className="hidden sm:inline-block">Tokenpage</span>
          <span className="hidden sm:inline-block mx-2 text-border">/</span>
          <span className="text-foreground flex items-center gap-2">
            <currentNav.icon className="h-4 w-4" />
            {currentNav.label}
          </span>
        </div>
        
        {isMock && (
          <div className="ml-4 px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500/20 text-amber-500 border border-amber-500/30">
            Mock Data
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          className="hidden md:flex w-64 justify-start text-muted-foreground h-9 relative border-border/50 bg-muted/20"
          onClick={onOpenCmdK}
        >
          <Search className="h-4 w-4 mr-2" />
          <span>Search...</span>
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          className="h-9 w-9"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  // Pass command palette handler down if needed
  const handleOpenCmdK = () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30 selection:text-foreground">
      <aside className="hidden md:block w-64 shrink-0 border-r border-border h-full">
        <Sidebar />
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Topbar onOpenCmdK={handleOpenCmdK} />
        <div className="flex-1 overflow-auto bg-muted/10 p-4 md:p-6 pb-20">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
