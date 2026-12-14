import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { Box, LogIn, LogOut, UserPlus, ChevronDown, FileText, Package } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
  isBackendConnected: boolean;
  currentPage: 'home' | 'contact' | 'user-data';
  onNavigate: (page: 'home' | 'contact' | 'user-data', targetId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenLogin,
  onOpenRegister,
  onLogout,
  isBackendConnected,
  currentPage,
  onNavigate,
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <nav className="sticky top-0 z-40 w-full backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo i Nazwa Projektu */}
          <button 
            onClick={() => onNavigate('home')} 
            className="flex items-center gap-3 group text-left focus:outline-none"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Box className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-white">
                  K1 MAX <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">PRINT HUB</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
                  Online Service
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Nowoczesna platforma druku 3D na żądanie</p>
            </div>
          </button>

          {/* Menu linków */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <button
              onClick={() => onNavigate('home')}
              className={`transition-colors ${
                currentPage === 'home'
                  ? 'text-cyan-400 font-semibold'
                  : 'hover:text-cyan-400 text-slate-300'
              }`}
            >
              Strona Główna
            </button>
            <button
              onClick={() => onNavigate('home', 'order-section')}
              className="hover:text-cyan-400 transition-colors text-slate-300"
            >
              Złóż Zamówienie
            </button>
            <button
              onClick={() => onNavigate('home', 'printer-specs')}
              className="hover:text-cyan-400 transition-colors text-slate-300"
            >
              Creality K1 Max
            </button>
            <button
              onClick={() => onNavigate('home', 'materials')}
              className="hover:text-cyan-400 transition-colors text-slate-300"
            >
              Materiały
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className={`transition-colors px-3 py-1.5 rounded-lg border ${
                currentPage === 'contact'
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 font-semibold shadow-sm shadow-cyan-500/20'
                  : 'border-transparent hover:text-cyan-400 text-slate-300 hover:border-slate-800'
              }`}
            >
              Kontakt
            </button>
          </div>

          {/* Prawa strona: wskaźnik API + przycisk logowania */}
          <div className="flex items-center gap-4">
            {/* Wskaźnik statusu urządzenia */}
            <div 
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                isBackendConnected
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-900 border-slate-700/80 text-slate-300'
              }`}
              title={isBackendConnected ? "Creality K1 Max podłączona i gotowa" : "Tryb demonstracyjny"}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Creality K1 Max: Gotowa</span>
            </div>

            {/* Przycisk Logowania / Okienko Zalogowanego Użytkownika */}
            {user ? (
              <div className="relative pl-3 border-l border-slate-800" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-3 px-3 py-1.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-cyan-500/40 shadow-lg shadow-slate-950/50 transition-all duration-200 group"
                >
                  {/* Awatar z inicjałami i zieloną kropką statusu */}
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 p-0.5 shadow-md shadow-cyan-500/20">
                      <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-xs font-bold text-cyan-300 tracking-wide">
                        {getInitials(user.name)}
                      </div>
                    </div>
                    <span
                      className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950"
                      title="Zalogowany"
                    />
                  </div>

                  <div className="hidden sm:block text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white leading-none">
                        {user.name}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 leading-none">
                        Online
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-none">
                      {user.email}
                    </p>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-transform duration-200 ${
                      isProfileMenuOpen ? 'rotate-180 text-cyan-400' : ''
                    }`}
                  />
                </button>

                {/* Rozwijane okienko profilu w prawym górnym rogu */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-3 w-64 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-800 shadow-2xl shadow-black/60 p-3 z-50 animate-fadeIn">
                    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 p-0.5 shrink-0">
                        <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-sm font-bold text-cyan-300">
                          {getInitials(user.name)}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                        <p className="text-[10px] text-emerald-400 font-medium mt-0.5 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                          {user.token === 'demo-jwt-token-xyz' ? 'Zalogowany (Tryb demo)' : 'Zalogowany'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onNavigate('user-data');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
                      >
                        <FileText className="w-4 h-4 text-cyan-400" />
                        <span>Dane użytkownika i faktura</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onNavigate('home', 'order-section');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
                      >
                        <Package className="w-4 h-4 text-blue-400" />
                        <span>Złóż nowe zamówienie</span>
                      </button>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Wyloguj się</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={onOpenRegister}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-slate-200 hover:text-white font-medium text-sm transition-all duration-200 active:scale-95"
                >
                  <UserPlus className="w-4 h-4 text-cyan-400" />
                  <span>Zarejestruj się</span>
                </button>
                <button
                  onClick={onOpenLogin}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm shadow-md shadow-blue-600/20 hover:shadow-blue-600/40 transition-all duration-200 active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Zaloguj się</span>
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </nav>
  );
};
