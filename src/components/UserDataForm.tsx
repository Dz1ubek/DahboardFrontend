import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { api } from '../api';
import { User, UserProfileData } from '../types';

interface UserDataFormProps {
  user: User | null;
  onProfileSaved?: (profile: UserProfileData) => void;
  onBackToHome?: () => void;
}

export const UserDataForm: React.FC<UserDataFormProps> = ({
  user,
  onProfileSaved,
  onBackToHome,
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
    'w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors';

  return (
    <section id="user-data-section" className="py-12 lg:py-20 relative overflow-hidden min-h-[calc(100vh-80px)]">
      {/* Tło ambient glow */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-blue-600/15 via-indigo-500/10 to-cyan-400/15 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {onBackToHome && (
          <div className="mb-8">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-all text-sm font-medium group active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Powrót do strony głównej</span>
            </button>
          </div>
        )}

        {/* Nagłówek sekcji */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            Dane Użytkownika & Faktura
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Twoje dane i adres do faktury
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg">
            Uzupełnij dane osobowe, adres zamieszkania oraz dane rozliczeniowe potrzebne do wystawienia faktury za wydruk 3D.
          </p>
        </div>

        {errorMessage && (
          <div className="max-w-4xl mx-auto mb-8 p-4 rounded-xl bg-red-950/50 border border-red-500/30 text-red-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm">{errorMessage}</p>
          </div>
        )}

        {isSaved && (
          <div className="max-w-4xl mx-auto mb-8 p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 flex items-center gap-3">
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-sm">
              Dane użytkownika oraz dane do faktury zostały pomyślnie zapisane!
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">
          {/* Karta 1: Dane podstawowe */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-cyan-400" />
              1. Dane osobowe i kontaktowe
            </h3>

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
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-400" />
              2. Adres zamieszkania
            </h3>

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
                  <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                3. Dane zamieszkania do faktury
              </h3>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs text-slate-300 bg-slate-950/70 border border-slate-800 px-3.5 py-2 rounded-xl hover:border-slate-700 transition-colors">
                <input
                  type="checkbox"
                  checked={sameAsAddressForInvoice}
                  onChange={(e) => setSameAsAddressForInvoice(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
                />
                <span>Takie same jak adres zamieszkania</span>
              </label>
            </div>

            {!sameAsAddressForInvoice && (
              <div className="space-y-4 pt-2">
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
                      <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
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
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-base shadow-lg shadow-blue-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-98"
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
    </section>
  );
};
