import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PrinterShowcase } from './components/PrinterShowcase';
import { OrderForm } from './components/OrderForm';
import { ContactPage } from './components/ContactPage';
import { LoginModal } from './components/LoginModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { Footer } from './components/Footer';
import { AdminLayout } from './components/AdminLayout';
// Jeśli masz stworzony komponent profilu, odkomentuj poniższą linijkę:
// import { UserDataForm } from './components/UserDataForm'; 
import { User, PrinterStatus, PrintOrderResponse } from './types';
import { api } from './api';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'home' | 'contact' | 'admin' | 'profile'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState<PrintOrderResponse | null>(null);
  const [printerStatus, setPrinterStatus] = useState<PrinterStatus | null>(null);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  // Obsługa routingu po hashu (#contact, #profile, #admin, #order-section, itp.)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#contact') {
        setCurrentPage('contact');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash === '#profile') {
        setCurrentPage('profile');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash === '#admin') {
        setCurrentPage('admin');
      } else {
        setCurrentPage('home');
        if (hash && hash !== '#') {
          const targetId = hash.replace('#', '');
          setTimeout(() => {
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sprawdzanie statusu drukarki i połączenia z FastAPI
  useEffect(() => {
    let isMounted = true;

    const fetchStatus = async () => {
      try {
        const status = await api.getPrinterStatus();
        if (isMounted) {
          setPrinterStatus(status);
          setIsBackendConnected(true);
        }
      } catch (err) {
        if (isMounted) {
          setIsBackendConnected(false);
        }
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleNavigate = (page: 'home' | 'contact' | 'admin' | 'profile', targetId?: string) => {
    if (page === 'contact') {
      setCurrentPage('contact');
      window.location.hash = 'contact';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'profile') {
      setCurrentPage('profile');
      window.location.hash = 'profile';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'admin') {
      setCurrentPage('admin');
      window.location.hash = 'admin';
    } else {
      setCurrentPage('home');
      if (targetId) {
        window.location.hash = targetId;
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        if (window.location.hash === '#contact' || window.location.hash === '#profile' || window.location.hash === '#admin') {
          window.history.pushState(null, '', window.location.pathname);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const scrollToOrder = () => handleNavigate('home', 'order-section');
  const scrollToSpecs = () => handleNavigate('home', 'printer-specs');

  const handleLogout = () => {
    api.logout();
    setUser(null);
  };

  // Jeśli jesteśmy w widoku admina, renderujemy od razu układ panelu
  if (currentPage === 'admin') {
    return <AdminLayout />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black">
      {/* Pasek nawigacyjny */}
      <Navbar
        user={user}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        isBackendConnected={isBackendConnected}
        currentPage={currentPage as 'home' | 'contact' | 'profile'}
        onNavigate={handleNavigate}
      />

      {/* Główna zawartość */}
      <main className="flex-grow">
        {currentPage === 'contact' ? (
          <ContactPage onBackToHome={() => handleNavigate('home')} />
        ) : currentPage === 'profile' ? (
          <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-6">Profil Użytkownika</h1>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
              {user ? (
                <div className="space-y-4">
                  <p><strong className="text-cyan-400">Imię/Nazwa:</strong> {user.name}</p>
                  <p><strong className="text-cyan-400">Email:</strong> {user.email}</p>
                  <p><strong className="text-cyan-400">Rola:</strong> {user.role}</p>
                </div>
              ) : (
                <p className="text-slate-400">Nie jesteś zalogowany. Zaloguj się, aby zobaczyć szczegóły profilu.</p>
              )}
            </div>
          </div>
        ) : (
          <>
            <Hero onScrollToOrder={scrollToOrder} onScrollToSpecs={scrollToSpecs} />
            <PrinterShowcase status={printerStatus} />
            <OrderForm user={user} onOrderSuccess={(order) => setSuccessOrder(order)} />
          </>
        )}
      </main>

      {/* Stopka */}
      <Footer currentPage={currentPage as 'home' | 'contact' | 'profile'} onNavigate={handleNavigate} />

      {/* Modale */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          if (loggedUser.role === 'admin') {
            handleNavigate('admin');
          }
        }}
      />

      <OrderSuccessModal order={successOrder} onClose={() => setSuccessOrder(null)} />
    </div>
  );
};

export default App;