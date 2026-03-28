import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import {
  House,
  Users,
  Door,
  CurrencyInr,
  Calendar,
  ForkKnife,
  SignOut,
  Bell,
  List,
  X,
  Buildings,
  ClipboardText,
} from '@phosphor-icons/react';
import TermsFloatingButton from './TermsFloatingButton';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: House, permission: 'view_reports' },
  { path: '/students', label: 'Students', icon: Users, permission: 'view_students' },
  { path: '/rooms', label: 'Rooms', icon: Door, permission: 'view_rooms' },
  { path: '/attendance', label: 'Attendance', icon: Calendar, permission: 'view_attendance' },
  { path: '/mess-menu', label: 'Mess Menu', icon: ForkKnife, permission: 'view_reports' },
  { path: '/leaves', label: 'Leaves', icon: ClipboardText, permission: 'view_attendance' },
  { path: '/buildings', label: 'Buildings', icon: Buildings, permission: 'view_rooms' },
  { path: '/staff', label: 'Staff Tracking', icon: Users, permission: 'view_staff' },
  { path: '/terms', label: 'Terms & Conditions', icon: ClipboardText, permission: 'manage_settings' },
];

export const Layout = ({ children }) => {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex min-h-screen" data-testid="main-layout">
      {/* Sidebar Overlay */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} data-testid="sidebar">
        <div className="sidebar-logo">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Buildings className="w-6 h-6 text-primary-foreground" weight="bold" />
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold tracking-tight">Sai Residency</h1>
              <p className="text-xs text-muted-foreground">Premium Hostel Living</p>
            </div>
          </Link>
        </div>

        <nav className="sidebar-nav" data-testid="sidebar-nav">
          {navItems.filter(item => !item.permission || hasPermission(item.permission)).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                data-testid={`nav-${item.path.slice(1)}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={20} weight={isActive ? 'fill' : 'regular'} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-2">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content flex flex-col">
        {/* Header */}
        <header className="header" data-testid="header">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              data-testid="mobile-menu-btn"
            >
              <List size={24} />
            </Button>
            <h2 className="font-heading text-lg font-semibold hidden sm:block">
              {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative" data-testid="notifications-btn">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2" data-testid="user-menu-btn">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {getInitials(user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-sm font-medium">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem className="flex items-center gap-2">
                  <Users size={16} />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="flex items-center gap-2 text-destructive"
                  onClick={handleLogout}
                  data-testid="logout-btn"
                >
                  <SignOut size={16} />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content flex-1" data-testid="page-content">
          {children}
        </main>
      </div>

      <TermsFloatingButton />
    </div>
  );
};
