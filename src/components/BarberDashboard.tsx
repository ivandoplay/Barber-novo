import React, { useState } from 'react';
import { 
  Scissors, Flame, Crown, Sparkles, Eye, Droplets, Gem, 
  Calendar, Clock, Coins, MessageSquare, Plus, Check, X, 
  Star, MapPin, Heart, Info, Award, User, Phone, CheckCircle,
  TrendingUp, Sparkle, Sliders, Settings, DollarSign, AlertCircle,
  Trash2, Edit3, Camera, Lock, Unlock, TrendingDown, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, Booking, Transaction, DailyCash, PortfolioItem, Client } from '../types';

interface BarberDashboardProps {
  services: Service[];
  bookings: Booking[];
  transactions: Transaction[];
  dailyCash: DailyCash;
  portfolio: PortfolioItem[];
  clients: Client[];
  
  // State update handlers
  onConfirmBooking: (id: string) => void;
  onCancelBooking: (id: string) => void;
  onRescheduleBooking: (id: string, newTime: string) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
  onToggleCashRegister: (isOpen: boolean, amount: number) => void;
  onUpdateService: (service: Service) => void;
  onAddService: (service: Service) => void;
  onDeleteService: (id: string) => void;
  onUpdateClientNotes: (phone: string, notes: string, preferences: string) => void;
  onAddPortfolioItem: (item: PortfolioItem) => void;
  onDeletePortfolioItem: (id: string) => void;
  currentTime: string;
}

