import React, { useState } from 'react';
import { 
  Headphones, 
  Search, 
  Filter, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Send, 
  User, 
  Mail, 
  MessageSquare,
  ArrowUpRight,
  X
} from 'lucide-react';

interface Ticket {
  id: string;
  name: string;
  email: string;
  department: 'support' | 'admin';
  subject: string;
  message: string;
  status: 'Otwarte' | 'W toku' | 'Zamknięte';
  date: string;
  replies: { sender: 'admin' | 'user'; text: string; date: string }[];
}

// Przykładowe zgłoszenia (symulacja danych z bazy / formularza kontaktowego)
const initialTickets: Ticket[] = [
  {
    id: 'ORD-1234',
    name: 'Jan Kowalski',
    email: 'jan@example.com',
    department: 'support',
    subject: 'Pytanie o dobór materiału ABS na K1 Max',
    message: 'Cześć, czy przy wydruku z ABS na Creality K1 Max konieczne jest użycie specjalnego kleju na stół? Jaka temperatura stołu jest zalecana?',
    status: 'Otwarte',
    date: '2026-06-06 14:22',
    replies: []
  },
  {
    id: 'ORD-1235',
    name: 'Anna Nowak',
    email: 'anna@example.com',
    department: 'admin',
    subject: 'Faktura VAT do zamówienia #582',
    message: 'Dzień dobry, proszę o korektę danych na fakturze VAT dla firmy TechSolutions. NIP został wpisany błędnie.',
    status: 'W toku',
    date: '2026-06-05 10:15',
    replies: [
      { sender: 'admin', text: 'Dzień dobry, sprawdzamy dane w systemie i przygotujemy korektę.', date: '2026-06-05 11:00' }
    ]
  }
];

export const SupportAdminPage: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('Wszystkie');
  const [replyText, setReplyText] = useState<string>('');

  // Obsługa wysłania odpowiedzi
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    const newReply = {
      sender: 'admin' as const,
      text: replyText.trim(),
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const updatedTickets = tickets.map((t) => {
      if (t.id === selectedTicket.id) {
        const updated = {
          ...t,
          status: 'W toku' as const,
          replies: [...t.replies, newReply]
        };
        setSelectedTicket(updated);
        return updated;
      }
      return t;
    });

    setTickets(updatedTickets);
    setReplyText('');
  };

  // Zmiana statusu zgłoszenia
  const handleStatusChange = (newStatus: Ticket['status']) => {
    if (!selectedTicket) return;

    const updatedTickets = tickets.map((t) => {
      if (t.id === selectedTicket.id) {
        const updated = { ...t, status: newStatus };
        setSelectedTicket(updated);
        return updated;
      }
      return t;
    });

    setTickets(updatedTickets);
  };

  // Filtrowanie zgłoszeń
  const filteredTickets = tickets.filter((t) => {
    if (filterStatus === 'Wszystkie') return true;
    return t.status === filterStatus;
  });

  const getStatusBadge = (status: Ticket['status']) => {
    switch (status) {
      case 'Otwarte':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'W toku':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Zamknięte':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Nagłówek zakładki */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Headphones className="w-7 h-7 text-cyan-400" />
            Obsługa Supportu i Zgłoszeń
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Zarządzaj wiadomościami od użytkowników z formularza kontaktowego oraz odpowiadaj na zapytania techniczne.
          </p>
        </div>

        {/* Filtry statusu */}
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          {['Wszystkie', 'Otwarte', 'W toku', 'Zamknięte'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === status
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Główna siatka / Tabela zgłoszeń */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <th className="py-4 px-6">ID / Użytkownik</th>
                <th className="py-4 px-6">Dział</th>
                <th className="py-4 px-6">Temat zgłoszenia</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Data</th>
                <th className="py-4 px-6 text-right">Akcja</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Brak zgłoszeń spełniających kryteria.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white">{ticket.name}</div>
                      <div className="text-xs text-slate-400">{ticket.email}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium ${
                        ticket.department === 'support' 
                          ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                          : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}>
                        {ticket.department === 'support' ? 'Wsparcie Klienta' : 'Administracja'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-medium text-white max-w-xs truncate">
                      {ticket.subject}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border ${getStatusBadge(ticket.status)}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {ticket.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-400">
                      {ticket.date}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-semibold transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Odpowiedz</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal / Panel szczegółów i odpowiadania na zgłoszenie */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Nagłówek modala */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                    {selectedTicket.id}
                  </span>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded border ${getStatusBadge(selectedTicket.status)}`}>
                    {selectedTicket.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{selectedTicket.subject}</h2>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Zawartość / Konwersacja */}
            <div className="p-6 overflow-y-auto space-y-6 flex-grow">
              
              {/* Informacje o nadawcy */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-cyan-400 font-bold">
                    {selectedTicket.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{selectedTicket.name}</p>
                    <p className="text-slate-400">{selectedTicket.email}</p>
                  </div>
                </div>
                <div className="text-right text-slate-500">
                  <p>Utworzono:</p>
                  <p className="font-medium text-slate-400">{selectedTicket.date}</p>
                </div>
              </div>

              {/* Oryginalna wiadomość */}
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 text-sm text-slate-200 space-y-2">
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Wiadomość początkowa:</p>
                <p className="leading-relaxed">{selectedTicket.message}</p>
              </div>

              {/* Historia odpowiedzi */}
              {selectedTicket.replies.length > 0 && (
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Historia odpowiedzi:</p>
                  {selectedTicket.replies.map((reply, index) => (
                    <div 
                      key={index} 
                      className={`p-4 rounded-2xl text-sm border ${
                        reply.sender === 'admin' 
                          ? 'bg-cyan-950/20 border-cyan-500/30 text-slate-200 ml-4' 
                          : 'bg-slate-950/40 border-slate-800 text-slate-300 mr-4'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5 text-slate-400 font-medium">
                        <span>{reply.sender === 'admin' ? '🛡️ Administrator (Ty)' : selectedTicket.name}</span>
                        <span>{reply.date}</span>
                      </div>
                      <p className="leading-relaxed">{reply.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Zmiana statusu */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase">Zmień status zgłoszenia:</span>
                <div className="flex gap-2">
                  {(['Otwarte', 'W toku', 'Zamknięte'] as Ticket['status'][]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        selectedTicket.status === st
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Formularz wpisywania odpowiedzi */}
            <form onSubmit={handleSendReply} className="p-4 border-t border-slate-800 bg-slate-950/80 flex gap-3">
              <input
                type="text"
                placeholder="Wpisz odpowiedź dla użytkownika..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-grow px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm flex items-center gap-2 transition-all shadow-md shadow-cyan-500/20 active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>Wyślij</span>
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};