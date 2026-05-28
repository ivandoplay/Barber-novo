import React, { useState } from 'react';
import { 
  Scissors, Flame, Crown, Sparkles, Eye, Droplets, Gem, 
  Calendar, Clock, Coins, MessageSquare, Plus, Check, X, 
  Star, MapPin, Heart, Info, Award, User, Phone, CheckCircle,
  TrendingUp, Sparkle, LogIn, Bell, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, Booking, PortfolioItem } from '../types';

interface ClientPortalProps {
  services: Service[];
  bookings: Booking[];
  portfolio: PortfolioItem[];
  clientsCount: number;
  onBookAppointment: (booking: Omit<Booking, 'id' | 'status' | 'rating'>) => void;
  onCancelAppointment: (bookingId: string) => void;
  onAddReview: (bookingId: string, stars: number, comment: string) => void;
  currentTime: string;
}

export default function ClientPortal({
  services,
  bookings,
  portfolio,
  clientsCount,
  onBookAppointment,
  onCancelAppointment,
  onAddReview,
  currentTime
}: ClientPortalProps) {
  // Navigation inside client portal
  const [activeTab, setActiveTab] = useState<'home' | 'servicos' | 'agenda' | 'portfolio'>('home');
  
  // Selection states for scheduling
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('2026-05-28'); // Initializing with current metadata day
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  
  // Form credentials
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');

  // Favorites state
  const [favoriteServices, setFavoriteServices] = useState<string[]>(['combo-corte-barba']);

  // Dynamic feedback visual control
  const [isBookingSuccess, setIsBookingSuccess] = useState<boolean>(false);
  const [latestCreatedBooking, setLatestCreatedBooking] = useState<Booking | null>(null);

  // New review form
  const [ratingBookingId, setRatingBookingId] = useState<string | null>(null);
  const [reviewStars, setReviewStars] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  // Notification Banner
  const [clientNotifications, setClientNotifications] = useState<Array<{id: string, text: string, type: 'info' | 'success'}>>([
    { id: '1', text: '🎁 Combo Vieira Premium está com R$10 de desconto agendando hoje!', type: 'info' },
    { id: '2', text: '⚡ Barbearia aberta até as 20h. Agende seu horário!', type: 'success' }
  ]);

  // Helper icons selector
  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Scissors': return <Scissors className="w-5 h-5" />;
      case 'Flame': return <Flame className="w-5 h-5 text-amber-500 animate-pulse" />;
      case 'Crown': return <Crown className="w-5 h-5 text-yellow-500" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-indigo-400" />;
      case 'Eye': return <Eye className="w-5 h-5 text-purple-400" />;
      case 'Droplets': return <Droplets className="w-5 h-5 text-sky-400" />;
      case 'Gem': return <Gem className="w-5 h-5 text-emerald-400" />;
      default: return <Scissors className="w-5 h-5" />;
    }
  };

  const toggleFavorite = (serviceId: string) => {
    if (favoriteServices.includes(serviceId)) {
      setFavoriteServices(favoriteServices.filter(id => id !== serviceId));
    } else {
      setFavoriteServices([...favoriteServices, serviceId]);
    }
  };

  // Generate list of 7 days starting from current metadata date "2026-05-28"
  const getWeeklyDays = () => {
    const days = [];
    const baseDate = new Date('2026-05-28T12:00:00');
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      days.push({
        dateString,
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        monthName: monthNames[d.getMonth()]
      });
    }
    return days;
  };

  const weekdays = getWeeklyDays();

  // Defined working hours
  const ALL_HOURS = [
    '08:00', '08:45', '09:30', '10:15', '11:00', '11:45',
    '12:30', '13:15', '14:00', '14:45', '15:30', '16:15',
    '17:00', '17:45', '18:30', '19:15', '20:00'
  ];

  // Check if slot is occupied
  const isSlotOccupied = (date: string, slot: string) => {
    return bookings.some(b => b.date === date && b.timeSlot === slot && b.status !== 'cancelled');
  };

  // Handle the scheduled event submission
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedTimeSlot || !customerName || !customerPhone) {
      alert('Por favor preencha todos os campos.');
      return;
    }

    const newBooking = {
      customerName,
      customerPhone,
      serviceId: selectedService.id,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      notes: customerNotes
    };

    onBookAppointment(newBooking);

    // Track the new booking visually for the checkout page
    const tempId = `bk-temp-${Date.now()}`;
    const visualBooking: Booking = {
      id: tempId,
      status: 'confirmed', // Defaults directly to confirmed for quick ease
      ...newBooking
    };

    setLatestCreatedBooking(visualBooking);
    setIsBookingSuccess(true);
    setActiveTab('home');

    // Reset fields except phone and name for convenience in returning
    setSelectedTimeSlot('');
    setCustomerNotes('');
  };

  // Handle review submit
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ratingBookingId) {
      onAddReview(ratingBookingId, reviewStars, reviewComment);
      setRatingBookingId(null);
      setReviewComment('');
      // Show dynamic notification
      setClientNotifications(prev => [
        { id: `notif-${Date.now()}`, text: '⭐ Obrigado pela sua avaliação! Vieira valoriza seu feedback.', type: 'success' },
        ...prev
      ]);
    }
  };

  // Direct WhatsApp message integration maker
  const triggerWhatsAppDraft = (booking: Booking, serviceName: string) => {
    const text = `Olá Vieira! Agendei o serviço *${serviceName}* pelo sistema digital.\n\n📅 *Data:* ${booking.date.split('-').reverse().join('/')}\n⏰ *Horário:* ${booking.timeSlot}\n👤 *Nome:* ${booking.customerName}\n📞 *Contato:* ${booking.customerPhone}\n📝 *Observações:* ${booking.notes || 'Nenhuma'}\n\n*Confirmado através do App Premium!*`;
    const url = `https://api.whatsapp.com/send?phone=5511999999999&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Find customer's personal historic bookings based on matching phone number
  const myBookings = bookings.filter(b => b.customerPhone === customerPhone && customerPhone.length > 5);

  // Filter completed ratings from existing global bookings
  const allRatings = bookings.filter(b => b.rating).map(b => ({
    user: b.customerName,
    service: services.find(s => s.id === b.serviceId)?.name || 'Corte Premium',
    stars: b.rating?.stars || 5,
    comment: b.rating?.comment || '',
    date: b.rating?.date || '2026-05-28'
  }));

  // Fidelity stamps calculations
  const defaultStampCount = customerPhone ? bookings.filter(b => b.customerPhone === customerPhone && b.status === 'confirmed').length : 3;
  const stampProgress = defaultStampCount % 10;
  const isFreeCutUnlocked = defaultStampCount >= 10 && stampProgress === 0;

  return (
    <div id="client-view" className="flex-1 flex flex-col bg-[#050505] text-[#F5F5F5] min-h-full pb-20 relative">
      
      {/* Dynamic top bar with barber pole visual logo */}
      <div className="bg-[#0c0c0e]/90 backdrop-blur-md px-5 py-3 border-b border-zinc-900 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          {/* Animated Barber Pole Dot */}
          <div className="w-4 h-9 rounded barber-pole-border border border-zinc-800 shadow-lg" />
          <div>
            <h1 className="font-display font-extrabold tracking-tight text-md">
              BARBEARIA <span className="text-[#C40000]">VIEIRA</span>
            </h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold font-mono">Mobile Premium</p>
          </div>
        </div>

        {/* Quick status button */}
        <div className="flex items-center gap-1.5 bg-[#121215] border border-zinc-800/80 px-2.5 py-1 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse" />
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-green-500">Aberto</span>
        </div>
      </div>

      {/* Dynamic Client Notifications Banner */}
      {clientNotifications.length > 0 && (
        <div className="px-4 pt-3 flex flex-col gap-1.5">
          {clientNotifications.slice(0, 1).map(n => (
            <div key={n.id} className="relative overflow-hidden bg-gradient-to-r from-zinc-900 to-black border border-zinc-800/80 p-2.5 rounded-xl flex items-start gap-2 animate-fade-in">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#C40000]" />
              <Bell className="w-4 h-4 text-[#C40000] shrink-0 mt-0.5" />
              <p className="text-zinc-300 text-[11px] leading-snug pr-6">{n.text}</p>
              <button 
                onClick={() => setClientNotifications(prev => prev.filter(item => item.id !== n.id))}
                className="absolute top-2 right-2 text-zinc-500 hover:text-white"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Tab Rendering */}
      <div className="flex-1 p-4">
        
        {/* HOMEPAGE VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            
            {/* Elegant Hero Visual */}
            <div className="relative overflow-hidden rounded-3xl bg-zinc-950 border border-zinc-800/60 p-6 flex flex-col justify-end min-h-[220px] glow-red">
              <div className="absolute inset-0 bg-gradient-to-b from-[#C40000]/10 via-black/80 to-[#050505] z-0" />
              
              {/* Abstract lines imitating barber pole stripes */}
              <div className="absolute right-[-40px] top-[-20px] w-48 h-48 rounded-full barber-pole-border opacity-15 rotate-45 blur-[2px] pointer-events-none" />
              
              <div className="relative z-10 space-y-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                  ))}
                  <span className="text-[10px] text-zinc-400 font-mono ml-1 font-semibold">4.9/5 • 1.2k+ avaliações</span>
                </div>
                
                <h2 className="text-2xl font-display font-extrabold tracking-tight leading-tight uppercase">
                  O Estilo Clássico <br />
                  <span className="text-[#C40000] drop-shadow-[0_0_12px_rgba(224,25,25,0.4)]">Encontra o Premium</span>
                </h2>
                
                <p className="text-zinc-400 text-xs leading-relaxed max-w-xs">
                  Estereótipo barbershop tradicional refinado com tecnologia e exclusividade para o homem exigente.
                </p>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      // Pre-select cutting as starting focus
                      setSelectedService(services[0]);
                      setActiveTab('servicos');
                    }}
                    className="w-full sm:w-auto bg-gradient-to-r from-[#C40000] to-[#E01919] hover:from-[#E01919] hover:to-[#ff2828] text-white font-display font-bold text-xs py-3 px-6 rounded-full transition duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-red-900/30 font-semibold"
                    id="hero-book-now"
                  >
                    <Calendar className="w-4 h-4" />
                    AGENDAR HORÁRIO ONLINE
                  </button>
                </div>
              </div>
            </div>



            {/* Booking Success Ticket */}
            {isBookingSuccess && latestCreatedBooking && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-b from-[#111] to-[#080808] border-2 border-dashed border-[#C40000] rounded-3xl p-5 relative glow-red"
              >
                <button
                  onClick={() => setIsBookingSuccess(false)}
                  className="absolute top-4 right-4 text-zinc-400 hover:text-white"
                  title="Fechar ticket"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2 text-green-500 mb-3 text-xs font-semibold">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>AGENDAMENTO REALIZADO COM SUCESSO!</span>
                </div>

                <h3 className="font-display font-extrabold text-[#F5F5F5] uppercase text-[15px] mb-1">
                  {services.find(s => s.id === latestCreatedBooking.serviceId)?.name || 'Corte Premium'}
                </h3>
                
                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-zinc-300 bg-black/40 p-3 rounded-xl border border-zinc-900 my-2">
                  <div>
                    <p className="text-zinc-500 text-[9px] uppercase">Data:</p>
                    <p className="text-white font-medium">{latestCreatedBooking.date.split('-').reverse().join('/')}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[9px] uppercase">Horário:</p>
                    <p className="text-zinc-200 font-medium">{latestCreatedBooking.timeSlot}h</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[9px] uppercase">Duração:</p>
                    <p className="text-zinc-200">{services.find(s => s.id === latestCreatedBooking.serviceId)?.duration} minutos</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[9px] uppercase">Preço:</p>
                    <p className="text-[#C40000] font-bold">R$ {services.find(s => s.id === latestCreatedBooking.serviceId)?.price.toFixed(2)}</p>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-500 mt-2 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-[#1E4E8C] shrink-0" />
                  <span>Seu horário está garantido! Favor chegar com 5 min de antecedência.</span>
                </div>

                {/* Confirm on whatsapp */}
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={() => triggerWhatsAppDraft(latestCreatedBooking, services.find(s => s.id === latestCreatedBooking.serviceId)?.name || 'Corte Premium')}
                    className="w-full bg-[#25D366] hover:bg-[#20b857] text-black font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition duration-300"
                    title="Enviar dados do agendamento para o barbeiro"
                  >
                    <MessageSquare className="w-4 h-4 fill-black" />
                    Enviar Confirmação WhatsApp
                  </button>

                  <button
                    onClick={() => {
                      if (confirm('Tem certeza que deseja cancelar este agendamento?')) {
                        onCancelAppointment(latestCreatedBooking.id);
                        setIsBookingSuccess(false);
                      }
                    }}
                    className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-[11px] py-1.5 rounded-lg border border-zinc-800 transition"
                  >
                    Cancelar Horário
                  </button>
                </div>
              </motion.div>
            )}

            {/* Quick Login credentials display to simulate loyal customers */}
            <div className="bg-[#0b0c0d] border border-zinc-900 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs uppercase tracking-wider font-display font-semibold text-zinc-300 flex items-center gap-1.5">
                  <LogIn className="w-3.5 h-3.5 text-[#C40000]" />
                  Simulador de Identificação
                </span>
                <span className="text-[9px] font-mono text-zinc-500 bg-zinc-900/50 px-2 py-0.5 rounded border border-white/5">Identificação</span>
              </div>
              <p className="text-[11px] text-zinc-400 mb-3 leading-relaxed">
                Digite um celular cadastrado para monitorar seus agendamentos e sua frequência de visitas!
              </p>
              
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => {
                    setCustomerName('Carlos Henrique Silva');
                    setCustomerPhone('11999998888');
                    setClientNotifications(prev => [
                      { id: `welc-${Date.now()}`, text: '👋 Bem-vindo de volta! Olá Carlos Henrique.', type: 'success' },
                      ...prev
                    ]);
                  }}
                  className="bg-zinc-900 text-[10px] py-2 px-3 rounded-xl border border-zinc-800 text-left hover:border-[#C40000] focus:border-[#C40000] transition outline-none"
                >
                  <p className="font-semibold text-zinc-200">Carlos Henrique</p>
                  <p className="font-mono text-zinc-500">11999998888</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCustomerName('Guilherme Medeiros');
                    setCustomerPhone('11988887777');
                    setClientNotifications(prev => [
                      { id: `welc-${Date.now()}`, text: '👋 Bem-vindo de volta, Guilherme Medeiros!', type: 'success' },
                      ...prev
                    ]);
                  }}
                  className="bg-zinc-900 text-[10px] py-2 px-3 rounded-xl border border-zinc-800 text-left hover:border-[#C40000] focus:border-[#C40000] transition outline-none"
                >
                  <p className="font-semibold text-zinc-200">Guilherme Medeiros</p>
                  <p className="font-mono text-zinc-500">11988887777</p>
                </button>
              </div>

              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full bg-black/60 border border-zinc-950/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C40000] transition"
                  />
                </div>
                <div className="flex-1 relative">
                  <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="WhatsApp"
                    className="w-full bg-black/60 border border-zinc-950/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C40000] transition"
                  />
                </div>
              </div>
            </div>

            {/* Active Bookings for that Phone number */}
            {customerPhone && myBookings.length > 0 && (
              <div className="space-y-3 bg-[#0a0a0c] border border-zinc-900/60 p-4 rounded-2xl">
                <h4 className="text-xs uppercase font-semibold font-display tracking-wider text-zinc-300">
                  Meus Agendamentos ({myBookings.length})
                </h4>
                
                <div className="space-y-2.5">
                  {myBookings.map(bk => {
                    const servObj = services.find(s => s.id === bk.serviceId);
                    return (
                      <div key={bk.id} className="bg-zinc-950 border border-zinc-800 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-zinc-200">{servObj?.name}</p>
                          <div className="flex gap-3 text-[10px] font-mono text-zinc-400 mt-1">
                            <span className="flex items-center gap-0.5"><Calendar className="w-3 h-3 text-[#C40000]" /> {bk.date.split('-').reverse().join('/')}</span>
                            <span className="flex items-center gap-0.5"><Clock className="w-3 h-3 text-[#1E4E8C]" /> {bk.timeSlot}h</span>
                          </div>
                          
                          {/* Rating button trigger */}
                          {bk.status === 'confirmed' && !bk.rating && (
                            <button
                              onClick={() => {
                                setRatingBookingId(bk.id);
                                setReviewStars(5);
                                setReviewComment('');
                              }}
                              className="mt-2 text-[10px] text-yellow-500/90 font-semibold border border-yellow-500/20 px-2 py-0.5 rounded hover:bg-yellow-500/10 transition"
                            >
                              ⭐ Avaliar Trabalho
                            </button>
                          )}

                          {bk.rating && (
                            <div className="mt-1.5 text-[9px] text-[#A8A8A8] italic font-mono flex items-center gap-0.5">
                              <span>Avaliado: {Array(bk.rating.stars).fill('★').join('')}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-1.5">
                          <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
                            bk.status === 'confirmed' ? 'bg-green-950/50 text-green-400 border border-green-800/20' :
                            bk.status === 'pending' ? 'bg-amber-950/50 text-amber-500 border border-amber-800/20' :
                            'bg-red-950/50 text-red-400 border border-red-800/20'
                          }`}>
                            {bk.status === 'confirmed' ? 'Confirmado' :
                             bk.status === 'pending' ? 'Aguardando' : 'Cancelado'}
                          </span>

                          {bk.status !== 'cancelled' && (
                            <button
                              onClick={() => {
                                if (confirm('Cancelar agendamento de ' + servObj?.name + '?')) {
                                  onCancelAppointment(bk.id);
                                }
                              }}
                              className="text-[9px] text-red-500 underline"
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dynamic Interactive Rating Form Modal */}
            {ratingBookingId && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl glow-red relative"
              >
                <button
                  onClick={() => setRatingBookingId(null)}
                  className="absolute top-3 right-3 text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <h4 className="text-xs uppercase font-extrabold tracking-wider font-display mb-2 text-zinc-200">
                  Avaliar seu Atendimento
                </h4>
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setReviewStars(st)}
                        className="p-1 text-yellow-500 transition hover:scale-110"
                      >
                        <Star className={`w-6 h-6 ${st <= reviewStars ? 'fill-yellow-500 text-yellow-500' : 'text-zinc-600'}`} />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Deixe seu comentário sobre o corte ou acabamento..."
                    className="w-full bg-black border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C40000]"
                  />
                  <button
                    type="submit"
                    className="bg-[#C40000] hover:bg-red-600 font-semibold font-display text-xs text-white py-1.5 px-4 rounded-xl transition"
                  >
                    Confirmar Avaliação
                  </button>
                </form>
              </motion.div>
            )}

            {/* Dynamic Favorite Services highlight */}
            {favoriteServices.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-display uppercase tracking-wider font-bold text-zinc-400 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                  Seus Serviços Favoritos
                </h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {services.filter(s => favoriteServices.includes(s.id)).map(s => (
                    <div key={s.id} className="bg-gradient-to-r from-zinc-900 to-black border border-zinc-900 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-950/20 border border-red-900/10 flex items-center justify-center text-[#C40000]">
                          {getServiceIcon(s.icon)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{s.name}</p>
                          <p className="text-[10px] font-mono text-zinc-500 mt-0.5">{s.duration} min • R$ {s.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedService(s);
                          setActiveTab('servicos');
                        }}
                        className="bg-zinc-950 text-[10px] border border-zinc-800 text-[#C40000] font-bold uppercase tracking-wider hover:bg-[#C40000] hover:text-white transition duration-200 px-3 py-1.5 rounded-xl font-mono"
                      >
                        Agendar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location block visual */}
            <div className="bg-[#0b0c0d] border border-zinc-900 p-4 rounded-2xl flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#1E4E8C]/10 border border-[#1E4E8C]/20 flex items-center justify-center text-[#4D7DBF] shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="space-y-1 flex-1">
                <h5 className="text-[11px] font-mono uppercase tracking-wider text-zinc-300 font-bold">Nossa Localização</h5>
                <p className="text-xs font-display font-medium text-zinc-200">Av. Brigadeiro Luís Antônio, 3400 - Jardins, São Paulo</p>
                <p className="text-[10px] text-zinc-500">Próximo ao metrô Brigadeiro • Estacionamento valet exclusivo para clientes.</p>
                <button
                  onClick={() => window.open('https://maps.google.com/?q=Av.+Brigadeiro+Luis+Antonio+3400+Jardins+Sao+Paulo', '_blank')}
                  className="inline-block mt-2 text-[10px] text-[#4D7DBF] font-bold hover:underline"
                >
                  Ver Trajeto no Mapa
                </button>
              </div>
            </div>

          </div>
        )}

        {/* SERVICES CATEGORY TAB */}
        {activeTab === 'servicos' && (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-display font-bold uppercase">Serviços Vieira</h3>
                <p className="text-[10px] font-mono text-zinc-500">Selecione para avançar ao agendamento</p>
              </div>
              <span className="text-[10px] font-mono uppercase bg-zinc-900/60 px-2.5 py-1 rounded-full border border-zinc-800 text-zinc-400">
                {services.length} Opções
              </span>
            </div>

            {/* Render with elegant groupings */}
            <div className="space-y-4">
              {['combo', 'cabelo', 'barba', 'outros'].map(category => {
                const filtered = services.filter(s => s.category === category);
                if (filtered.length === 0) return null;

                const catNames: Record<string, string> = {
                  combo: 'Combos Vieira & Experiências Próprias',
                  cabelo: 'Cabelo & Design Capilar',
                  barba: 'Barba & Modelagens de Barbearia',
                  outros: 'Outros Serviços Estéticos'
                };

                return (
                  <div key={category} className="space-y-2.5">
                    <h4 className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-bold pl-1 border-l border-[#C40000]">
                      {catNames[category] || category}
                    </h4>

                    <div className="space-y-2.5">
                      {filtered.map(s => {
                        const isSelected = selectedService?.id === s.id;
                        const isFav = favoriteServices.includes(s.id);
                        return (
                          <div
                            key={s.id}
                            className={`rounded-2xl p-4 border transition duration-300 relative ${
                              isSelected 
                                ? 'bg-[#1a0a0a] border-[#C40000]/60 glow-red' 
                                : 'bg-[#121215]/80 border-zinc-900 hover:border-zinc-800'
                            }`}
                          >
                            
                            {/* Favorite Button absolute on top right */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(s.id);
                              }}
                              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition"
                              title={isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-red-600 text-red-600' : 'text-zinc-500'}`} />
                            </button>

                            <div className="flex items-start gap-3.5 pr-8">
                              <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-[#C40000] shrink-0">
                                {getServiceIcon(s.icon)}
                              </div>
                              <div className="space-y-1">
                                <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                                  {s.name}
                                  {s.id === 'combo-corte-barba' && (
                                    <span className="text-[8px] bg-[#C40000]/20 text-[#E01919] uppercase px-1 py-0.2 rounded font-mono font-bold border border-red-900/10">Mais Vendido</span>
                                  )}
                                </h5>
                                <p className="text-[11px] text-zinc-400 leading-normal">{s.description}</p>
                                
                                <div className="flex items-center gap-3 pt-1.5 text-[10px] font-mono">
                                  <span className="flex items-center gap-0.5 text-zinc-400">
                                    <Clock className="w-3 h-3 text-zinc-500" />
                                    {s.duration} min
                                  </span>
                                  <span className="text-zinc-400">•</span>
                                  <span className="text-white font-bold text-[11px]">
                                    R$ {s.price.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* SELECT FOR CHOOSE */}
                            <div className="mt-3.5 pt-3.5 border-t border-zinc-900/60 flex items-center justify-between">
                              <span className="text-[10px] text-zinc-500 font-mono">Trabalho com navalha inclusa</span>
                              <button
                                onClick={() => {
                                  setSelectedService(s);
                                  // Auto navigate to reservation
                                  setActiveTab('agenda');
                                }}
                                className={`text-[10px] font-mono uppercase tracking-wider font-bold px-3.5 py-1.5 rounded-xl transition ${
                                  isSelected
                                    ? 'bg-[#C40000] text-white'
                                    : 'bg-zinc-950 text-zinc-300 hover:text-white border border-zinc-800'
                                }`}
                              >
                                {isSelected ? 'Serviço Selecionado' : 'Agendar Online'}
                              </button>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CUSTOM CALENDAR SLIDER AND TIME SELECTION TAB */}
        {activeTab === 'agenda' && (
          <div className="space-y-5">
            
            {/* Step Status service display */}
            {!selectedService ? (
              <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-2xl text-center space-y-3">
                <Scissors className="w-8 h-8 text-zinc-600 mx-auto animate-bounce" />
                <p className="text-xs text-zinc-400">Selecione um serviço na aba ao lado antes de escolher a data.</p>
                <button
                  onClick={() => setActiveTab('servicos')}
                  className="bg-[#C40000] hover:bg-red-600 text-white font-display text-xs font-semibold py-2 px-5 rounded-full"
                >
                  Ver Serviços Disponíveis
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                
                {/* Chosen service summary visual card */}
                <div className="bg-gradient-to-r from-zinc-950 to-zinc-900 border border-[#C40000]/20 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-[#C40000]">
                      {getServiceIcon(selectedService.icon)}
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-wider font-mono text-zinc-500">Serviço Selecionado</p>
                      <p className="text-xs font-bold text-white leading-tight">{selectedService.name}</p>
                      <p className="text-[10px] font-mono text-zinc-400 mt-0.5">R$ {selectedService.price.toFixed(2)} • {selectedService.duration} minutos</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('servicos')}
                    className="text-[10px] text-zinc-400 border border-zinc-800 px-2.5 py-1 rounded hover:bg-zinc-900/50"
                  >
                    Alterar
                  </button>
                </div>

                {/* 1. Date Selection UI */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold pl-1 flex justify-between">
                    <span>1. Escolha a Data:</span>
                    <span className="text-[#C40000]">Maio de 2026</span>
                  </label>
                  
                  {/* Slider horizontal for weekly dates */}
                  <div className="flex gap-2.5 overflow-x-auto pb-1 invisible-scrollbar" style={{ scrollbarWidth: 'none' }}>
                    {weekdays.map(d => {
                      const isSelectedDate = selectedDate === d.dateString;
                      return (
                        <button
                          key={d.dateString}
                          type="button"
                          onClick={() => {
                            setSelectedDate(d.dateString);
                            setSelectedTimeSlot(''); // Clear previously selected time slot
                          }}
                          className={`shrink-0 w-14 rounded-xl py-2 flex flex-col items-center justify-center transition border ${
                            isSelectedDate
                              ? 'bg-gradient-to-b from-[#C40000] to-[#E01919] border-[#C40000] text-white shadow-md'
                              : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:border-zinc-800 hover:text-white'
                          }`}
                        >
                          <span className="text-[9px] uppercase font-mono font-bold">{d.dayName}</span>
                          <span className="text-sm font-display font-extrabold my-0.2">{d.dayNum}</span>
                          <span className="text-[8px] opacity-70 uppercase font-mono">{d.monthName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Hour Selection UI */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold pl-1 flex justify-between">
                    <span>2. Escolha o Horário:</span>
                    <span className="text-zinc-500">Almoço bloqueado das 12:30 às 13:15h</span>
                  </label>

                  <div className="grid grid-cols-4 gap-2">
                    {ALL_HOURS.map(slot => {
                      const busy = isSlotOccupied(selectedDate, slot);
                      const isSelectedSlot = selectedTimeSlot === slot;
                      
                      // Filter standard barber block custom slots for visual completeness
                      const isLunch = slot === '12:30' || slot === '13:15';
                      
                      if (isLunch) {
                        return (
                          <div
                            key={slot}
                            className="bg-zinc-950/40 border border-zinc-900/30 rounded-xl py-2 text-center select-none"
                            title="Intervalo Almoço"
                          >
                            <span className="block text-[11px] font-mono text-zinc-650 font-medium">Intervalo</span>
                            <span className="block text-[8px] uppercase tracking-[0.2px] font-mono text-zinc-500 font-bold">{slot}</span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={busy}
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`rounded-xl py-2 flex flex-col items-center justify-center transition border font-mono ${
                            busy
                              ? 'bg-zinc-950/20 border-zinc-950/60 text-zinc-600 cursor-not-allowed'
                              : isSelectedSlot
                                ? 'bg-gradient-to-b from-[#1E4E8C] to-[#1e58a3] border-[#1E4E8C] text-white font-bold shadow-md glow-blue'
                                : 'bg-zinc-950 border-zinc-900 text-zinc-200 hover:border-[#1E4E8C]'
                          }`}
                        >
                          <span className="text-[11px] font-bold">{slot}</span>
                          <span className={`text-[8px] uppercase tracking-[0.2px] font-bold ${
                            busy ? 'text-red-500/80 font-semibold' : 'text-[#4D7DBF]'
                          }`}>
                            {busy ? 'Ocupado' : 'Livre'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Client identification UI */}
                <div className="space-y-3 bg-[#0a0a0c] border border-zinc-900 p-4 rounded-2xl">
                  <h5 className="text-[10px] font-mono uppercase tracking-wider text-zinc-300 font-bold">
                    3. Seus Dados de Agendamento:
                  </h5>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Seu Nome Completo:</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ex: Carlos Albuquerque"
                        className="w-full bg-black border border-zinc-850 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C40000]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">WhatsApp de Contato:</label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => {
                          // Allow numbers only
                          const clean = e.target.value.replace(/\D/g, '');
                          setCustomerPhone(clean);
                        }}
                        placeholder="Apenas números ex: 11999998888"
                        className="w-full bg-black border border-zinc-850 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C40000] font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Preferências ou Observação (Opcional):</label>
                      <textarea
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        placeholder="Ex: Gosto da costeleta bem quadrada, ou corte bem curto nas laterais..."
                        className="w-full bg-black border border-zinc-850 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C40000] h-14 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Booking active Submit and alert info */}
                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={!selectedTimeSlot}
                    className={`w-full font-display font-extrabold text-xs tracking-wider uppercase py-3.5 rounded-full transition shadow-lg ${
                      selectedTimeSlot
                        ? 'bg-gradient-to-r from-[#C40000] to-[#E01919] hover:from-[#E01919] hover:to-[#ff2828] text-white cursor-pointer'
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    {!selectedTimeSlot 
                      ? 'ESCOLHA UM HORÁRIO PARA CONFIRMAR' 
                      : `CONFIRMAR AGENDAMENTO EM ${selectedTimeSlot} DESSE DIA`
                    }
                  </button>
                  <p className="text-[9px] text-center text-zinc-500 leading-snug">
                    Respeitamos rigorosamente seu horário. Cancelamentos ou reagendamentos podem ser feitos a qualquer momento diretamente pela área do cliente ou no WhatsApp.
                  </p>
                </div>

              </form>
            )}

          </div>
        )}



        {/* PORTFOLIO / GALLERY SHOWCASE TAB */}
        {activeTab === 'portfolio' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-display font-bold uppercase">Portfólio Premium</h3>
              <p className="text-[10px] font-mono text-zinc-500">Nossa galeria de transformações e cortes clássicos</p>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {portfolio.map(p => (
                <div key={p.id} className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-xl">
                  
                  {/* Absolute title badge */}
                  <div className="p-3 bg-zinc-900/40 border-b border-zinc-900/60">
                    <h4 className="text-xs font-bold font-display uppercase tracking-wide text-white">{p.title}</h4>
                    <p className="text-[10px] text-zinc-450 leading-relaxed mt-0.5">{p.description}</p>
                  </div>

                  {/* Dual comparative comparison view */}
                  <div className="grid grid-cols-2 bg-black">
                    <div className="relative aspect-[4/3] group overflow-hidden border-r border-zinc-900">
                      <img 
                        src={p.beforeImg} 
                        alt="Antes" 
                        className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-2 left-2 bg-black/80 backdrop-blur text-[9px] font-mono px-2 py-0.5 rounded text-red-500 font-bold border border-red-950">ANTES</span>
                    </div>

                    <div className="relative aspect-[4/3] group overflow-hidden">
                      <img 
                        src={p.afterImg} 
                        alt="Depois" 
                        className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-2 right-2 bg-black/80 backdrop-blur text-[9px] font-mono px-2 py-0.5 rounded text-green-500 font-bold border border-green-950">DEPOIS</span>
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-950/80 flex items-center justify-between">
                    <span className="text-[9px] text-[#A8A8A8] font-mono font-bold uppercase flex items-center gap-1">
                      <Sparkle className="w-3.5 h-3.5 text-[#C40000] pulse-glow" /> 
                      Navalha & Degradê Vieira
                    </span>
                    <button
                      onClick={() => {
                        // Pre-select corte and schedule
                        setSelectedService(services[0]);
                        setActiveTab('agenda');
                      }}
                      className="text-[9px] font-bold font-mono uppercase bg-[#C40000] text-white px-2.5 py-1 rounded-lg"
                    >
                      Agendar Semelhante
                    </button>
                  </div>

                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* FIXED BOTTOM NAVIGATION BAR FOR CELULAR EXPERIENCE */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-[#0a0a0c]/95 backdrop-blur-md border-t border-zinc-900/80 px-4 flex items-center justify-between z-40 max-w-lg mx-auto shadow-2xl">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'home' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-client-home"
        >
          <Award className={`w-5 h-5 ${activeTab === 'home' ? 'animate-pulse' : ''}`} />
          <span className="text-[9px] font-medium tracking-wide">Vieira</span>
        </button>

        <button
          onClick={() => setActiveTab('servicos')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'servicos' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-client-services"
        >
          <Scissors className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Serviços</span>
        </button>

        <button
          onClick={() => setActiveTab('agenda')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'agenda' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-client-agenda"
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Agendar</span>
        </button>

        <button
          onClick={() => setActiveTab('portfolio')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'portfolio' ? 'text-[#C40000]' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          id="nav-client-portfolio"
        >
          <MapPin className="w-5 h-5" />
          <span className="text-[9px] font-medium tracking-wide">Visitar</span>
        </button>
      </div>

    </div>
  );
}
