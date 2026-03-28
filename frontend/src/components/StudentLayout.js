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
  User,
  ForkKnife,
  Calendar,
  ClipboardText,
  CurrencyInr,
  SignOut,
  Bell,
  List,
  Buildings,
  Lock,
} from '@phosphor-icons/react';
import TermsFloatingButton from './TermsFloatingButton';

const studentNavItems = [
  { path: '/student/profile', label: 'My Profile', icon: User },
  { path: '/student/mess-menu', label: 'Mess Menu', icon: ForkKnife },
  { path: '/student/attendance', label: 'Attendance', icon: Calendar },
  { path: '/student/leaves', label: 'Leave Application', icon: ClipboardText },
  { path: '/student/terms', label: 'Terms & Conditions', icon: ClipboardText },
];

export const StudentLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex min-h-screen" data-testid="student-layout">
      {/* Sidebar Overlay */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} data-testid="student-sidebar">
        <div className="sidebar-logo">
          <Link to="/student/profile" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Buildings className="w-6 h-6 text-primary-foreground" weight="bold" />
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold tracking-tight">Sai Residency</h1>
              <p className="text-xs text-muted-foreground">Student Portal</p>
            </div>
          </Link>
        </div>

        <nav className="sidebar-nav" data-testid="student-nav">
          {studentNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                data-testid={`nav-${item.path.split('/').pop()}`}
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
              <p className="text-xs text-muted-foreground capitalize">Student</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content flex flex-col">
        {/* Header */}
        <header className="header" data-testid="student-header">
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
              {studentNavItems.find(item => item.path === location.pathname)?.label || 'Student Portal'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative" data-testid="notifications-btn">
              <Bell size={20} />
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
                <DropdownMenuItem asChild>
                  <Link to="/student/profile" className="flex items-center gap-2">
                    <User size={16} />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/change-password" className="flex items-center gap-2">
                    <Lock size={16} />
                    Change Password
                  </Link>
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
        <main className="page-content flex-1" data-testid="student-page-content">
          {children}
        </main>
      </div>

      <TermsFloatingButton />
    </div>
  );
};
