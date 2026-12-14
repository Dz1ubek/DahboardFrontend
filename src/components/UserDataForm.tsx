import React, { useState, useEffect, useMemo } from 'react';
import {
  User as UserIcon,
  Mail,
  MapPin,
  FileText,
  Building2,
  Check,
  Loader2,
  AlertCircle,
  Save,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Receipt,
  LogIn,
  Package,
  Hash,
} from 'lucide-react';
import { api } from '../api';
import { User, UserProfileData } from '../types';

interface UserDataFormProps {
  user: User | null;
  onProfileSaved?: (profile: UserProfileData) => void;
  onBackToHome?: () => void;
  onGoToOrder?: () => void;
  onOpenLogin?: () => void;
}

export const UserDataForm: React.FC<UserDataFormProps> = ({
  user,
  onProfileSaved,
  onBackToHome,
  onGoToOrder,
  onOpenLogin,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');

  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');

  const [sameAsAddressForInvoice, setSameAsAddressForInvoice] = useState(true);
  const [invoiceStreet, setInvoiceStreet] = useState('');
  const [invoicePostalCode, setInvoicePostalCode] = useState('');
  const [invoiceCity, setInvoiceCity] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [nip, setNip] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Wczytanie zapisanych danych z localStorage przy starcie
  useEffect(() => {
    const savedRaw = localStorage.getItem('user_profile_data');
    if (savedRaw) {
      try {
        const saved: UserProfileData = JSON.parse(savedRaw);
        setFirstName(saved.firstName || '');
        setLastName(saved.lastName || '');
        setEmail(saved.email || '');
        setStreet(saved.address?.street || '');
        setPostalCode(saved.address?.postalCode || '');
        setCity(saved.address?.city || '');
        setSameAsAddressForInvoice(saved.sameAsAddressForInvoice ?? true);
        setInvoiceStreet(saved.invoiceAddress?.street || '');
        setInvoicePostalCode(saved.invoiceAddress?.postalCode || '');
        setInvoiceCity(saved.invoiceAddress?.city || '');
        setCompanyName(saved.companyName || '');
        setNip(saved.nip || '');
      } catch {
        // Ignoruj niepoprawny JSON w localStorage
      }
    }
  }, []);

  // Uzupełnienie imienia, nazwiska i e-maila po zalogowaniu lub rejestracji
  useEffect(() => {
    if (!user) return;
    if (user.firstName) {
      setFirstName((prev) => prev || user.firstName || '');
    } else if (user.name && !firstName) {
      const parts = user.name.split(' ');
      setFirstName(parts[0] || '');
      if (parts.length > 1 && !lastName) {
        setLastName(parts.slice(1).join(' '));
      }
    }
    if (user.lastName) {
      setLastName((prev) => prev || user.lastName || '');
    }
    if (user.email) {
      setEmail((prev) => prev || user.email);
    }
    if (user.profile) {
      setStreet((prev) => prev || user.profile?.address.street || '');
      setPostalCode((prev) => prev || user.profile?.address.postalCode || '');
      setCity((prev) => prev || user.profile?.address.city || '');
    }
  }, [user]);

  const initials = useMemo(() => {
    const f = firstName.trim()[0] || user?.name?.trim()[0] || '';
    const l = lastName.trim()[0] || user?.name?.trim().split(/\s+/)[1]?.[0] || '';
    return (f + l).toUpperCase() || '?';
  }, [firstName, lastName, user]);

  const displayName = useMemo(() => {
    const full = `${firstName.trim()} ${lastName.trim()}`.trim();
    return full || user?.name || 'Nowy użytkownik';
  }, [firstName, lastName, user]);

  const personalComplete = Boolean(firstName.trim() && lastName.trim() && email.trim());
  const addressComplete = Boolean(street.trim() && postalCode.trim() && city.trim());
  const invoiceComplete = sameAsAddressForInvoice
    ? addressComplete
    : Boolean(invoiceStreet.trim() && invoicePostalCode.trim() && invoiceCity.trim());

  const completionPercentage = useMemo(() => {
    const requiredFields = [
      firstName.trim(),
      lastName.trim(),
      email.trim(),
      street.trim(),
      postalCode.trim(),
      city.trim(),
      ...(sameAsAddressForInvoice
        ? []
        : [invoiceStreet.trim(), invoicePostalCode.trim(), invoiceCity.trim()]),
    ];
    const filled = requiredFields.filter(Boolean).length;
    return Math.round((filled / requiredFields.length) * 100);
  }, [
    firstName,
    lastName,
    email,
    street,
    postalCode,
    city,
    sameAsAddressForInvoice,
    invoiceStreet,
    invoicePostalCode,
    invoiceCity,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(false);

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setErrorMessage('Proszę uzupełnić imię, nazwisko oraz adres e-mail.');
      return;
    }

    if (!street.trim() || !postalCode.trim() || !city.trim()) {
      setErrorMessage('Proszę uzupełnić pełny adres zamieszkania.');
      return;
    }

    if (
      !sameAsAddressForInvoice &&
      (!invoiceStreet.trim() || !invoicePostalCode.trim() || !invoiceCity.trim())
    ) {
      setErrorMessage('Proszę uzupełnić pełne dane zamieszkania do faktury.');
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    const address = {
      street: street.trim(),
      postalCode: postalCode.trim(),
      city: city.trim(),
    };

    const payload: UserProfileData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      address,
      sameAsAddressForInvoice,
      invoiceAddress: sameAsAddressForInvoice
        ? { ...address }
        : {
            street: invoiceStreet.trim(),
            postalCode: invoicePostalCode.trim(),
            city: invoiceCity.trim(),
          },
      companyName: companyName.trim() || undefined,
      nip: nip.trim() || undefined,
    };

    try {
      const saved = await api.saveUserProfile(payload);
      setIsLoading(false);
      setIsSaved(true);
      onProfileSaved?.(saved);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Wystąpił błąd podczas zapisywania danych.');
    }
  };

  const inputClassName =
    'w-full pl-10 pr-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all';

  return (
    <section id="user-data-section" className="py-10 lg:py-16 relative overflow-hidden min-h-[calc(100vh-80px)]">
      {/* Tło ambient glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[820px] h-[420px] bg-gradient-to-tr from-blue-600/15 via-indigo-500/10 to-cyan-400/15 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-20 right-10 w-[400px] h-[400px] bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Górna nawigacja */}
        {onBackToHome && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-all text-sm font-medium group active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Powrót do strony głównej</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Dane synchronizowane z profilem i pamięcią lokalną</span>
            </div>
          </div>
        )}

        {/* Nagłówek / Hero Profilu */}
        <div className="relative mb-10 rounded-3xl bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-slate-950 border border-slate-800/90 p-6 sm:p-8 shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-cyan-500/15 via-blue-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {/* Awatar z gradientową obwódką */}
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 p-0.5 shadow-xl shadow-cyan-500/20">
                  <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 to-blue-400">
                    {initials}
                  </div>
                </div>
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-950 ${
                    user ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  title={user ? 'Konto aktywne' : 'Niezalogowany'}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[11px] font-semibold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    Profil Klienta & Faktura
                  </span>
                  {user ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-semibold">
                      {user.token === 'demo-jwt-token-xyz' ? 'Konto Demo' : 'Zalogowany'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] font-semibold">
                      Tryb gościa
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {displayName}
                </h1>
                <p className="text-sm text-slate-400 mt-0.5">
                  {email.trim() || user?.email || 'Uzupełnij swoje dane kontaktowe, adres dostawy i dane do faktury.'}
                </p>
              </div>
            </div>

            {/* Pasek postępu uzupełnienia profilu */}
            <div className="w-full lg:w-72 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-300">Kompletność profilu</span>
                <span
                  className={`font-bold ${
                    completionPercentage === 100 ? 'text-emerald-400' : 'text-cyan-400'
                  }`}
                >
                  {completionPercentage}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    completionPercentage === 100
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                      : 'bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400'
                  }`}
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${
                    personalComplete
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {personalComplete ? '✓' : '•'} Osobowe
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${
                    addressComplete
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {addressComplete ? '✓' : '•'} Adres
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${
                    invoiceComplete
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {invoiceComplete ? '✓' : '•'} Faktura
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Komunikaty błędów i zapisu */}
        {errorMessage && (
          <div className="mb-8 p-4 rounded-2xl bg-red-950/50 border border-red-500/30 text-red-200 flex items-center gap-3 shadow-lg">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm">{errorMessage}</p>
          </div>
        )}

        {isSaved && (
          <div className="mb-8 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Zapisano pomyślnie!</p>
                <p className="text-xs text-emerald-300/80">
                  Dane użytkownika oraz dane do faktury zostały zaktualizowane.
                </p>
              </div>
            </div>
            {onGoToOrder && (
              <button
                type="button"
                onClick={onGoToOrder}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-200 text-xs font-semibold transition-colors"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Złóż zamówienie</span>
              </button>
            )}
          </div>
        )}

        {/* Główna siatka: Lewy podgląd + Prawy formularz */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Lewa kolumna: Podgląd na żywo & Szybkie akcje */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {/* Wizytówka / Podgląd danych do faktury */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-sm shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-cyan-400" />
                  Podgląd danych do faktury
                </h3>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                  Na żywo
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                    Nabywca / Odbiorca
                  </p>
                  <p className="text-sm font-bold text-white">
                    {companyName.trim() || displayName}
                  </p>
                  {companyName.trim() && (
                    <p className="text-slate-300">{displayName}</p>
                  )}
                  <p className="text-slate-400">{email.trim() || 'brak adresu e-mail'}</p>
                  {nip.trim() && (
                    <p className="text-cyan-400 font-medium pt-1">NIP: {nip.trim()}</p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                    Adres dostawy
                  </p>
                  {addressComplete ? (
                    <>
                      <p className="text-slate-200 font-medium">{street}</p>
                      <p className="text-slate-400">
                        {postalCode} {city}
                      </p>
                    </>
                  ) : (
                    <p className="text-slate-500 italic">Nie uzupełniono adresu</p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                    Adres rozliczeniowy (Faktura)
                  </p>
                  {sameAsAddressForInvoice ? (
                    addressComplete ? (
                      <>
                        <p className="text-slate-200 font-medium">{street}</p>
                        <p className="text-slate-400">
                          {postalCode} {city}
                        </p>
                      </>
                    ) : (
                      <p className="text-slate-500 italic">Taki sam jak adres dostawy</p>
                    )
                  ) : invoiceComplete ? (
                    <>
                      <p className="text-slate-200 font-medium">{invoiceStreet}</p>
                      <p className="text-slate-400">
                        {invoicePostalCode} {invoiceCity}
                      </p>
                    </>
                  ) : (
                    <p className="text-slate-500 italic">Nie uzupełniono adresu do faktury</p>
                  )}
                </div>
              </div>
            </div>

            {/* Zachęta do logowania dla niezalogowanych */}
            {!user && onOpenLogin && (
              <div className="rounded-2xl bg-gradient-to-br from-blue-950/50 to-slate-900/90 border border-blue-500/30 p-5 space-y-3">
                <p className="text-sm font-bold text-white">Chcesz przetestować konto Demo?</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Zaloguj się kontem demonstracyjnym lub własnym kontem, aby automatycznie powiązać dane z zamówieniami.
                </p>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-600/20"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Zaloguj się / Konto Demo</span>
                </button>
              </div>
            )}

            {/* Szybkie przejście do zamówienia */}
            {onGoToOrder && (
              <button
                type="button"
                onClick={onGoToOrder}
                className="w-full p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 text-left flex items-center justify-between gap-3 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Nowe zlecenie druku 3D</p>
                    <p className="text-xs text-slate-400">Prześlij model STL / 3MF</p>
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 rotate-180 group-hover:translate-x-1 transition-all" />
              </button>
            )}
          </aside>

          {/* Prawa kolumna: Formularz */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
            {/* Karta 1: Dane podstawowe */}
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm space-y-5 shadow-xl">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Dane osobowe i kontaktowe</h3>
                    <p className="text-xs text-slate-400">Podstawowe informacje do kontaktu i realizacji</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-cyan-400/70 bg-cyan-500/10 px-2.5 py-1 rounded-lg">
                  01
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Imię
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Jan"
                      className={inputClassName}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Nazwisko
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Kowalski"
                      className={inputClassName}
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Adres e-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jan.kowalski@domena.pl"
                    className={inputClassName}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Karta 2: Adres zamieszkania */}
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm space-y-5 shadow-xl">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Adres zamieszkania i dostawy</h3>
                    <p className="text-xs text-slate-400">Adres wysyłki gotowych wydruków 3D</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-blue-400/70 bg-blue-500/10 px-2.5 py-1 rounded-lg">
                  02
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Ulica i numer domu / mieszkania
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="ul. Drukarska 12/4"
                    className={inputClassName}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Kod pocztowy
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="00-001"
                      className={inputClassName}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Miejscowość
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Warszawa"
                      className={inputClassName}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Karta 3: Dane zamieszkania do faktury */}
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Dane do faktury</h3>
                    <p className="text-xs text-slate-400">Adres rozliczeniowy oraz opcjonalne dane firmy</p>
                  </div>
                </div>

                {/* Nowoczesny przełącznik (Toggle) */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={sameAsAddressForInvoice}
                  onClick={() => setSameAsAddressForInvoice((prev) => !prev)}
                  className="inline-flex items-center gap-3 text-xs text-slate-300 bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-xl hover:border-slate-700 transition-colors self-start sm:self-auto"
                >
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      sameAsAddressForInvoice ? 'bg-cyan-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        sameAsAddressForInvoice ? 'translate-x-4' : 'translate-x-1'
                      }`}
                    />
                  </span>
                  <span className="font-medium">Taki sam jak adres dostawy</span>
                </button>
              </div>

              {!sameAsAddressForInvoice && (
                <div className="space-y-4 pt-1 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Ulica i numer do faktury
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={invoiceStreet}
                        onChange={(e) => setInvoiceStreet(e.target.value)}
                        placeholder="ul. Rozliczeniowa 8"
                        className={inputClassName}
                        required={!sameAsAddressForInvoice}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Kod pocztowy do faktury
                      </label>
                      <div className="relative">
                        <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={invoicePostalCode}
                          onChange={(e) => setInvoicePostalCode(e.target.value)}
                          placeholder="00-001"
                          className={inputClassName}
                          required={!sameAsAddressForInvoice}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Miejscowość do faktury
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={invoiceCity}
                          onChange={(e) => setInvoiceCity(e.target.value)}
                          placeholder="Warszawa"
                          className={inputClassName}
                          required={!sameAsAddressForInvoice}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Opcjonalne dane firmowe do faktury */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800/80">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Nazwa firmy (opcjonalnie)
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="np. Studio 3D Sp. z o.o."
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    NIP (opcjonalnie)
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={nip}
                      onChange={(e) => setNip(e.target.value)}
                      placeholder="np. 1234567890"
                      className={inputClassName}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Przycisk zapisu */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <p className="text-xs text-slate-500">
                Wszystkie pola z gwiazdką lub oznaczone jako wymagane są niezbędne do wystawienia faktury.
              </p>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-base shadow-lg shadow-blue-500/25 hover:shadow-cyan-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-95"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Zapisywanie danych...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Zapisz dane użytkownika</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
