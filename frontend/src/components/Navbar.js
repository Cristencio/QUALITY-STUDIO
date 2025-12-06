import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Music, User, LogOut, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'produtor') return '/produtor';
    return '/dashboard';
  };

  return (
    <nav className="fixed top-0 w-full z-50 navbar-glass" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
            <Music className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold tracking-tight">QUALITY STUDIO</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-sm hover:text-primary transition-colors" data-testid="nav-home">Home</Link>
            <Link to="/catalog" className="text-sm hover:text-primary transition-colors" data-testid="nav-catalog">Beats</Link>
            <Link to="/services" className="text-sm hover:text-primary transition-colors" data-testid="nav-services">Serviços</Link>
            <Link to="/contact" className="text-sm hover:text-primary transition-colors" data-testid="nav-contact">Contato</Link>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2" data-testid="user-menu-trigger">
                    <User className="h-4 w-4" />
                    <span>{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card border-border">
                  <DropdownMenuItem onClick={() => navigate(getDashboardPath())} data-testid="nav-dashboard">
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} data-testid="nav-logout">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => navigate('/login')} className="btn-primary" size="sm" data-testid="nav-login">
                Entrar
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 bg-black/90" data-testid="mobile-menu">
          <div className="px-4 py-4 space-y-3">
            <Link to="/" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-home">Home</Link>
            <Link to="/catalog" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-catalog">Beats</Link>
            <Link to="/services" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-services">Serviços</Link>
            <Link to="/contact" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-contact">Contato</Link>
            {user ? (
              <>
                <Link to={getDashboardPath()} className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-dashboard">Dashboard</Link>
                <button onClick={handleLogout} className="block py-2 w-full text-left hover:text-primary transition-colors" data-testid="mobile-nav-logout">
                  Sair
                </button>
              </>
            ) : (
              <Link to="/login" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-login">Entrar</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};