export default function BarberDashboard({
  services,
  bookings,
  transactions,
  dailyCash,
  portfolio,
  clients,
  onConfirmBooking,
  onCancelBooking,
  onRescheduleBooking,
  onAddTransaction,
  onToggleCashRegister,
  onUpdateService,
  onAddService,
  onDeleteService,
  onUpdateClientNotes,
  onAddPortfolioItem,
  onDeletePortfolioItem,
  currentTime
}: BarberDashboardProps) {
  // Admin local navigation
  const [activeTab, setActiveTab] = useState<'agenda' | 'clientes' | 'financeiro' | 'servicos' | 'relatorios'>('agenda');

  // Selected date to view agenda (default today "2026-05-28")
  const [agendaDate, setAgendaDate] = useState<string>('2026-05-28');

  // Triggering visual modal/popup controls
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isAddingService, setIsAddingService] = useState<boolean>(false);
  const [selectedClientForNotes, setSelectedClientForNotes] = useState<Client | null>(null);
  const [cashActionAmount, setCashActionAmount] = useState<string>('');
  const [cashActionDesc, setCashActionDesc] = useState<string>('');
  const [cashActionType, setCashActionType] = useState<'entrada' | 'saida'>('entrada');

  // Delay messenger helper
  const [selectedBookingForDelay, setSelectedBookingForDelay] = useState<Booking | null>(null);
  const [delayMinutes, setDelayMinutes] = useState<number>(15);

  // New service form helper states
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceIcon, setNewServiceIcon] = useState('Scissors');
  const [newServiceCat, setNewServiceCat] = useState<'cabelo' | 'barba' | 'combo' | 'outros'>('cabelo');

  // Portfolio addition state
  const [newPortfolioTitle, setNewPortfolioTitle] = useState('');
  const [newPortfolioDesc, setNewPortfolioDesc] = useState('');
  const [newPortfolioBefore, setNewPortfolioBefore] = useState('');
  const [newPortfolioAfter, setNewPortfolioAfter] = useState('');
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false);

  // Filter Bookings of the Selected Agenda Day
  const filteredBookings = bookings.filter(b => b.date === agendaDate);

  // Calculate Urgency Visual Status of the selected scheduler date:
  // 🟢 disponível (< 4 bookings), 🟡 quase cheio (4-7 bookings), 🔴 sem vagas (> 7 bookings or all hours booked)
  const getAgendaUrgencyStatus = (date: string) => {
    const counts = bookings.filter(b => b.date === date && b.status !== 'cancelled').length;
    if (counts === 0) return { label: 'disponível', color: 'text-green-500 bg-green-950/40 border-green-900', bullet: 'bg-green-500' };
    if (counts >= 1 && counts < 4) return { label: 'disponível', color: 'text-green-400 bg-green-950/40 border-green-900', bullet: 'bg-green-500' };
    if (counts >= 4 && counts < 7) return { label: 'agenda quase cheia', color: 'text-amber-500 bg-amber-950/40 border-amber-900', bullet: 'bg-amber-500' };
    return { label: 'sem vagas', color: 'text-red-500 bg-red-950/40 border-red-900', bullet: 'bg-red-500' };
  };

  const currentUrgency = getAgendaUrgencyStatus(agendaDate);

  // Calculate Financial stats
  const selectedDateTransactions = transactions.filter(t => t.date === agendaDate);
  const dailyEarnings = selectedDateTransactions.filter(t => t.type === 'entrada').reduce((sum, t) => sum + t.amount, 0);
  const dailyExpenses = selectedDateTransactions.filter(t => t.type === 'saida').reduce((sum, t) => sum + t.amount, 0);
  
  const weeklyTransactions = transactions.filter(t => {
    // Basic mock check: includes current/prev days in seed
    return t.date === '2026-05-28' || t.date === '2026-05-27';
  });
  const weeklyEarnings = weeklyTransactions.filter(t => t.type === 'entrada').reduce((sum, t) => sum + t.amount, 0);
  const totalCutsCount = bookings.filter(b => b.status === 'confirmed').length;
  const averageTicket = totalCutsCount > 0 ? (transactions.filter(t => t.type === 'entrada').reduce((sum, t) => sum + t.amount, 0) / totalCutsCount) : 0;

  // Handles adding manually entries or expenses to Daily Cash register
  const handleAddTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashActionAmount || !cashActionDesc) return;
    
    onAddTransaction({
      type: cashActionType,
      amount: parseFloat(cashActionAmount),
      description: cashActionDesc,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    });

    setCashActionAmount('');
    setCashActionDesc('');
  };

  // Handles adding new Service
  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName || !newServicePrice) return;

    onAddService({
      id: newServiceName.toLowerCase().replace(/\s+/g, '-'),
      name: newServiceName,
      price: parseFloat(newServicePrice),
      duration: parseInt(newServiceDuration),
      description: newServiceDesc,
      icon: newServiceIcon,
      category: newServiceCat
    });

    setNewServiceName('');
    setNewServicePrice('');
    setNewServiceDesc('');
    setIsAddingService(false);
  };

  // Handles adding new Portfolio item
  const handleCreatePortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPortfolioTitle || !newPortfolioAfter) return;

    onAddPortfolioItem({
      id: `port-${Date.now()}`,
      title: newPortfolioTitle,
      description: newPortfolioDesc,
      beforeImg: newPortfolioBefore || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600',
      afterImg: newPortfolioAfter
    });

    setNewPortfolioTitle('');
    setNewPortfolioDesc('');
    setNewPortfolioBefore('');
    setNewPortfolioAfter('');
    setIsAddingPortfolio(false);
  };

  // Trigger quick Confirmation text on WhatsApp
  const sendConfirmWhatsApp = (bk: Booking) => {
    const servObj = services.find(s => s.id === bk.serviceId);
    const text = `Olá ${bk.customerName}! Sou o Vieira Barbeiro. Passando para confirmar seu horário agendado de *${servObj?.name}* para hoje às *${bk.timeSlot}h*.\n\nTudo certo por aí? Aguardo você! 💈`;
    const url = `https://api.whatsapp.com/send?phone=55${bk.customerPhone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Trigger custom delay notification on WhatsApp
  const sendDelayWhatsApp = (bk: Booking, mins: number) => {
    const text = `Olá ${bk.customerName}, aqui é o Vieira. Tivemos um pequeno imprevisto nos atendimentos anteriores e seu corte irá atrasar cerca de *${mins} minutos*. Peço desculpas pelo atraso! Se precisar adequar seu horário, é só me avisar.`;
    const url = `https://api.whatsapp.com/send?phone=55${bk.customerPhone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setSelectedBookingForDelay(null);
  };

  // Time conversion helper
  const formatDateString = (dateStr: string) => {
    return dateStr.split('-').reverse().join('/');
  };

  return (
    <div id="barber-view" className="flex-1 flex flex-col bg-[#050505] text-[#F5F5F5] min-h-full pb-20 relative font-sans">
      
      {/* Admin header */}
      <div className="bg-[#121214] px-5 py-3 border-b border-zinc-800/80 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C40000] to-[#E01919] flex items-center justify-center font-display font-extrabold text-[#F5F5F5]">
            V
          </div>
          <div>
            <h2 className="text-xs uppercase font-mono text-zinc-500 font-bold">Painel Vieira</h2>
            <h3 className="text-sm font-display font-bold text-zinc-200">Gestão & Finanças</h3>
          </div>
        </div>

        {/* Current status indicators */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-zinc-400 font-semibold bg-zinc-950 px-2 py-0.5 rounded border border-white/5">
            Admin Mode
          </span>
        </div>
      </div>

      {/* Main Container Dashboard */}
      <div className="flex-1 p-4 space-y-5">
        
        {/* AGENDA INTELIGENTE TAB */}
        {activeTab === 'agenda' && (
          <div className="space-y-4">
            
            {/* Live calendar quick-switcher at the top */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-3">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold uppercase tracking-wider font-display flex items-center gap-1 text-zinc-300">
                  <Calendar className="w-3.5 h-3.5 text-[#C40000]" />
                  Selecionar Dia de Agenda:
                </span>
                
                {/* Visual Status indication */}
                <div className={`text-[9px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-full border ${currentUrgency.color} flex items-center gap-1`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${currentUrgency.bullet} animate-pulse`} />
                  {currentUrgency.label}
                </div>
              </div>

              {/* Three days selection shortcuts */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Ontem', date: '2026-05-27' },
                  { label: 'Hoje (28/05)', date: '2026-05-28' },
                  { label: 'Amanhã', date: '2026-05-29' }
                ].map(day => (
                  <button
                    key={day.date}
                    onClick={() => setAgendaDate(day.date)}
                    className={`text-xs py-2 rounded-xl transition font-medium border ${
                      agendaDate === day.date
                        ? 'bg-gradient-to-r from-[#C40000] to-[#E01919] border-[#C40000] text-white font-semibold'
                        : 'bg-zinc-900 border-zinc-850/60 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily statistic highlights */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-zinc-900/60 border border-zinc-900 rounded-xl p-2.5 text-center">
                <p className="text-[8px] text-zinc-500 uppercase font-mono">Agendados</p>
                <p className="text-lg font-display font-extrabold text-white">{filteredBookings.length}</p>
              </div>
              <div className="bg-zinc-900/60 border border-zinc-900 rounded-xl p-2.5 text-center">
                <p className="text-[8px] text-zinc-500 uppercase font-mono">Confirmados</p>
                <p className="text-lg font-display font-extrabold text-green-400">
                  {filteredBookings.filter(b => b.status === 'confirmed').length}
                </p>
              </div>
              <div className="bg-zinc-900/60 border border-zinc-900 rounded-xl p-2.5 text-center">
                <p className="text-[8px] text-zinc-500 uppercase font-mono">Faturamento</p>
                <p className="text-lg font-display font-extrabold text-[#C40000]">
                  R$ {dailyEarnings.toFixed(0)}
                </p>
              </div>
            </div>

            {/* Master Schedule lists */}
            <div className="space-y-3">
              <div className="flex justify-between items-center pl-1">
                <h4 className="text-xs uppercase font-semibold font-display tracking-wider text-zinc-400">
                  Horários Escalados ({formatDateString(agendaDate)})
                </h4>
                
                {/* Action button to block an slot */}
                <button
                  type="button"
                  onClick={() => {
                    const slot = prompt('Qual slot (HH:MM) do horário que você deseja simular bloquear?');
                    if (slot) {
                      onConfirmBooking(slot); // Mocking reservation logic block
                    }
                  }}
                  className="text-[10px] text-amber-500 flex items-center gap-1 hover:underline"
                >
                  <Lock className="w-3 h-3" />
                  Bloquear Período
                </button>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="bg-zinc-950/40 border border-zinc-900 border-dashed rounded-3xl p-8 text-center text-zinc-500 space-y-2">
                  <Clock className="w-8 h-8 text-zinc-700 mx-auto" />
                  <p className="text-xs">Nenhum agendamento programado para este dia.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredBookings.map(bk => {
                    const servObj = services.find(s => s.id === bk.serviceId);
                    return (
                      <div 
                        key={bk.id} 
                        className={`bg-zinc-950 border rounded-2xl p-4 transition ${
                          bk.status === 'cancelled' 
                            ? 'border-zinc-955 opacity-40' 
                            : bk.status === 'pending'
                              ? 'border-amber-500/20 glow-red'
                              : 'border-zinc-900'
                        }`}
                      >
                        
                        {/* Top info and status flag */}
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-white bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded-lg shrink-0">
                              {bk.timeSlot}
                            </span>
                            <div>
                              <h5 className="text-xs font-bold text-[#F5F5F5]">{bk.customerName}</h5>
                              <p className="text-[10px] font-mono text-zinc-500">{bk.customerPhone}</p>
                            </div>
                          </div>

                          <span className={`text-[8px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
                            bk.status === 'confirmed' ? 'bg-green-950/60 text-green-400' :
                            bk.status === 'pending' ? 'bg-amber-950/60 text-amber-500' :
                            'bg-red-950/60 text-red-400'
                          }`}>
                            {bk.status === 'confirmed' ? 'Confirmado' :
                             bk.status === 'pending' ? 'Pendente' : 'Cancelado'}
                          </span>
                        </div>

                        {/* Mid Service detailed block */}
                        <div className="bg-[#121215]/80 p-2.5 rounded-xl border border-zinc-900 flex items-center justify-between text-xs my-2.5">
                          <div className="flex items-center gap-2">
                            <Scissors className="w-3.5 h-3.5 text-[#C40000]" />
                            <span className="font-semibold text-zinc-300">{servObj?.name || 'Serviço Personalizado'}</span>
                          </div>
                          <span className="font-mono font-bold text-zinc-200">
                            R$ {servObj?.price.toFixed(2)}
                          </span>
                        </div>

                        {bk.notes && (
                          <p className="text-[10px] text-zinc-550 italic bg-black/30 p-2 rounded-lg border border-zinc-900 font-mono mb-2.5">
                            📝 Obs: "{bk.notes}"
                          </p>
                        )}

                        {/* Action controllers */}
                        {bk.status !== 'cancelled' && (
                          <div className="pt-2 border-t border-zinc-900/60 flex flex-wrap gap-2 justify-between items-center">
                            
                            {/* Left helper button delay alerts */}
                            <div className="flex gap-1">
                              <button
                                onClick={() => sendConfirmWhatsApp(bk)}
                                className="bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-green-800/20 text-[#25D366] text-[9px] font-bold font-mono uppercase px-2 py-1 rounded-lg flex items-center gap-1.5"
                                title="Enviar lembrete de confirmação de corte"
                              >
                                CONFIRMAR WHATS
                              </button>

                              <button
                                onClick={() => setSelectedBookingForDelay(bk)}
                                className="bg-amber-500/10 hover:bg-amber-500/10 border border-amber-800/10 text-amber-500 text-[9px] font-bold font-mono uppercase px-2 py-1 rounded-lg"
                                title="Avisar cliente de pequeno atraso"
                              >
                                AVISAR ATRASO
                              </button>
                            </div>

                            {/* Right action modifiers */}
                            <div className="flex gap-1.5">
                              {bk.status === 'pending' && (
                                <button
                                  onClick={() => onConfirmBooking(bk.id)}
                                  className="bg-[#C40000] hover:bg-red-600 text-white text-[9px] font-bold uppercase py-1 px-2.5 rounded-lg"
                                >
                                  Aceitar
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  if (confirm('Deseja realmente cancelar este horário?')) {
                                    onCancelBooking(bk.id);
                                  }
                                }}
                                className="bg-zinc-900 hover:bg-zinc-800 text-red-500 text-[9px] font-semibold py-1 px-2 rounded border border-zinc-800"
                              >
                                Rejeitar
                              </button>
                            </div>

                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Delay Messenger Modal */}
            {selectedBookingForDelay && (
              <div className="bg-zinc-900 border border-amber-500/20 rounded-2xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase tracking-wider font-display text-amber-500 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    Enviar Aviso de Atraso
                  </h4>
                  <button onClick={() => setSelectedBookingForDelay(null)} className="text-zinc-400 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-zinc-400">
                  Defina o número de minutos de atraso para {selectedBookingForDelay.customerName}. O sistema montará o rascunho de WhatsApp inteligente:
                </p>

                <div className="flex gap-2">
                  {[10, 15, 20, 30].map(mins => (
                    <button
                      key={mins}
                      onClick={() => setDelayMinutes(mins)}
                      className={`flex-1 py-1.5 rounded-xl border font-mono text-xs transition ${
                        delayMinutes === mins
                          ? 'bg-amber-500 text-black font-extrabold border-amber-500'
                          : 'bg-black border-zinc-900 text-zinc-300 hover:border-amber-500'
                      }`}
                    >
                      +{mins} min
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => sendDelayWhatsApp(selectedBookingForDelay, delayMinutes)}
                  className="w-full bg-[#25D366] text-black font-semibold text-xs py-2 rounded-xl flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 fill-black" />
                  Iniciar Rascunho & Enviar
                </button>
              </div>
            )}

          </div>
        )}

        {/* GESTÃO DE CLIENTES CRM TAB */}
        {activeTab === 'clientes' && (
          <div className="space-y-4">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-display font-bold uppercase">Clientes Cadastrados</h3>
                <p className="text-[10px] font-mono text-zinc-500">Mapeamento de preferências & histórico de visitas</p>
              </div>
              <span className="text-[10px] font-mono uppercase bg-zinc-900/60 px-2.5 py-1 rounded-full border border-zinc-800 text-zinc-400">
                {clients.length} Perfis
              </span>
            </div>

            {/* Grid directory list of custom CRM profiles */}
            <div className="space-y-3">
              {clients.map(cli => (
                <div key={cli.phone} className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-3">
                  
                  {/* Title contacts display */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-400 font-display font-bold">
                        {cli.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white leading-tight">{cli.name}</h4>
                        <p className="text-[10px] font-mono text-zinc-500">{cli.phone}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedClientForNotes(cli)}
                      className="text-[10px] text-amber-500 hover:underline flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      Anotar Notas
                    </button>
                  </div>

                  {/* Frequency scores and cumulative spend stats */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-zinc-950 p-2.5 border border-zinc-900 rounded-xl">
                    <div>
                      <p className="text-zinc-500 uppercase text-[8px]">Total Visitas:</p>
                      <p className="text-zinc-200 font-bold">{cli.visitsCount} Atendimentos</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 uppercase text-[8px]">Faturamento Acumulado:</p>
                      <p className="text-green-500 font-extrabold font-mono">R$ {cli.totalSpent.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Preferences content indicator */}
                  <div className="space-y-1">
                    <p className="text-[9px] font-mono uppercase text-zinc-500 font-bold">Preferências de Estilo & Bebidas:</p>
                    <p className="text-xs text-zinc-300 leading-normal bg-black/40 p-2 border border-zinc-900 rounded-lg">
                      {cli.preferences || 'Nenhuma preferência cadastrada.'}
                    </p>
                  </div>

                  {cli.notes && (
                    <div className="space-y-1 border-t border-zinc-900/60 pt-2.5">
                      <p className="text-[8px] font-mono uppercase text-[#C40000] font-bold">Observações de Prontuário:</p>
                      <p className="text-[11px] text-zinc-400 italic">
                        "{cli.notes}"
                      </p>
                    </div>
                  )}

                  {/* Actions shortcut confirm call */}
                  <div className="flex gap-2 border-t border-zinc-950 pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const message = `Olá ${cli.name}! Sou o Vieira Barbeiro. Faz algum tempo que você não agendaria um corte. Gostaria de garantir um horário para esta semana no estilo de sempre?`;
                        const url = `https://api.whatsapp.com/send?phone=55${cli.phone}&text=${encodeURIComponent(message)}`;
                        window.open(url, '_blank');
                      }}
                      className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-[10px] text-zinc-300 py-1.5 rounded-xl border border-zinc-850 transition flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3 h-3 text-[#25D366]" />
                      Chamar no WhatsApp
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Note Editor Modal */}
            {selectedClientForNotes && (
              <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase tracking-wider font-display text-zinc-300">
                    Anotações: {selectedClientForNotes.name}
                  </h4>
                  <button onClick={() => setSelectedClientForNotes(null)} className="text-zinc-400 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[9px] font-mono text-zinc-500 uppercase mb-1">Corte, Estilo, Bebidas Preferidas:</label>
                    <input
                      id="input-crm-prefs"
                      type="text"
                      defaultValue={selectedClientForNotes.preferences}
                      placeholder="Ex: Pede café sem açúcar, usa máquina 1 nas laterais..."
                      className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono text-zinc-500 uppercase mb-1">Observações Internas (Segredos do Barbador):</label>
                    <textarea
                      id="input-crm-notes"
                      defaultValue={selectedClientForNotes.notes}
                      placeholder="Ex: Proprietário de construtora, prefere toalha de mentol quente..."
                      className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none h-14 resize-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const pEl = document.getElementById('input-crm-prefs') as HTMLInputElement;
                      const nEl = document.getElementById('input-crm-notes') as HTMLTextAreaElement;
                      if (pEl && nEl) {
                        onUpdateClientNotes(selectedClientForNotes.phone, nEl.value, pEl.value);
                        setSelectedClientForNotes(null);
                      }
                    }}
                    className="w-full bg-[#C40000] text-white font-display text-xs font-semibold py-2 rounded-xl"
                  >
                    Salvar Notas do Prontuário
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* CONTROLE FINANCEIRO & CAIXA TAB */}
        {activeTab === 'financeiro' && (
          <div className="space-y-4">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-display font-bold uppercase">Controle Financeiro / Caixa</h3>
                <p className="text-[10px] font-mono text-zinc-500">Fluxos de caixa e ticket médio real</p>
              </div>
            </div>

            {/* General metrics cards row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#121214] border border-zinc-900 rounded-2xl p-3">
                <p className="text-[9px] font-mono text-zinc-500 uppercase">Ganhos Gerais da Semana</p>
                <p className="text-md font-display font-extrabold text-green-400 mt-1">R$ {weeklyEarnings.toFixed(2)}</p>
                <div className="text-[8px] text-zinc-500 mt-1 font-mono flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                  <span>+15% vs ciclo anterior</span>
                </div>
              </div>

              <div className="bg-[#121214] border border-zinc-900 rounded-2xl p-3">
                <p className="text-[9px] font-mono text-zinc-500 uppercase">Média Geral / Atendimento</p>
                <p className="text-md font-display font-extrabold text-[#C40000] mt-1">R$ {averageTicket.toFixed(2)}</p>
                <div className="text-[8px] text-zinc-400 mt-1 font-mono flex items-center gap-0.5">
                  <span>Alto Ticket Clientes VIP</span>
                </div>
              </div>
            </div>

            {/* CAIXA DIÁRIO MODULE WITH OPENINGS & CLOSINGS */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${dailyCash.isOpen ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-xs font-bold uppercase tracking-wider font-display text-zinc-300">
                    Status Caixa: {dailyCash.isOpen ? 'ABERTO' : 'FECHADO'}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-zinc-500 uppercase">Balanço do Dia</span>
              </div>

              {dailyCash.isOpen ? (
                /* Opened parameters interface */
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2.5 font-mono text-[10px] text-zinc-400 bg-zinc-900/60 p-3 rounded-xl border border-zinc-850">
                    <div>
                      <p className="text-[8px] text-zinc-550 uppercase">Abr.-Fundo:</p>
                      <p className="text-white font-bold">R$ {dailyCash.openingBalance.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-zinc-550 uppercase">Entradas:</p>
                      <p className="text-green-500 font-extrabold">R$ {dailyEarnings.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-zinc-550 uppercase">Saídas:</p>
                      <p className="text-red-500 font-extrabold">R$ {dailyExpenses.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Entry Expense addition form */}
                  <form onSubmit={handleAddTxSubmit} className="space-y-2 pt-1">
                    <p className="text-[9px] font-mono uppercase text-zinc-400 font-bold pl-0.5">Adicionar Operação de Caixa:</p>
                    
                    <div className="flex gap-2">
                      <select
                        value={cashActionType}
                        onChange={(e) => setCashActionType(e.target.value as 'entrada' | 'saida')}
                        className="bg-black text-[12px] text-zinc-300 border border-zinc-800 rounded-xl px-2.5 py-1.5 outline-none font-mono focus:border-[#C40000]"
                      >
                        <option value="entrada">Entrada (+)</option>
                        <option value="saida">Saída (-)</option>
                      </select>

                      <input
                        type="number"
                        step="0.01"
                        required
                        value={cashActionAmount}
                        onChange={(e) => setCashActionAmount(e.target.value)}
                        placeholder="R$ Preço"
                        className="w-24 bg-black border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C40000] font-mono"
                      />

                      <input
                        type="text"
                        required
                        value={cashActionDesc}
                        onChange={(e) => setCashActionDesc(e.target.value)}
                        placeholder="Descrição da despesa/receita"
                        className="flex-1 bg-black border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C40000]"
                      />

                      <button
                        type="submit"
                        className="bg-[#C40000] hover:bg-red-600 text-white font-bold p-1 px-3 rounded-xl transition flex items-center justify-center shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </form>

                  {/* Actions list of today's Transactions */}
                  <div className="space-y-2 pt-2 border-t border-zinc-900">
                    <p className="text-[9px] font-mono uppercase text-zinc-500 font-bold">Lançamentos Recentes ({selectedDateTransactions.length}):</p>
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                      {selectedDateTransactions.map(tx => (
                        <div key={tx.id} className="bg-black/60 border border-zinc-900 p-2 rounded-lg flex justify-between items-center text-[11px] font-mono">
                          <div>
                            <p className="font-semibold text-zinc-200 leading-tight">{tx.description}</p>
                            <span className="text-[8px] text-zinc-500 font-normal">{tx.time}</span>
                          </div>
                          <span className={tx.type === 'entrada' ? 'text-green-500 font-bold' : 'text-red-500 font-bold'}>
                            {tx.type === 'entrada' ? '+' : '-'} R$ {tx.amount.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Closing Cash toggle trigger */}
                  <button
                    onClick={() => {
                      const confirmClose = confirm('Fechar o caixa do dia de hoje?');
                      if (confirmClose) {
                        onToggleCashRegister(false, dailyCash.openingBalance + dailyEarnings - dailyExpenses);
                      }
                    }}
                    className="w-full bg-[#C40000]/10 hover:bg-[#C40000]/20 border border-red-500/20 text-[#E01919] font-semibold text-xs py-2 rounded-xl transition"
                  >
                    🔐 FECHAR CAIXA DIÁRIO (Zerar Balanço)
                  </button>
                </div>
              ) : (
                /* Closed state mockup layout with opening input */
                <div className="space-y-3.5 text-center py-4">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto animate-bounce" />
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-300 font-semibold">Caixa da Barbearia Fechado</p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed px-5">O Caixa Vieira está fechado atualmente. Digite o saldo de abertura inicial para iniciar os atendimentos.</p>
                  </div>

                  <div className="flex gap-2 max-w-xs mx-auto justify-center">
                    <input
                      id="input_open_amount"
                      type="number"
                      defaultValue="150"
                      placeholder="Fundo R$ ex: 150"
                      className="w-32 bg-black border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs text-center text-white focus:outline-none focus:border-[#C40000] font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('input_open_amount') as HTMLInputElement;
                        const amt = parseFloat(el?.value || '150');
                        onToggleCashRegister(true, amt);
                      }}
                      className="bg-green-600 hover:bg-green-500 text-black font-extrabold text-[11px] py-1.5 px-4 rounded-xl transition"
                    >
                      Abrir Caixa
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* SERVICES & COMBO MANAGEMENT TAB */}
        {activeTab === 'servicos' && (
          <div className="space-y-4">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-display font-bold uppercase font-semibold">Serviços Vieira</h3>
                <p className="text-[10px] font-mono text-zinc-500">Editores de valores comerciais & catálogo</p>
              </div>

              <button
                onClick={() => setIsAddingService(true)}
                className="bg-zinc-900 hover:bg-zinc-850 border border-[#C40000]/20 text-[#C40000] text-[10px] font-bold font-mono px-3 py-1.5 rounded-xl flex items-center gap-1"
                id="btn-add-service-dashboard"
              >
                <Plus className="w-3.5 h-3.5" />
                Criar Combo
              </button>
            </div>

            {/* Custom Interactive additions UI */}
            {isAddingService && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-950 border border-zinc-800 p-4 rounded-2xl space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase tracking-wider font-display">Adicionar Novo Serviço</h4>
                  <button onClick={() => setIsAddingService(false)} className="text-zinc-550 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleCreateService} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Nome do Serviço:</label>
                      <input
                        type="text"
                        required
                        value={newServiceName}
                        onChange={(e) => setNewServiceName(e.target.value)}
                        placeholder="Ex: Risco Especial"
                        className="w-full bg-black border border-zinc-850 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Preço (R$):</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newServicePrice}
                        onChange={(e) => setNewServicePrice(e.target.value)}
                        placeholder="R$ 40"
                        className="w-full bg-black border border-zinc-850 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#C40000] font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Duração (Minutos):</label>
                      <input
                        type="number"
                        required
                        value={newServiceDuration}
                        onChange={(e) => setNewServiceDuration(e.target.value)}
                        placeholder="ex: 30"
                        className="w-full bg-black border border-zinc-850 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Categoria:</label>
                      <select
                        value={newServiceCat}
                        onChange={(e) => setNewServiceCat(e.target.value as any)}
                        className="w-full bg-black border border-[#222] text-[#fff] text-xs h-7 rounded px-1"
                      >
                        <option value="cabelo">Cabelo</option>
                        <option value="barba">Barba</option>
                        <option value="combo">Combo</option>
                        <option value="outros">Outros</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Descrição:</label>
                    <input
                      type="text"
                      required
                      value={newServiceDesc}
                      onChange={(e) => setNewServiceDesc(e.target.value)}
                      placeholder="Ex: Acabamento preciso com gel protetor..."
                      className="w-full bg-black border border-zinc-850 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#C45050] hover:bg-red-650 text-white font-semibold text-xs py-2 rounded-xl"
                  >
                    Salvar e Publicar Catálogo
                  </button>
                </form>
              </motion.div>
            )}

            {/* Editing Service Modal */}
            {editingService && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-950 border border-[#C40000]/20 p-4 rounded-2xl space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase tracking-wider font-display">Editar: {editingService.name}</h4>
                  <button onClick={() => setEditingService(null)} className="text-zinc-500 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Preço (R$):</label>
                      <input
                        id="edit-price-ref"
                        type="number"
                        step="0.01"
                        defaultValue={editingService.price}
                        className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-white font-mono focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Duração (Min):</label>
                      <input
                        id="edit-dur-ref"
                        type="number"
                        defaultValue={editingService.duration}
                        className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-white font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[8px] font-mono text-zinc-500 uppercase mb-0.5">Descrição Curta:</label>
                    <input
                      id="edit-desc-ref"
                      type="text"
                      defaultValue={editingService.description}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const price = parseFloat((document.getElementById('edit-price-ref') as HTMLInputElement).value);
                        const duration = parseInt((document.getElementById('edit-dur-ref') as HTMLInputElement).value);
                        const description = (document.getElementById('edit-desc-ref') as HTMLInputElement).value;
                        onUpdateService({
                          ...editingService,
                          price,
                          duration,
                          description
                        });
                        setEditingService(null);
                      }}
                      className="flex-1 bg-green-600 hover:bg-green-500 text-black font-semibold text-xs py-2 rounded-xl"
                    >
                      Salvar Alterações
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Deletar servico do catalogo definitivamente?')) {
                          onDeleteService(editingService.id);
                          setEditingService(null);
                        }
                      }}
                      className="bg-red-950 text-red-500 hover:bg-red-900 hover:text-white border border-red-900/10 px-3 py-2 rounded-xl text-xs font-mono"
                      title="Excluir serviço"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Grid list of services editables */}
            <div className="space-y-2.5">
              {services.map(s => (
                <div key={s.id} className="bg-zinc-950 border border-zinc-900 rounded-2xl p-3.5 flex justify-between items-center transition hover:border-[#C40000]/10">
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-zinc-200">{s.name}</h5>
                    <p className="text-[10px] font-mono text-zinc-500 bg-zinc-900 inline-block px-2 py-0.5 rounded border border-white/5 mr-2 uppercase">{s.category}</p>
                    <span className="text-[11px] font-mono font-bold text-zinc-400">
                      R$ {s.price.toFixed(2)} • {s.duration} min
                    </span>
                  </div>

                  <button
                    onClick={() => setEditingService(s)}
                    className="text-[10px] text-zinc-400 border border-zinc-800 p-1 px-3 rounded hover:bg-[#C40000]/10 hover:border-[#C40000] hover:text-[#C40000] transition font-mono"
                  >
                    Editar
                  </button>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* RELATORIOS & WHATSAPP INTELIGENTE TAB */}
        {activeTab === 'relatorios' && (
          <div className="space-y-4">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-display font-bold uppercase font-semibold">Relatórios & Insights</h3>
                <p className="text-[10px] font-mono text-zinc-500">Inteligência analítica e atalhos rápidos</p>
              </div>
            </div>

            {/* Quick insights widgets */}
            <div className="bg-[#121214] border border-zinc-900 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider font-display text-zinc-300">Inteligência da Carteira</h4>
              
              <div className="space-y-3 font-mono text-xs">
                
                <div className="flex justify-between items-center bg-black/40 p-2.5 border border-zinc-900 rounded-xl">
                  <span className="text-zinc-500">Retenção de Clientes:</span>
                  <span className="font-bold text-white">88% (Altíssima)</span>
                </div>

                <div className="flex justify-between items-center bg-black/40 p-2.5 border border-zinc-900 rounded-xl">
                  <span className="text-zinc-500">Horário de Pico Histórico:</span>
                  <span className="font-bold text-yellow-500">Quintas • 16:00 - 18:30h</span>
                </div>

                <div className="flex justify-between items-center bg-black/40 p-2.5 border border-zinc-900 rounded-xl">
                  <span className="text-zinc-500">Serviço Campeão de Vendas:</span>
                  <span className="font-bold text-red-500">Combo Vieira Premium</span>
                </div>

                <div className="flex justify-between items-center bg-black/40 p-2.5 border border-zinc-900 rounded-xl">
                  <span className="text-zinc-500">Ticket Médio Geral:</span>
                  <span className="font-bold text-green-500">R$ {averageTicket.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* PORTFOLIO MANAGER SECTION */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-wider font-display text-zinc-300 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-[#C40000]" />
                  Gerenciar Portfólio ({portfolio.length})
                </h4>
                <button
                  onClick={() => setIsAddingPortfolio(!isAddingPortfolio)}
                  className="text-[10px] text-amber-500"
                >
                  {isAddingPortfolio ? 'Cancelar' : '+ Postar Corte'}
                </button>
              </div>

              {isAddingPortfolio && (
                <form onSubmit={handleCreatePortfolio} className="space-y-2.5 bg-black/50 p-3 rounded-xl border border-zinc-900">
                  <p className="text-[9px] font-mono uppercase text-zinc-500">Novo Post de Corte:</p>
                  <input
                    type="text"
                    required
                    value={newPortfolioTitle}
                    onChange={(e) => setNewPortfolioTitle(e.target.value)}
                    placeholder="Título do Corte (ex: Fade Alinhado)"
                    className="w-full bg-black border border-zinc-800 rounded px-2.5 py-1 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={newPortfolioDesc}
                    onChange={(e) => setNewPortfolioDesc(e.target.value)}
                    placeholder="Descrição curta do trabalho realizado"
                    className="w-full bg-black border border-zinc-800 rounded px-2.5 py-1 text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={newPortfolioBefore}
                      onChange={(e) => setNewPortfolioBefore(e.target.value)}
                      placeholder="URL Foto Antes (Opcional)"
                      className="w-full bg-black border border-zinc-800 rounded px-2 py-0.5 text-[10px] text-zinc-300 font-mono"
                    />
                    <input
                      type="text"
                      required
                      value={newPortfolioAfter}
                      onChange={(e) => setNewPortfolioAfter(e.target.value)}
                      placeholder="URL Foto Depois"
                      className="w-full bg-black border border-zinc-800 rounded px-2 py-0.5 text-[10px] text-zinc-300 font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-green-600 text-black font-bold text-xs py-1.5 rounded"
                  >
                    Publicar foto no Portfólio
                  </button>
                </form>
              )}

              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {portfolio.map(port => (
                  <div key={port.id} className="relative group rounded-xl overflow-hidden aspect-[4/3] border border-zinc-900 bg-black">
                    <img src={port.afterImg} alt={port.title} className="w-full h-full object-cover opacity-60" referrerPolicy="no-referrer" />
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-black/80 backdrop-blur-md">
                      <p className="text-[9px] font-bold text-zinc-150 truncate leading-tight">{port.title}</p>
                      <button
                        onClick={() => {
                          if (confirm('Deletar este corte do portfólio?')) {
                            onDeletePortfolioItem(port.id);
                          }
                        }}
                        className="text-[8px] text-red-500 hover:underline mt-0.5 flex items-center gap-0.5"
                      >
                        <Trash2 className="w-2.5 h-2.5" /> Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* WHATSAPP BROADCAST CHANNELS & SYSTEM SHARE LINKS */}
            <div className="bg-[#121214] border border-zinc-900 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider font-display text-zinc-300 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                Atalhos de Divulgação Vieira
              </h4>
              <p className="text-xs text-zinc-400 leading-normal">
                Dispare templates de utilidades ou sua localização definitiva em conversas com um clique rápido:
              </p>

              <div className="flex flex-col gap-2 pt-1 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    const text = `💈 *BARBEARIA VIEIRA* 💈\n\nFala chefe! Nosso sistema premium de reservas online está aberto para você agendar sem filas.\n\n👉 Acesse agora: ${window.location.href}\n\nEscolha o melhor dia/horário e garanta seu horário em segundos!`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                  }}
                  className="bg-zinc-950 p-2.5 border border-zinc-900 rounded-xl hover:border-[#25D366] transition text-left text-zinc-300"
                >
                  📣 <span className="font-bold text-white">CONVIDAR CLIENTES (Broadcasting):</span> Convite geral de agenda para disparo livre.
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const text = `📍 *LOCALIZAÇÃO BARBEARIA VIEIRA* 📍\n\nFala chefe! Segue endereço definitivo da barbearia Vieira para o seu GPS:\n\n🗺️ *Endereço:* Av. Brigadeiro Luís Antônio, 3400 - Jardins, São Paulo (Com Valet exclusivo).\n\nClique no Waze/Google Maps para vir:\nhttps://maps.google.com/?q=Av.+Brigadeiro+Luis+Antonio+3400+Jardins+Sao+Paulo`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                  }}
                  className="bg-zinc-950 p-2.5 border border-zinc-900 rounded-xl hover:border-[#25D366] transition text-left text-zinc-300"
                >
                  📍 <span className="font-bold text-white">ENVIAR ENDEREÇO & WAZE:</span> Endereço e orientações de trajeto.
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* BOTTOM NAVIGATION FOR BARBER ACTIONS */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-[#0c0c0e]/98 backdrop-blur-md border-t border-zinc-900/80 px-4 flex items-center justify-between z-35 max-w-lg mx-auto shadow-2xl">
        <button
          onClick={() => setActiveTab('agenda')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'agenda' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-barber-agenda"
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Agenda</span>
        </button>

        <button
          onClick={() => setActiveTab('clientes')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'clientes' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-barber-clientes"
        >
          <Users className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">CRM Clientes</span>
        </button>

        <button
          onClick={() => setActiveTab('financeiro')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'financeiro' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-barber-finance"
        >
          <Coins className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Caixa Diário</span>
        </button>

        <button
          onClick={() => setActiveTab('servicos')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'servicos' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-barber-services"
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Preços</span>
        </button>

        <button
          onClick={() => setActiveTab('relatorios')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'relatorios' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-barber-reports"
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Insights</span>
        </button>
      </div>

    </div>
  );
}
