import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PrinterShowcase } from './components/PrinterShowcase';
import { OrderForm } from './components/OrderForm';
import { UserDataForm } from './components/UserDataForm';
import { ContactPage } from './components/ContactPage';
import { LoginModal } from './components/LoginModal';
import { RegisterModal } from './components/RegisterModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { Footer } from './components/Footer';
import { AdminLayout } from './components/AdminLayout'; // Nowy import panelu admina
import { User, PrinterStatus, PrintOrderResponse, UserProfileData  } from './types';
import { api } from './api';

const MOCK_USER: User = {
  id: 'usr-demo-01',
  email: 'jan.kowalski@3dprint.pl',
  name: 'Jan Kowalski',
  firstName: 'Jan',
  lastName: 'Kowalski',
  role: 'user',
  token: 'demo-jwt-token-xyz',
  profile: {
    firstName: 'Jan',
    lastName: 'Kowalski',
    email: 'jan.kowalski@3dprint.pl',
    address: {
      street: 'ul. Drukarska 12/4',
      postalCode: '00-001',
      city: 'Warszawa',
    },
    sameAsAddressForInvoice: true,
    invoiceAddress: {
      street: 'ul. Drukarska 12/4',
      postalCode: '00-001',
      city: 'Warszawa',
    },
  },
};

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'home' | 'contact' | 'user-data' |'admin' >('home');
  const [user, setUser] = useState<User | null>(MOCK_USER);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState<PrintOrderResponse | null>(null);
  const [printerStatus, setPrinterStatus] = useState<PrinterStatus | null>(null);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  // Obsługa routingu po hashu (#contact / #user-data / #order-section / ...)
  // Obsługa routingu po hashu (#contact, #admin, #order-section, itp.)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#contact') {
        setCurrentPage('contact');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash === '#user-data') {
        setCurrentPage('user-data');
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

  const handleNavigate = (page: 'home' | 'contact' | 'user-data'  | 'admin', targetId?: string) => {
    if (page === 'contact') {
      setCurrentPage('contact');
      window.location.hash = 'contact';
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
        if (window.location.hash === '#contact' || window.location.hash === '#user-data' || window.location.hash === '#admin') {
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

  // Jeśli jesteśmy w widoku admina, renderujemy od razu układ panelu (bez publicznego navbara/stopki)
  if (currentPage === 'admin') {
    return <AdminLayout />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black">
      {/* Pasek nawigacyjny */}
      <Navbar
        user={user}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onOpenRegister={() => setIsRegisterModalOpen(true)}
        onLogout={handleLogout}
        isBackendConnected={isBackendConnected}
        currentPage={currentPage as 'home' | 'contact'}
        onNavigate={handleNavigate}
      />

      {/* Główna zawartość */}
      <main className="flex-grow">
        {currentPage === 'contact' ? (
          <ContactPage onBackToHome={() => handleNavigate('home')} />
        ) : currentPage === 'user-data' ? (
          <UserDataForm
            user={user}
            onBackToHome={() => handleNavigate('home')}
            onProfileSaved={(profile: UserProfileData) => {
              if (user) {
                setUser({
                  ...user,
                  profile,
                });
              }
            }}
          />
        ) : (
          <>
            <Hero onScrollToOrder={scrollToOrder} onScrollToSpecs={scrollToSpecs} />
            <PrinterShowcase status={printerStatus} />
            <OrderForm user={user} onOrderSuccess={(order) => setSuccessOrder(order)} />
          </>
        )}
      </main>

      {/* Stopka */}
      <Footer currentPage={currentPage as 'home' | 'contact'} onNavigate={handleNavigate} />

      {/* Modale */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(loggedUser) => setUser(loggedUser)}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
      />

      {/* Modal Rejestracji w Popupie */}
      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onRegisterSuccess={(registeredUser) => {
          setUser(registeredUser);
        }}
        onSwitchToLogin={() => {
          setIsRegisterModalOpen(false);
          setIsLoginModalOpen(true);
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          // Opcjonalnie: automatyczne przekierowanie do panelu po zalogowaniu jako admin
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