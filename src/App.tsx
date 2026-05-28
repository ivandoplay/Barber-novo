import React, { useState, useEffect } from 'react';
import { 
  Scissors, Users, Calendar, Coins, UserCheck, Sparkles, 
  MapPin, ShieldCheck, Heart, Award, Star, Settings, MessageSquare,
  Lock, Unlock, KeyRound, LogOut, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Subcomponents and State
import ClientPortal from './components/ClientPortal';
import BarberDashboard from './components/BarberDashboard';
import { 
  INITIAL_SERVICES, 
  INITIAL_BOOKINGS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_PORTFOLIO, 
  INITIAL_CLIENTS 
} from './data';
import { Service, Booking, Transaction, DailyCash, PortfolioItem, Client } from './types';

export default function App() {
  const [currentTime] = useState<string>('2026-05-28T12:06:44Z');

  // Master App state with localStorage safety hydration
  const [services, setServices] = useState<Service[]>(() => {
    const saved = localStorage.getItem('vieira_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('vieira_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('vieira_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [dailyCash, setDailyCash] = useState<DailyCash>(() => {
    const saved = localStorage.getItem('vieira_daily_cash');
    return saved ? JSON.parse(saved) : { isOpen: true, openingBalance: 150.00 };
  });

  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('vieira_portfolio');
    return saved ? JSON.parse(saved) : INITIAL_PORTFOLIO;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('vieira_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  // Current selected view channel: 'client' OR 'barber'
  const [currentPortal, setCurrentPortal] = useState<'client' | 'barber'>('client');

  // Discrete PIN code control (The correct PIN is 2017 from the official establishment date)
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<boolean>(false);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('vieira_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('vieira_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('vieira_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('vieira_daily_cash', JSON.stringify(dailyCash));
  }, [dailyCash]);

  useEffect(() => {
    localStorage.setItem('vieira_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('vieira_clients', JSON.stringify(clients));
  }, [clients]);


  // ==========================================
  // CRM CLIENTS SYNC UTILITY
  // ==========================================
  const syncOrAddClient = (booking: Omit<Booking, 'id' | 'status' | 'rating'>) => {
    // Basic phone matching to increment total spent and frequencies
    setClients(prevClients => {
      const matchIndex = prevClients.findIndex(c => c.phone === booking.customerPhone);
      const servPrice = services.find(s => s.id === booking.serviceId)?.price || 0;

      if (matchIndex !== -1) {
        // Customer exists, update frequencies
        const updated = [...prevClients];
        updated[matchIndex] = {
          ...updated[matchIndex],
          name: booking.customerName, // Keep name synchronized
          visitsCount: updated[matchIndex].visitsCount + 1,
          totalSpent: updated[matchIndex].totalSpent + servPrice
        };
        return updated;
      } else {
        // New customer dynamic creation
        const newCli: Client = {
          phone: booking.customerPhone,
          name: booking.customerName,
          visitsCount: 1,
          totalSpent: servPrice,
          preferences: 'Registrado via auto-agendamento digital.',
          notes: booking.notes || ''
        };
        return [...prevClients, newCli];
      }
    });
  };


  // ==========================================
  // ACTION HANDLERS STATE HANDLERS
  // ==========================================

  // Customer adds booking
  const handleAddNewBooking = (newBookingData: Omit<Booking, 'id' | 'status' | 'rating'>) => {
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      status: 'confirmed', // Confirms automatically to keep the experience fast
      ...newBookingData
    };

    setBookings(prev => [newBooking, ...prev]);
    
    // Sync to CRM statistics
    syncOrAddClient(newBookingData);

    // Register dynamic Financial Entrance Transaction if completed automatically
    const servObj = services.find(s => s.id === newBookingData.serviceId);
    if (servObj) {
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        type: 'entrada',
        amount: servObj.price,
        description: `Reservado: ${servObj.name} - ${newBookingData.customerName}`,
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        date: newBookingData.date
      };
      setTransactions(prevTxs => [newTx, ...prevTxs]);
    }
  };

  // Cancel reservation
  const handleCancelBooking = (bookingId: string) => {
    setBookings(prev => 
      prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b)
    );

    // Filter corresponding Transaction records as cancelled or log reverse transaction
    const targetBk = bookings.find(b => b.id === bookingId);
    if (targetBk) {
      const servObj = services.find(s => s.id === targetBk.serviceId);
      if (servObj) {
        const refundTx: Transaction = {
          id: `tx-refund-${Date.now()}`,
          type: 'saida',
          amount: servObj.price,
          description: `Estorno/Cancelado: ${targetBk.customerName}`,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          date: targetBk.date
        };
        setTransactions(prev => [refundTx, ...prev]);
      }
    }
  };

  // Add review rating
  const handleAddReview = (bookingId: string, stars: number, comment: string) => {
    setBookings(prev => 
      prev.map(b => b.id === bookingId ? { 
        ...b, 
        rating: { 
          stars, 
          comment, 
          date: new Date().toISOString().split('T')[0] 
        } 
      } : b)
    );
  };

  // Confirm booking state update (Barber dashboard)
  const handleConfirmBooking = (id: string) => {
    setBookings(prev => 
      prev.map(b => b.id === id ? { ...b, status: 'confirmed' } : b)
    );
  };

  // Reschedule booking (Barber dashboard)
  const handleRescheduleBooking = (id: string, newTime: string) => {
    setBookings(prev => 
      prev.map(b => b.id === id ? { ...b, timeSlot: newTime, status: 'confirmed' } : b)
    );
  };

  // Add transaction (Barber manual entry/outcome)
  const handleAddTransaction = (newTx: Omit<Transaction, 'id' | 'date'>) => {
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      date: '2026-05-28', // Attaching directly to today
      ...newTx
    };
    setTransactions(prev => [tx, ...prev]);
  };

  // Toggle Cash Register state
  const handleToggleCashRegister = (isOpen: boolean, balance: number) => {
    setDailyCash({
      isOpen,
      openingBalance: balance,
      openedAt: isOpen ? new Date().toISOString() : dailyCash.openedAt,
      closedAt: !isOpen ? new Date().toISOString() : dailyCash.closedAt
    });
  };

  // Services additions/edits
  const handleUpdateService = (updated: Service) => {
    setServices(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleAddService = (newService: Service) => {
    setServices(prev => [...prev, newService]);
  };

  const handleDeleteService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  // Update notes
  const handleUpdateClientNotes = (phone: string, notes: string, preferences: string) => {
    setClients(prev => prev.map(c => c.phone === phone ? { ...c, notes, preferences } : c));
  };

  // Portfolio posts additions/deletions
  const handleAddPortfolioItem = (newItem: PortfolioItem) => {
    setPortfolio(prev => [newItem, ...prev]);
  };

  const handleDeletePortfolioItem = (id: string) => {
    setPortfolio(prev => prev.filter(p => p.id !== id));
  };

  // Restrict access PIN checker (Establishment Year is 2017)
  const handlePinKeyPress = (val: string) => {
    if (val === 'clear') {
      setPinInput('');
      setPinError(false);
    } else if (val === 'back') {
      setPinInput(prev => prev.slice(0, -1));
      setPinError(false);
    } else {
      if (pinInput.length < 4) {
        const nextVal = pinInput + val;
        setPinInput(nextVal);
        setPinError(false);

        if (nextVal === '2017') {
          // Play micro animation delay
          setTimeout(() => {
            setCurrentPortal('barber');
            setShowPinModal(false);
            setPinInput('');
          }, 350);
        } else if (nextVal.length === 4) {
          setTimeout(() => {
            setPinError(true);
            setPinInput('');
          }, 250);
        }
      }
    }
  };

  // Fast developer tool: Reset system to clean defaults
  const handleSystemRestoreDefault = () => {
    if (confirm('Deseja resetar o sistema para as configurações de fábrica originais?')) {
      localStorage.clear();
      setServices(INITIAL_SERVICES);
      setBookings(INITIAL_BOOKINGS);
      setTransactions(INITIAL_TRANSACTIONS);
      setPortfolio(INITIAL_PORTFOLIO);
      setClients(INITIAL_CLIENTS);
      setDailyCash({ isOpen: true, openingBalance: 150.00 });
      alert('Sistema de agendamentos Vieira restaurado com sucesso!');
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] text-zinc-100 flex flex-col md:flex-row font-sans selection:bg-[#C40000] selection:text-white">
      
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-80 bg-[#0d0d0f] border-r border-zinc-800/80 p-6 shrink-0 justify-between sticky top-0 h-screen">
        <div className="space-y-8">
          
          {/* Brand/System Logo - Recreated from the uploaded Barbearia Vieira logo */}
          <div className="relative bg-[#111113]/80 p-4 rounded-2xl border border-zinc-800/80 flex flex-col items-center justify-center text-center overflow-hidden shadow-xl">
            {/* Soft striped details */}
            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(45deg,#c40000_25%,transparent_25%),linear-gradient(-45deg,#c40000_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#1e4e8c_75%),linear-gradient(-45deg,transparent_75%,#1e4e8c_75%)] bg-[size:16px_16px] pointer-events-none" />
            
            <div className="relative flex items-center justify-center gap-3.5 mb-2.5 w-full">
              {/* Left Barber Pole */}
              <div className="w-2.5 h-14 bg-white border border-zinc-700 rounded-full flex flex-col justify-between overflow-hidden relative shrink-0">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-black/30 pointer-events-none z-10" />
                <div className="h-full w-full barber-pole-border" />
              </div>

              {/* Center Medallion Badge (Secret portal entrance) */}
              <button
                onClick={() => {
                  if (currentPortal === 'client') {
                    setPinInput('');
                    setPinError(false);
                    setShowPinModal(true);
                  }
                }}
                className="w-16 h-16 rounded-full border border-red-500/30 flex items-center justify-center bg-zinc-950 p-1 shadow-lg shadow-black/80 relative z-10 cursor-pointer hover:border-[#C40000]/60 hover:scale-105 active:scale-95 transition-all duration-300"
                title="Acesso Administrativo"
              >
                <div className="w-full h-full rounded-full border border-zinc-800/80 bg-[#0d0d0f] flex items-center justify-center flex-col relative overflow-hidden">
                  <Scissors className="w-5 h-5 text-[#C40000] drop-shadow-[0_2px_4px_rgba(196,0,0,0.4)] animate-pulse" />
                  <span className="text-[7px] font-mono text-zinc-500 tracking-wider font-extrabold uppercase mt-1">2017</span>
                </div>
              </button>

              {/* Right Barber Pole */}
              <div className="w-2.5 h-14 bg-white border border-zinc-700 rounded-full flex flex-col justify-between overflow-hidden relative shrink-0">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-black/30 pointer-events-none z-10" />
                <div className="h-full w-full barber-pole-border" />
              </div>
            </div>

            <div className="space-y-1 relative z-10">
              <h1 className="font-display font-black tracking-tight text-base leading-none text-white whitespace-nowrap">
                BARBEARIA <span className="text-[#C40000] drop-shadow-[0_0_8px_rgba(196,0,0,0.3)]">VIEIRA</span>
              </h1>
              <p className="text-[9px] text-zinc-500 font-mono tracking-wider uppercase font-bold">
                Since 2017
              </p>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/10 border border-emerald-900/30 text-[9px] text-emerald-500 font-mono font-bold mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>86 98190-7478</span>
              </div>
            </div>
          </div>

          <div className="h-px bg-zinc-800/60" />

          {/* Conditional Sidebar Navigation Content */}
          {currentPortal === 'client' ? (
            <div className="space-y-6">
              {/* Service Hours Panel */}
              <div className="bg-[#121214]/60 border border-zinc-900 rounded-2xl p-4 space-y-3">
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest font-bold">Funcionamento</p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-zinc-950/40 p-2 rounded-lg border border-zinc-900/40">
                    <span className="text-zinc-400">Terça a Sexta</span>
                    <span className="font-bold text-zinc-200">09h às 19h</span>
                  </div>
                  <div className="flex justify-between items-center bg-zinc-950/40 p-2 rounded-lg border border-zinc-900/40">
                    <span className="text-zinc-400">Sábado</span>
                    <span className="font-bold text-zinc-200">08h às 19h</span>
                  </div>
                  <div className="flex justify-between items-center text-zinc-550 italic p-1.5 pl-2 font-mono text-[10px]">
                    <span>Domingo e Segunda</span>
                    <span>Fechado</span>
                  </div>
                </div>
              </div>

              {/* Secure Booking Policy indicator */}
              <div className="bg-zinc-950/40 rounded-2xl p-4 border border-zinc-900/40 space-y-2">
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest font-bold">Auto-Agendamento</p>
                <p className="text-[11px] text-zinc-405 leading-relaxed">
                  Agende seu horário com segurança em poucos segundos. Nenhuma taxa de reserva é cobrada online.
                </p>
              </div>
            </div>
          ) : (
            /* Admin view options: Show highly elegant return selector */
            <div className="space-y-4">
              <div className="p-3 bg-blue-950/15 border border-blue-900/40 text-blue-400 rounded-2xl text-[11px] font-mono flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                <span>MODO GERENCIAL ATIVO</span>
              </div>

              <button
                onClick={() => setCurrentPortal('client')}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 bg-zinc-900 hover:bg-[#c40000]/10 hover:text-white text-zinc-300 border border-zinc-800 hover:border-[#c40000]/30 rounded-2xl text-xs font-semibold transition duration-300 shadow-md"
              >
                <LogOut className="w-4 h-4 text-zinc-500" />
                Sair do Painel Admin
              </button>
            </div>
          )}

          {/* Local storage / status summary widget */}
          <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900/80 space-y-2 text-xs">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[9px] text-zinc-500 font-mono">STATUS DO CANAL:</span>
              <span className="flex items-center gap-1.5 text-green-500 font-mono font-bold text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                ONLINE
              </span>
            </div>
            <div className="h-px bg-zinc-900" />
            <div className="space-y-1 text-[9.5px] text-zinc-500 font-mono">
              <p className="flex justify-between">
                <span>Versão Comercial:</span>
                <span className="text-zinc-300 font-bold">v3.8.2-VIP</span>
              </p>
              <p className="flex justify-between">
                <span>Banco de Dados:</span>
                <span className="text-zinc-300 font-bold">Local Autenticado</span>
              </p>
            </div>
          </div>

        </div>

        <div className="space-y-4 pt-6 border-t border-zinc-900">
          <button
            onClick={handleSystemRestoreDefault}
            className="w-full bg-zinc-950/40 hover:bg-red-950/20 hover:text-red-400 border border-zinc-900 text-[11px] font-mono py-2.5 rounded-xl transition font-bold text-zinc-455"
          >
            🔄 Limpar Banco Local
          </button>
          <div className="text-[10px] text-zinc-600 font-mono leading-tight">
            <p>Barbearia Vieira S.A • 2026</p>
            <p className="text-[9px] text-zinc-700 mt-0.5">CNPJ: 12.345.678/0001-90</p>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR (WITH ULTRA-DISCREET ACCESS TO ADMIN) */}
      <header className="md:hidden w-full bg-[#0d0d0f] border-b border-zinc-900 sticky top-0 z-40 backdrop-blur-md bg-opacity-95 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (currentPortal === 'client') {
                setPinInput('');
                setPinError(false);
                setShowPinModal(true);
              }
            }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C40000] to-red-900 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            title="Acesso Administrativo"
          >
            <Scissors className="w-3.5 h-3.5 text-white" />
          </button>
          <div>
            <h1 className="font-display font-black tracking-tight text-sm text-white leading-none">
              BARBEARIA <span className="text-[#C40000]">VIEIRA</span>
            </h1>
            <p className="text-[8px] text-zinc-500 font-mono uppercase tracking-widest mt-0.5">EST. 2017 • (86) 98190-7478</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5">
          {currentPortal === 'barber' && (
            <button
              onClick={() => setCurrentPortal('client')}
              className="px-2.5 py-1 text-[10px] font-mono font-bold text-red-505 bg-[#C40000]/10 border border-[#C40000]/20 rounded-lg flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" />
              Sair Admin
            </button>
          )}

          {/* Quick technical hard disk reset button */}
          <button
            onClick={handleSystemRestoreDefault}
            className="p-2 bg-zinc-950/40 hover:bg-zinc-900 border border-zinc-900/40 rounded-xl text-zinc-700 transition"
            title="Resetar Banco"
          >
            🔄
          </button>
        </div>
      </header>

      {/* Main viewport area - full width responsive layout */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col justify-start relative overflow-y-auto">
        <AnimatePresence mode="wait">
          {currentPortal === 'client' ? (
            <motion.div
              key="client-portal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col bg-zinc-950/40 border border-zinc-900 rounded-3xl p-3 sm:p-6 shadow-2xl"
            >
              <ClientPortal
                services={services}
                bookings={bookings}
                portfolio={portfolio}
                clientsCount={clients.length}
                onBookAppointment={handleAddNewBooking}
                onCancelAppointment={handleCancelBooking}
                onAddReview={handleAddReview}
                currentTime={currentTime}
              />
            </motion.div>
          ) : (
            <motion.div
              key="barber-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col bg-zinc-950/40 border border-[#1E4E8C]/20 rounded-3xl p-3 sm:p-6 shadow-2xl"
            >
              <BarberDashboard
                services={services}
                bookings={bookings}
                transactions={transactions}
                dailyCash={dailyCash}
                portfolio={portfolio}
                clients={clients}
                onConfirmBooking={handleConfirmBooking}
                onCancelBooking={handleCancelBooking}
                onRescheduleBooking={handleRescheduleBooking}
                onAddTransaction={handleAddTransaction}
                onToggleCashRegister={handleToggleCashRegister}
                onUpdateService={handleUpdateService}
                onAddService={handleAddService}
                onDeleteService={handleDeleteService}
                onUpdateClientNotes={handleUpdateClientNotes}
                onAddPortfolioItem={handleAddPortfolioItem}
                onDeletePortfolioItem={handleDeletePortfolioItem}
                currentTime={currentTime}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* PIN MODAL FOR DISCREET ADMIN GATEWAY */}
      <AnimatePresence>
        {showPinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-xs bg-[#0c0c0e] border border-zinc-800 rounded-3xl p-6 shadow-2xl relative space-y-6 text-center"
            >
              <button
                onClick={() => {
                  setShowPinModal(false);
                  setPinInput('');
                  setPinError(false);
                }}
                className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 font-mono text-sm px-2 py-1 rounded-lg"
              >
                ✕
              </button>

              <div className="space-y-1 pt-2">
                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-[#C40000]">
                  <KeyRound className="w-5 h-5 animate-pulse" />
                </div>
                <h3 className="font-display font-bold uppercase tracking-wide text-xs text-zinc-200 mt-2">Área Restrita</h3>
                <p className="text-[10px] text-zinc-500 font-mono">Digite a senha de 4 dígitos</p>
              </div>

              {/* PIN Indicators */}
              <div className="flex justify-center gap-4 py-2">
                {[0, 1, 2, 3].map((index) => {
                  const hasValue = index < pinInput.length;
                  return (
                    <div
                      key={index}
                      className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                        pinError 
                          ? 'bg-red-500 animate-bounce' 
                          : hasValue 
                            ? 'bg-[#C40000] scale-110 shadow-[0_0_8px_rgba(196,0,0,0.5)]' 
                            : 'bg-zinc-850 border border-zinc-800'
                      }`}
                    />
                  );
                })}
              </div>

              {pinError && (
                <p className="text-[10px] text-red-500 font-bold font-mono animate-pulse">
                  ⚠️ Senha incorreta! Tente novamente.
                </p>
              )}

              {/* Keyboard layout */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Limpar', '0', 'back'].map((key) => {
                  const isControl = key === 'Limpar' || key === 'back';
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        if (key === 'Limpar') handlePinKeyPress('clear');
                        else if (key === 'back') handlePinKeyPress('back');
                        else handlePinKeyPress(key);
                      }}
                      className={`aspect-square sm:aspect-auto sm:py-3.5 rounded-xl flex items-center justify-center text-xs font-mono font-bold transition-all duration-150 ${
                        isControl 
                          ? 'bg-zinc-900/40 text-zinc-550 active:bg-zinc-900 hover:text-zinc-350 text-[10px]' 
                          : 'bg-zinc-905 text-zinc-100 hover:bg-zinc-850 active:bg-[#C40000]/10 border border-zinc-850/60 active:border-[#C40000]/30'
                      }`}
                    >
                      {key === 'back' ? '⌫' : key}
                    </button>
                  );
                })}
              </div>

              <p className="text-[8.5px] text-zinc-600 font-mono leading-relaxed">
                Dica: O código de acesso é o ano de fundação (Since XXXX) estampado no medalhão oficial da Vieira.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
