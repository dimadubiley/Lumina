import React, { useState, useRef } from 'react';
import MapView from './MapView';
import {
  Zap,
  Droplet,
  Cpu,
  Users,
  Search,
  MapPin,
  QrCode,
  WifiOff,
  Wifi,
  Clock,
  User,
  CheckCircle2,
  X,
  Navigation,
  Sparkles,
  Radio,
  Check,
  Compass,
  Smartphone,
  Maximize2,
  Bookmark,
  CreditCard,
  PlusCircle,
  LogOut,
  ChevronRight,
  RefreshCw,
  Crown
} from 'lucide-react';

// Центр карты (Одеса)
const CENTER = [46.4825, 30.7326];

// Заклади. Замість x/y тепер pos: [широта, довгота]
const INITIAL_VENUES = [
  {
    id: 1,
    name: "Lumina Cyber Lounge",
    category: "Преміум Коворкінг",
    address: "вул. Катерининська, 12",
    dist: "250 м",
    pos: [46.4843, 30.7380],
    hasPower: true,
    powerSource: "Дизель-генератор 120 кВт",
    hasWater: true,
    hasStarlink: true,
    internetSpeed: "480 Мбіт/с",
    availableSeats: 8,
    totalSeats: 30,
    pricePerSlot: "120 ₴ / год",
    rating: 4.96,
    reviewsCount: 420,
    isPromoted: true,
    coverUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    description: "Атмосферний хаб з автономним еко-живленням, скайп-кабінами та безперебійним водопостачанням.",
    lastUpdated: "щойно"
  },
  {
    id: 2,
    name: "Кав'ярня 'Ember Glow'",
    category: "Спешелті Кава & Енергія",
    address: "вул. Дерибасівська, 8",
    dist: "380 м",
    pos: [46.4846, 30.7326],
    hasPower: true,
    powerSource: "EcoFlow Pro Max x3",
    hasWater: true,
    hasStarlink: true,
    internetSpeed: "240 Мбіт/с",
    availableSeats: 3,
    totalSeats: 16,
    pricePerSlot: "50 ₴ в депозит",
    rating: 4.89,
    reviewsCount: 215,
    isPromoted: false,
    coverUrl: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
    description: "Затишний кофе-бар з теплой атмосферой свечения, резервним живленням та гарячою кухнею.",
    lastUpdated: "2 хв тому"
  },
  {
    id: 3,
    name: "Grand Aurora Bistro",
    category: "Лаунж & Робочий Простір",
    address: "Приморський бульвар, 1",
    dist: "700 м",
    pos: [46.4893, 30.7416],
    hasPower: true,
    powerSource: "Міська центральна лінія",
    hasWater: true,
    hasStarlink: true,
    internetSpeed: "350 Мбіт/с",
    availableSeats: 14,
    totalSeats: 50,
    pricePerSlot: "Депозит 200 ₴",
    rating: 4.93,
    reviewsCount: 610,
    isPromoted: true,
    coverUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
    description: "Повна автономія в самому серці міста: власний потужний генератор та опреснювач воды.",
    lastUpdated: "щойно"
  },
  {
    id: 4,
    name: "Mystic Loft 404",
    category: "Креативний Хаб",
    address: "вул. Пушкінська, 34",
    dist: "1.1 км",
    pos: [46.4780, 30.7370],
    hasPower: false,
    powerSource: "Знеструмлено (Зарядка до 17:00)",
    hasWater: true,
    hasStarlink: false,
    internetSpeed: "—",
    availableSeats: 0,
    totalSeats: 22,
    pricePerSlot: "Безкоштовно",
    rating: 4.41,
    reviewsCount: 88,
    isPromoted: false,
    coverUrl: "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=600&q=80",
    description: "Тимчасово функціонує як станція зарядки ґаджетів від портативних акумуляторів.",
    lastUpdated: "15 хв тому"
  },
  {
    id: 5,
    name: "Пункт Незламності 'Firefly'",
    category: "Громадський Еко-Хаб",
    address: "Соборна площа, 3",
    dist: "550 м",
    pos: [46.4777, 30.7377],
    hasPower: true,
    powerSource: "Промисловий Генератор 250 кВт",
    hasWater: true,
    hasStarlink: true,
    internetSpeed: "500 Мбіт/с",
    availableSeats: 32,
    totalSeats: 120,
    pricePerSlot: "Безкоштовно",
    rating: 4.98,
    reviewsCount: 1040,
    isPromoted: false,
    coverUrl: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80",
    description: "Безкоштовні робочі місця, гарячий чай, Starlink та дитяча зона.",
    lastUpdated: "щойно"
  }
];

export default function App() {
  const [venues, setVenues] = useState(INITIAL_VENUES);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('map'); // 'map' | 'bookings' | 'profile' | 'offline'
  const [isOffline, setIsOffline] = useState(false);
  const [isMobileFrame, setIsMobileFrame] = useState(true);

  // Карта (MapView отдаёт методы flyTo / getCenter через ref)
  const mapRef = useRef(null);
  const [userPos, setUserPos] = useState(CENTER);

  // User Auth & Role State
  const [userState, setUserState] = useState({
    isLoggedIn: false,
    name: '',
    email: '',
    role: 'user', // 'user' | 'owner'
    isPro: false,
    isVipBusiness: false,
    linkedCard: null, // e.g. "**** 4821"
    bookingsCountThisWeek: 1
  });

  // Modals inside Profile
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authRoleInput, setAuthRoleInput] = useState('user');
  const [authNameInput, setAuthNameInput] = useState('');
  const [authEmailInput, setAuthEmailInput] = useState('');

  // Modals for Adding Venue & Subscriptions & Cards
  const [showAddVenueModal, setShowAddVenueModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardInput, setCardInput] = useState('');

  // Form for New Venue
  const [newVenueForm, setNewVenueForm] = useState({
    name: '',
    category: 'Кав\'ярня / Коворкінг',
    address: '',
    powerSource: 'Дизель-генератор 50 кВт',
    hasPower: true,
    hasWater: true,
    hasStarlink: true,
    totalSeats: 20,
    pricePerSlot: '100 ₴ / год'
  });

  // Filters
  const [filters, setFilters] = useState({
    power: false,
    generator: false,
    water: false,
    seatsOnly: false,
    vip: false
  });

  // Booking Flow & Payment
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedBookingTime, setSelectedBookingTime] = useState("14:00");
  const [selectedDuration, setSelectedDuration] = useState("2 години");
  const [bookingStep, setBookingStep] = useState(1); // Step 1: Select Time & Duration, Step 2: Payment
  const [bookedSeatsCount, setBookedSeatsCount] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("online"); // 'online' | 'cash'
  const [bookingConfirmed, setBookingConfirmed] = useState(null);

  // Time slot options
  const TIME_SLOTS = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
  const DURATION_OPTIONS = ["1 година", "2 години", "4 години", "Весь день"];

  // User Bookings
  const [userBookings, setUserBookings] = useState([
    {
      id: "LUM-9921-X",
      venueName: "Lumina Cyber Lounge",
      address: "вул. Катерининська, 12",
      date: "Сьогодні",
      time: "16:00 - 18:00",
      seats: 1,
      payment: "Онлайн (Картка **** 4821)",
      qrData: "LUMINA-PASS-9921X",
      status: "Підтверджено",
      hasPower: true,
      powerSource: "Дизель-генератор 120 кВт",
      code: "00F-5D4"
    }
  ]);

  // ====== КАРТА ======

  const handleLocate = () => {
    if (!navigator.geolocation) {
      mapRef.current?.flyTo(userPos, 16);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = [p.coords.latitude, p.coords.longitude];
        setUserPos(pos);
        mapRef.current?.flyTo(pos, 16);
      },
      () => mapRef.current?.flyTo(userPos, 16) // якщо геопозицію не дозволили
    );
  };

  const toggleFilter = (key) => {
    setFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredVenues = venues.filter(v => {
    if (filters.power && !v.hasPower) return false;
    if (filters.generator && !v.powerSource.toLowerCase().includes('генератор')) return false;
    if (filters.water && !v.hasWater) return false;
    if (filters.seatsOnly && v.availableSeats <= 0) return false;
    if (filters.vip && !v.isPromoted) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return v.name.toLowerCase().includes(q) || v.category.toLowerCase().includes(q) || v.address.toLowerCase().includes(q);
    }
    return true;
  });

  // Owner Mode Realtime Toggles
  const toggleOwnerPower = (venueId) => {
    setVenues(prev => prev.map(v => {
      if (v.id === venueId) {
        const nextState = !v.hasPower;
        return {
          ...v,
          hasPower: nextState,
          powerSource: nextState ? "Генератор (УВІМК)" : "Знеструмлено",
          lastUpdated: "щойно"
        };
      }
      return v;
    }));
  };

  const toggleOwnerWater = (venueId) => {
    setVenues(prev => prev.map(v => {
      if (v.id === venueId) {
        return {
          ...v,
          hasWater: !v.hasWater,
          lastUpdated: "щойно"
        };
      }
      return v;
    }));
  };

  const adjustOwnerSeats = (venueId, delta) => {
    setVenues(prev => prev.map(v => {
      if (v.id === venueId) {
        return {
          ...v,
          availableSeats: Math.max(0, Math.min(v.totalSeats, v.availableSeats + delta)),
          lastUpdated: "щойно"
        };
      }
      return v;
    }));
  };

  // Auth Handler
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setUserState({
      isLoggedIn: true,
      name: authNameInput || (authRoleInput === 'owner' ? 'Власник Закладу' : 'Олексій Коваленко'),
      email: authEmailInput || 'user@lumina.app',
      role: authRoleInput,
      isPro: false,
      isVipBusiness: false,
      linkedCard: null,
      bookingsCountThisWeek: 1
    });
    setShowAuthModal(false);
  };

  // Register New Venue
  const handleCreateVenue = (e) => {
    e.preventDefault();

    // Новий заклад з'являється біля поточного центру карти
    const c = mapRef.current?.getCenter() ?? { lat: CENTER[0], lng: CENTER[1] };
    const newPos = [
      c.lat + (Math.random() - 0.5) * 0.006,
      c.lng + (Math.random() - 0.5) * 0.006
    ];

    const createdVenue = {
      id: Date.now(),
      name: newVenueForm.name || "Новий Заклад Lumina",
      category: newVenueForm.category,
      address: newVenueForm.address || "вул. Центральна, 1",
      dist: "100 м",
      pos: newPos,
      hasPower: newVenueForm.hasPower,
      powerSource: newVenueForm.powerSource,
      hasWater: newVenueForm.hasWater,
      hasStarlink: newVenueForm.hasStarlink,
      internetSpeed: "300 Мбіт/с",
      availableSeats: Number(newVenueForm.totalSeats),
      totalSeats: Number(newVenueForm.totalSeats),
      pricePerSlot: newVenueForm.pricePerSlot,
      rating: 5.0,
      reviewsCount: 1,
      isPromoted: userState.isVipBusiness,
      coverUrl: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
      description: "Офіційно зареєстрований партнерський заклад мережі Lumina.",
      lastUpdated: "щойно"
    };

    setVenues([createdVenue, ...venues]);
    setShowAddVenueModal(false);
  };

  // Link Bank Card
  const handleSaveCard = (e) => {
    e.preventDefault();
    const last4 = cardInput.slice(-4) || "8842";
    setUserState(prev => ({ ...prev, linkedCard: `**** ${last4}` }));
    setShowCardModal(false);
    setCardInput('');
  };

  // Confirm Reservation
  const handleConfirmBooking = () => {
    if (!selectedVenue) return;

    if (userState.role === 'user' && !userState.isPro && userState.bookingsCountThisWeek >= 3) {
      alert("Ви досягли ліміту 3 безкоштовних бронювань на тиждень! Оформіть Lumina PRO у профілі для безлімітного доступу.");
      return;
    }

    const randomPassCode = `${Math.floor(100 + Math.random() * 899)}-${Math.floor(100 + Math.random() * 899)}`;
    const newBooking = {
      id: `LUM-${Math.floor(1000 + Math.random() * 9000)}-Z`,
      venueName: selectedVenue.name,
      address: selectedVenue.address,
      date: "Сьогодні",
      time: `${selectedBookingTime} (${selectedDuration})`,
      seats: bookedSeatsCount,
      payment: paymentMethod === 'online'
        ? `Онлайн (${userState.linkedCard || 'Apple Pay'})`
        : "Готівкою в закладі",
      qrData: `LUMINA-PASS-${selectedVenue.id}-${Date.now()}`,
      status: "Підтверджено",
      hasPower: selectedVenue.hasPower,
      powerSource: selectedVenue.powerSource,
      code: randomPassCode
    };

    setVenues(prev => prev.map(v =>
      v.id === selectedVenue.id
        ? { ...v, availableSeats: Math.max(0, v.availableSeats - bookedSeatsCount) }
        : v
    ));

    setUserBookings([newBooking, ...userBookings]);
    setBookingConfirmed(newBooking);
  };

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col items-center justify-center p-0 sm:p-4 font-sans selection:bg-[#00F5D4] selection:text-slate-950">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Top Desktop Controls Bar */}
      <div className="hidden sm:flex items-center gap-4 mb-3 bg-[#0E1726]/90 border border-[#1E2E48] px-5 py-2.5 rounded-full text-xs text-slate-300 shadow-2xl backdrop-blur-md">
        <span className="flex items-center gap-2 text-slate-200 font-medium">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F5D4] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00F5D4]" />
          </span>
          <span className="bg-gradient-to-r from-[#00F5D4] via-[#38BDF8] to-[#C084FC] bg-clip-text text-transparent font-bold">
            Lumina Engine v3.0
          </span>
        </span>

        <div className="h-4 w-px bg-slate-800" />

        <button
          onClick={() => setIsMobileFrame(!isMobileFrame)}
          className="flex items-center gap-1.5 hover:text-[#00F5D4] transition-colors text-slate-300 cursor-pointer"
        >
          {isMobileFrame ? <Maximize2 size={13} /> : <Smartphone size={13} />}
          {isMobileFrame ? "Повноекранний режим" : "Вид Смартфона"}
        </button>
      </div>

      {/* MAIN MOBILE FRAME */}
      <div
        className={`w-full transition-all duration-500 relative flex flex-col bg-[#0B131E] overflow-hidden ${
          isMobileFrame
            ? "max-w-[420px] h-[870px] sm:rounded-[52px] border-[10px] border-[#131D2D] shadow-[0_0_90px_rgba(0,245,212,0.15)] ring-1 ring-[#1E2E48]"
            : "max-w-5xl h-screen sm:h-[92vh] sm:rounded-3xl border border-[#1E2E48] shadow-2xl"
        }`}
      >
        {/* Dynamic Notch */}
        {isMobileFrame && (
          <div className="bg-[#080D16] pt-3.5 pb-2 px-7 flex justify-between items-center z-50 select-none border-b border-[#141F32]">
            <span className="text-xs font-semibold text-slate-200 tracking-tight">09:41</span>
            <div className="w-28 h-5 bg-[#03060A] rounded-full flex items-center justify-between px-2.5 border border-[#1A283D] shadow-inner">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#00F5D4] animate-pulse" />
                <span className="text-[9px] font-mono text-[#00F5D4] tracking-wider font-bold">LUMINA</span>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#0E1726] border border-[#2D3F5E]" />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              {isOffline ? (
                <span className="text-[#FBBF24] font-mono text-[10px] flex items-center gap-1">
                  <WifiOff size={11} /> GPS
                </span>
              ) : (
                <span className="text-[#00F5D4] font-mono text-[10px] flex items-center gap-1">
                  <Radio size={11} className="animate-pulse" /> 5G
                </span>
              )}
            </div>
          </div>
        )}

        {/* FLOATING TOP APP BAR & FILTERS */}
        <header className="bg-[#0E1726]/90 backdrop-blur-xl border-b border-[#1E2E48] p-3.5 z-40 space-y-2.5 shadow-xl">
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00F5D4] via-[#38BDF8] to-[#C084FC] p-0.5 shadow-lg shadow-[#00F5D4]/20">
                <div className="w-full h-full bg-[#0B131E] rounded-full flex items-center justify-center text-[10px] font-black text-[#00F5D4]">
                  LM
                </div>
              </div>
              <div>
                <h1 className="font-extrabold text-sm tracking-wider bg-gradient-to-r from-white via-[#00F5D4] to-[#C084FC] bg-clip-text text-transparent">
                  LUMINA MAP
                </h1>
                <span className="text-[9px] text-[#A855F7] flex items-center gap-1 font-medium">
                  <Sparkles size={10} className="text-[#FBBF24]" /> Одеса • Мережа активна
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsOffline(!isOffline)}
              className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isOffline
                  ? 'bg-[#F59E0B]/20 border-[#F59E0B]/60 text-[#FDE047] shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                  : 'bg-[#141F32] border-[#1E2E48] text-slate-300 hover:border-[#00F5D4]/40'
              }`}
            >
              {isOffline ? <WifiOff size={11} /> : <Wifi size={11} className="text-[#00F5D4]" />}
              <span>{isOffline ? 'Офлайн' : 'Онлайн'}</span>
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Пошук місць, коворкінгів, генераторів..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#141F32]/80 text-slate-100 text-xs pl-9 pr-8 py-2.5 rounded-2xl border border-[#1E2E48] focus:outline-none focus:border-[#00F5D4] focus:ring-1 focus:ring-[#00F5D4]/50 transition-all placeholder:text-slate-500 shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5 pb-1 text-xs">
            <button
              onClick={() => toggleFilter('power')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filters.power
                  ? 'bg-gradient-to-r from-[#00F5D4] to-[#2DD4BF] text-slate-950 border-[#00F5D4] font-bold shadow-[0_0_18px_rgba(0,245,212,0.4)]'
                  : 'bg-[#141F32] text-slate-300 border-[#1E2E48] hover:border-[#00F5D4]/40'
              }`}
            >
              <Zap size={13} className={filters.power ? "fill-slate-950" : "text-[#00F5D4]"} />
              Світло
            </button>

            <button
              onClick={() => toggleFilter('generator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filters.generator
                  ? 'bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-slate-950 border-[#FBBF24] font-bold shadow-[0_0_18px_rgba(245,158,11,0.4)]'
                  : 'bg-[#141F32] text-slate-300 border-[#1E2E48] hover:border-[#FBBF24]/40'
              }`}
            >
              <Cpu size={13} className={filters.generator ? "text-slate-950" : "text-[#FBBF24]"} />
              Генератор
            </button>

            <button
              onClick={() => toggleFilter('water')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filters.water
                  ? 'bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white border-[#C084FC] font-bold shadow-[0_0_18px_rgba(168,85,247,0.4)]'
                  : 'bg-[#141F32] text-slate-300 border-[#1E2E48] hover:border-[#A855F7]/40'
              }`}
            >
              <Droplet size={13} className={filters.water ? "fill-white" : "text-[#C084FC]"} />
              Вода
            </button>

            <button
              onClick={() => toggleFilter('seatsOnly')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filters.seatsOnly
                  ? 'bg-gradient-to-r from-[#E879F9] to-[#C084FC] text-slate-950 border-[#E879F9] font-bold shadow-[0_0_18px_rgba(232,121,249,0.4)]'
                  : 'bg-[#141F32] text-slate-300 border-[#1E2E48] hover:border-[#E879F9]/40'
              }`}
            >
              <Users size={13} className={filters.seatsOnly ? "text-slate-950" : "text-[#E879F9]"} />
              Є місця
            </button>

            <button
              onClick={() => toggleFilter('vip')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filters.vip
                  ? 'bg-[#FDE047] text-slate-950 border-[#FBBF24] font-bold shadow-[0_0_15px_rgba(253,224,71,0.4)]'
                  : 'bg-[#141F32] text-[#FDE047] border-[#FBBF24]/30'
              }`}
            >
              <Sparkles size={13} />
              ТОП Місця
            </button>
          </div>
        </header>

        {/* OFFLINE HUD BANNER */}
        {isOffline && (
          <div className="bg-gradient-to-r from-[#F59E0B]/20 via-[#0B131E] to-[#F59E0B]/20 border-b border-[#F59E0B]/40 px-4 py-2 text-[11px] text-[#FDE047] flex items-center justify-between z-30 backdrop-blur-md">
            <span className="flex items-center gap-2 font-medium">
              <Compass size={14} className="animate-spin text-[#FBBF24]" />
              Офлайн HUD маршрутів • Кеш векторів збережено
            </span>
            <span className="text-[10px] bg-[#F59E0B]/20 px-2 py-0.5 rounded-md border border-[#F59E0B]/40 font-mono">
              АКТИВНО
            </span>
          </div>
        )}

        {/* MAIN DISPLAY CANVAS */}
        <div className="flex-1 relative overflow-hidden bg-[#070B12]">
          {/* TAB 1: MAP (справжня векторна карта MapLibre) */}
          {activeTab === 'map' && (
            <div className="w-full h-full relative overflow-hidden">
              <MapView
                ref={mapRef}
                center={CENTER}
                venues={filteredVenues}
                selectedVenue={selectedVenue}
                onSelectVenue={setSelectedVenue}
                userPos={userPos}
                isOffline={isOffline}
              />

              {/* Floating Map Controls */}
              <div className="absolute right-3.5 top-4 flex flex-col gap-2.5 z-20">
                <button
                  onClick={handleLocate}
                  className="w-10 h-10 rounded-2xl bg-[#0E1726]/90 border border-[#1E2E48] text-[#00F5D4] flex items-center justify-center shadow-xl backdrop-blur-md active:scale-95 transition-all hover:bg-slate-800 cursor-pointer"
                  title="Моє місцезнаходження"
                >
                  <Navigation size={17} />
                </button>
                <button
                  onClick={() => {
                    setVenues(INITIAL_VENUES);
                    setFilters({ power: false, generator: false, water: false, seatsOnly: false, vip: false });
                    setSearchQuery('');
                    setSelectedVenue(null);
                    mapRef.current?.flyTo(CENTER, 15);
                  }}
                  className="w-10 h-10 rounded-2xl bg-[#0E1726]/90 border border-[#1E2E48] text-slate-300 flex items-center justify-center shadow-xl backdrop-blur-md active:scale-95 transition-all hover:bg-slate-800 cursor-pointer"
                  title="Скинути фільтри та оновити"
                >
                  <RefreshCw size={15} />
                </button>
              </div>

              {/* VENUE BOTTOM SHEET */}
              {selectedVenue && (
                <div className="absolute inset-x-0 bottom-0 bg-[#0E1726]/95 backdrop-blur-2xl border-t border-[#1E2E48] rounded-t-[36px] p-4 shadow-[0_-10px_50px_rgba(0,0,0,0.9)] z-30 space-y-3">
                  <div className="w-10 h-1 bg-slate-700/80 rounded-full mx-auto" />

                  <div className="relative rounded-2xl overflow-hidden border border-[#1E2E48] h-24 bg-[#0B131E]">
                    <img
                      src={selectedVenue.coverUrl}
                      alt={selectedVenue.name}
                      className="w-full h-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1726] via-[#0E1726]/40 to-transparent" />

                    <button
                      onClick={() => setSelectedVenue(null)}
                      className="absolute right-3 top-3 p-1.5 rounded-full bg-[#070B12]/80 border border-[#1E2E48] text-slate-300 hover:text-white cursor-pointer"
                    >
                      <X size={14} />
                    </button>

                    <div className="absolute bottom-2 left-3.5 right-3.5">
                      <span className="text-[10px] text-[#00F5D4] font-semibold uppercase tracking-wider">
                        {selectedVenue.category} • {selectedVenue.dist}
                      </span>
                      <h2 className="font-extrabold text-base text-white leading-tight">{selectedVenue.name}</h2>
                      <p className="text-[11px] text-slate-300 flex items-center gap-1">
                        <MapPin size={11} className="text-[#C084FC]" /> {selectedVenue.address}
                      </p>
                    </div>
                  </div>

                  {/* Explicit Power & Water Indicators */}
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-bold ${
                        selectedVenue.hasPower
                          ? 'bg-[#00F5D4]/15 border-[#00F5D4]/50 text-[#00F5D4]'
                          : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Zap size={14} /> Світло
                      </span>
                      <span>{selectedVenue.hasPower ? 'Є' : 'НЕМАЄ'}</span>
                    </div>

                    <div
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-bold ${
                        selectedVenue.hasWater
                          ? 'bg-[#A855F7]/15 border-[#C084FC]/50 text-[#E879F9]'
                          : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Droplet size={14} /> Вода
                      </span>
                      <span>{selectedVenue.hasWater ? 'Є' : 'НЕМАЄ'}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-400 bg-[#0B131E] px-3 py-2 rounded-xl border border-[#1E2E48]">
                    <span>{selectedVenue.powerSource}</span>
                    <span className="font-mono text-[#00F5D4] font-bold">
                      Вільно: {selectedVenue.availableSeats} / {selectedVenue.totalSeats}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <div className="flex-1">
                      <span className="text-[10px] text-slate-400 block">Вартість:</span>
                      <span className="text-xs font-bold text-[#FDE047]">{selectedVenue.pricePerSlot}</span>
                    </div>

                    <button
                      disabled={selectedVenue.availableSeats <= 0}
                      onClick={() => {
                        setBookingStep(1);
                        setBookingConfirmed(null);
                        setIsBookingModalOpen(true);
                      }}
                      className={`flex-1 py-3 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
                        selectedVenue.availableSeats > 0
                          ? 'bg-gradient-to-r from-[#00F5D4] via-[#2DD4BF] to-[#A855F7] text-slate-950 shadow-[#00F5D4]/25 active:scale-95'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <QrCode size={16} />
                      {selectedVenue.availableSeats > 0 ? 'Забронювати місце' : 'Зайнято'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: USER QR PASSES */}
          {activeTab === 'bookings' && (
            <div className="p-4 h-full overflow-y-auto space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Bookmark className="text-[#00F5D4]" size={18} /> Мої QR-Перепустки
                </h2>
                <span className="text-[10px] bg-[#00F5D4]/10 text-[#00F5D4] border border-[#00F5D4]/30 px-2.5 py-0.5 rounded-full font-mono">
                  {userBookings.length} Активно
                </span>
              </div>

              {userBookings.map((bk) => (
                <div key={bk.id} className="bg-[#0E1726] border border-[#1E2E48] rounded-2xl p-4 space-y-3 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#00F5D4] via-[#FBBF24] to-[#A855F7]" />

                  <div className="flex justify-between items-start pt-1">
                    <div>
                      <span className="text-[10px] font-mono text-[#00F5D4] bg-[#00F5D4]/10 px-2 py-0.5 rounded border border-[#00F5D4]/30">
                        {bk.id}
                      </span>
                      <h3 className="font-extrabold text-sm text-slate-100 mt-1">{bk.venueName}</h3>
                      <p className="text-xs text-slate-400">{bk.address}</p>
                    </div>
                    <span className="px-2 py-1 bg-[#00F5D4]/10 text-[#00F5D4] border border-[#00F5D4]/30 text-[10px] font-bold rounded-full flex items-center gap-1">
                      <CheckCircle2 size={12} /> {bk.status}
                    </span>
                  </div>

                  <div className="bg-gradient-to-br from-[#0B131E] to-[#141F32] p-3.5 rounded-xl border border-[#1E2E48] flex items-center justify-between">
                    <div className="space-y-1.5">
                      <div className="text-xs text-slate-200 font-bold flex items-center gap-1.5">
                        <Clock size={13} className="text-[#FBBF24]" /> {bk.date}, {bk.time}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Оплата: <span className="font-semibold text-[#00F5D4]">{bk.payment}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Живлення: <span className="text-slate-200">{bk.powerSource}</span>
                      </div>
                    </div>

                    <div className="bg-white p-1.5 rounded-xl shadow-lg border-2 border-[#00F5D4] flex flex-col items-center">
                      <QrCode size={52} className="text-slate-950" />
                      <span className="text-[8px] font-mono text-slate-950 font-bold tracking-tighter mt-0.5">
                        {bk.code}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: PROFILE & REGISTRATION & ROLE MANAGEMENT */}
          {activeTab === 'profile' && (
            <div className="p-4 h-full overflow-y-auto space-y-4">

              {/* Logged Out View */}
              {!userState.isLoggedIn ? (
                <div className="bg-[#0E1726] border border-[#1E2E48] rounded-3xl p-5 text-center space-y-4 shadow-2xl">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#00F5D4] to-[#A855F7] p-0.5 mx-auto">
                    <div className="w-full h-full bg-[#0B131E] rounded-full flex items-center justify-center text-[#00F5D4]">
                      <User size={28} />
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold text-slate-100">Вхід та Реєстрація</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Увійдіть як <span className="text-[#00F5D4] font-semibold">Звичайний користувач</span> для бронювань або як <span className="text-[#FBBF24] font-semibold">Власник закладу</span> для керування картою.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                      className="flex-1 py-3 bg-[#141F32] hover:bg-slate-800 border border-[#1E2E48] rounded-xl text-xs font-bold text-slate-200"
                    >
                      Увійти
                    </button>
                    <button
                      onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}
                      className="flex-1 py-3 bg-gradient-to-r from-[#00F5D4] to-[#2DD4BF] text-slate-950 rounded-xl text-xs font-extrabold shadow-lg shadow-[#00F5D4]/20"
                    >
                      Реєстрація
                    </button>
                  </div>
                </div>
              ) : (
                /* LOGGED IN USER PROFILE */
                <div className="space-y-4">

                  {/* Account Header */}
                  <div className="bg-[#0E1726] border border-[#1E2E48] rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#141F32] border border-[#00F5D4]/40 flex items-center justify-center text-[#00F5D4] font-bold text-sm">
                        {userState.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-extrabold text-sm text-slate-100">{userState.name}</h3>
                          {userState.isPro && (
                            <span className="text-[9px] bg-[#00F5D4]/20 text-[#00F5D4] px-1.5 py-0.5 rounded font-mono font-bold">PRO</span>
                          )}
                          {userState.isVipBusiness && (
                            <span className="text-[9px] bg-[#FDE047]/20 text-[#FDE047] px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-0.5">
                              <Crown size={9} /> VIP БІЗНЕС
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">{userState.email}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setUserState({ ...userState, isLoggedIn: false })}
                      className="p-2 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Вийти"
                    >
                      <LogOut size={16} />
                    </button>
                  </div>

                  {/* REGULAR USER PROFILE CONTENT */}
                  {userState.role === 'user' && (
                    <div className="space-y-4">

                      {/* Subscription Cards & Status */}
                      <div className="bg-[#0E1726] border border-[#1E2E48] rounded-2xl p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                            <Sparkles size={14} className="text-[#00F5D4]" /> Тарифний план
                          </h4>
                          <span className="text-[10px] font-mono text-slate-400">
                            Використано: {userState.bookingsCountThisWeek} / {userState.isPro ? '∞' : '3'} броней
                          </span>
                        </div>

                        {!userState.isPro ? (
                          <div className="bg-gradient-to-br from-[#0B131E] to-[#141F32] p-3.5 rounded-xl border border-[#00F5D4]/30 space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-extrabold text-xs text-[#00F5D4]">Lumina PRO Pass</span>
                              <span className="text-xs font-bold text-slate-100">149 ₴ / місяць</span>
                            </div>
                            <p className="text-[10px] text-slate-400">
                              Безлімітні бронювання, пріоритет у черзі, офлайн-карти та сповіщення про увімкнення світла.
                            </p>
                            <button
                              onClick={() => setUserState(prev => ({ ...prev, isPro: true }))}
                              className="w-full py-2 bg-gradient-to-r from-[#00F5D4] to-[#2DD4BF] text-slate-950 font-extrabold text-xs rounded-lg shadow-md shadow-[#00F5D4]/20 mt-1"
                            >
                              Оформити Lumina PRO
                            </button>
                          </div>
                        ) : (
                          <div className="bg-[#00F5D4]/10 border border-[#00F5D4]/40 p-3 rounded-xl text-xs text-[#00F5D4] font-semibold flex items-center justify-between">
                            <span>Активна підписка Lumina PRO</span>
                            <CheckCircle2 size={16} />
                          </div>
                        )}
                      </div>

                      {/* Link Card Component */}
                      <div className="bg-[#0E1726] border border-[#1E2E48] rounded-2xl p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                            <CreditCard size={14} className="text-[#C084FC]" /> Платіжна картка
                          </h4>
                        </div>

                        {userState.linkedCard ? (
                          <div className="bg-[#070B12] p-3 rounded-xl border border-[#1E2E48] flex justify-between items-center text-xs">
                            <span className="font-mono text-slate-200">{userState.linkedCard}</span>
                            <span className="text-[10px] text-[#00F5D4] font-bold">Прив'язано</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => setShowCardModal(true)}
                            className="w-full py-2.5 bg-[#141F32] hover:bg-slate-800 border border-[#1E2E48] rounded-xl text-xs font-bold text-slate-200 flex items-center justify-center gap-2"
                          >
                            <PlusCircle size={14} className="text-[#00F5D4]" /> Прив'язати картку
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* OWNER PROFILE CONTENT */}
                  {userState.role === 'owner' && (
                    <div className="space-y-4">

                      {/* Register New Venue Button */}
                      <button
                        onClick={() => setShowAddVenueModal(true)}
                        className="w-full py-3.5 bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-slate-950 font-extrabold text-xs rounded-2xl shadow-xl shadow-[#FBBF24]/20 flex items-center justify-center gap-2"
                      >
                        <PlusCircle size={16} /> Зареєструвати новий заклад
                      </button>

                      {/* Owner VIP Subscription */}
                      <div className="bg-[#0E1726] border border-[#FBBF24]/40 rounded-2xl p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xs text-[#FDE047] flex items-center gap-1.5">
                            <Crown size={15} /> Lumina VIP Business
                          </h4>
                          <span className="text-[9px] bg-[#FDE047]/20 text-[#FDE047] px-2 py-0.5 rounded font-mono">
                            ПРОСУВАННЯ
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-400">
                          Пріоритетне відображення вашого закладу на вершині пошуку та сяючий VIP-значок на карті для тисяч користувачів.
                        </p>

                        {!userState.isVipBusiness ? (
                          <button
                            onClick={() => {
                              setUserState(prev => ({ ...prev, isVipBusiness: true }));
                              setVenues(prev => prev.map(v => ({ ...v, isPromoted: true })));
                            }}
                            className="w-full py-2.5 bg-gradient-to-r from-[#FDE047] to-[#FBBF24] text-slate-950 font-extrabold text-xs rounded-xl shadow-md"
                          >
                            Оформити VIP Просування (499 ₴/міс)
                          </button>
                        ) : (
                          <div className="bg-[#FDE047]/10 border border-[#FDE047]/40 p-2.5 rounded-xl text-xs text-[#FDE047] font-semibold flex items-center justify-between">
                            <span>VIP статус закладу активовано</span>
                            <CheckCircle2 size={16} />
                          </div>
                        )}
                      </div>

                      {/* Manage Owner Venues */}
                      <div className="space-y-3">
                        <h4 className="font-bold text-xs text-slate-300">Ваші заклади на карті ({venues.length}):</h4>

                        {venues.map((v) => (
                          <div key={v.id} className="bg-[#0E1726] border border-[#1E2E48] rounded-2xl p-3.5 space-y-2.5">
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-bold text-xs text-slate-100">{v.name}</h5>
                                <p className="text-[10px] text-slate-400">{v.address}</p>
                              </div>
                              {v.isPromoted && (
                                <span className="text-[8px] bg-[#FDE047] text-slate-950 font-black px-1.5 py-0.5 rounded">
                                  VIP
                                </span>
                              )}
                            </div>

                            {/* Control Toggles */}
                            <div className="grid grid-cols-3 gap-1.5 pt-1">
                              <button
                                onClick={() => toggleOwnerPower(v.id)}
                                className={`p-2 rounded-xl border text-[10px] font-bold flex items-center justify-between ${
                                  v.hasPower ? 'bg-[#00F5D4]/20 border-[#00F5D4] text-[#00F5D4]' : 'bg-[#070B12] border-[#1E2E48] text-slate-500'
                                }`}
                              >
                                <Zap size={12} /> {v.hasPower ? 'Світло Є' : 'Немає'}
                              </button>

                              <button
                                onClick={() => toggleOwnerWater(v.id)}
                                className={`p-2 rounded-xl border text-[10px] font-bold flex items-center justify-between ${
                                  v.hasWater ? 'bg-[#A855F7]/20 border-[#A855F7] text-[#C084FC]' : 'bg-[#070B12] border-[#1E2E48] text-slate-500'
                                }`}
                              >
                                <Droplet size={12} /> {v.hasWater ? 'Вода Є' : 'Немає'}
                              </button>

                              <div className="bg-[#070B12] border border-[#1E2E48] px-2 rounded-xl flex items-center justify-between text-[10px]">
                                <button onClick={() => adjustOwnerSeats(v.id, -1)} className="font-bold text-slate-300">-</button>
                                <span className="font-mono text-[#00F5D4] font-bold">{v.availableSeats}</span>
                                <button onClick={() => adjustOwnerSeats(v.id, 1)} className="font-bold text-slate-300">+</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {/* TAB 4: OFFLINE NAV */}
          {activeTab === 'offline' && (
            <div className="p-4 h-full overflow-y-auto space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <WifiOff className="text-[#FBBF24]" size={18} /> Офлайн Навігація
                </h2>
                <span className="text-[10px] bg-[#141F32] text-slate-400 px-2.5 py-0.5 rounded-full font-mono">
                  Кеш: 236 МБ
                </span>
              </div>

              <div className="bg-[#0E1726] border border-[#1E2E48] rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FBBF24]/20 text-[#FBBF24] border border-[#FBBF24]/40 flex items-center justify-center">
                    <Radio size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-200">Автономна маршрутизація</h4>
                    <p className="text-[10px] text-slate-400">Побудова шляхів без мобільного інтернету</p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#1E2E48]">
                  <div className="flex justify-between items-center text-xs p-2.5 bg-[#070B12] rounded-xl border border-[#1E2E48]">
                    <span className="text-slate-300 font-medium">Центр Одеси (Векторний граф)</span>
                    <span className="text-[#00F5D4] font-mono text-[10px] flex items-center gap-1">
                      <Check size={12} /> Завантажено (84 МБ)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MODAL: AUTHENTICATION (LOGIN / REGISTER) */}
        {showAuthModal && (
          <div className="absolute inset-0 bg-[#070B12]/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#0E1726] border border-[#1E2E48] rounded-[28px] w-full max-w-xs p-5 space-y-4 shadow-2xl relative">
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>

              <h3 className="font-extrabold text-sm text-slate-100 text-center">
                {authMode === 'login' ? 'Вхід в Lumina' : 'Створення Акаунту'}
              </h3>

              <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">

                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Тип акаунту:</label>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#070B12] rounded-xl border border-[#1E2E48]">
                    <button
                      type="button"
                      onClick={() => setAuthRoleInput('user')}
                      className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        authRoleInput === 'user' ? 'bg-[#00F5D4] text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      Користувач
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRoleInput('owner')}
                      className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        authRoleInput === 'owner' ? 'bg-[#FBBF24] text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      Власник
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Ім'я:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ваше ім'я"
                    value={authNameInput}
                    onChange={(e) => setAuthNameInput(e.target.value)}
                    className="w-full bg-[#141F32] border border-[#1E2E48] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00F5D4]"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Email:</label>
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    value={authEmailInput}
                    onChange={(e) => setAuthEmailInput(e.target.value)}
                    className="w-full bg-[#141F32] border border-[#1E2E48] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00F5D4]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-[#00F5D4] to-[#2DD4BF] text-slate-950 font-extrabold rounded-xl shadow-lg mt-2"
                >
                  {authMode === 'login' ? 'Увійти' : 'Зареєструватися'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD VENUE FOR OWNER */}
        {showAddVenueModal && (
          <div className="absolute inset-0 bg-[#070B12]/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#0E1726] border border-[#1E2E48] rounded-[28px] w-full max-w-xs p-5 space-y-3 shadow-2xl relative max-h-[85vh] overflow-y-auto">
              <button
                onClick={() => setShowAddVenueModal(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>

              <h3 className="font-extrabold text-sm text-slate-100 text-center">Реєстрація закладу</h3>

              <form onSubmit={handleCreateVenue} className="space-y-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Назва закладу:</label>
                  <input
                    type="text" required placeholder="Наприклад: Cyber Cafe 24/7"
                    value={newVenueForm.name}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, name: e.target.value })}
                    className="w-full bg-[#141F32] border border-[#1E2E48] rounded-xl px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Адреса:</label>
                  <input
                    type="text" required placeholder="вул. Дерибасівська, 1"
                    value={newVenueForm.address}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, address: e.target.value })}
                    className="w-full bg-[#141F32] border border-[#1E2E48] rounded-xl px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Кількість місць:</label>
                  <input
                    type="number" required placeholder="20"
                    value={newVenueForm.totalSeats}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, totalSeats: e.target.value })}
                    className="w-full bg-[#141F32] border border-[#1E2E48] rounded-xl px-3 py-1.5 text-slate-100"
                  />
                </div>

                {/* Toggles */}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setNewVenueForm(p => ({ ...p, hasPower: !p.hasPower }))}
                    className={`flex-1 py-1.5 rounded-lg border text-[10px] font-bold ${
                      newVenueForm.hasPower ? 'bg-[#00F5D4]/20 border-[#00F5D4] text-[#00F5D4]' : 'bg-[#070B12] border-[#1E2E48] text-slate-500'
                    }`}
                  >
                    Світло {newVenueForm.hasPower ? 'Є' : 'Ні'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewVenueForm(p => ({ ...p, hasWater: !p.hasWater }))}
                    className={`flex-1 py-1.5 rounded-lg border text-[10px] font-bold ${
                      newVenueForm.hasWater ? 'bg-[#A855F7]/20 border-[#A855F7] text-[#C084FC]' : 'bg-[#070B12] border-[#1E2E48] text-slate-500'
                    }`}
                  >
                    Вода {newVenueForm.hasWater ? 'Є' : 'Ні'}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-slate-950 font-extrabold rounded-xl shadow-lg mt-2"
                >
                  Опублікувати на карті
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: LINK BANK CARD */}
        {showCardModal && (
          <div className="absolute inset-0 bg-[#070B12]/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#0E1726] border border-[#1E2E48] rounded-[28px] w-full max-w-xs p-5 space-y-4 shadow-2xl relative">
              <button onClick={() => setShowCardModal(false)} className="absolute right-4 top-4 text-slate-400 hover:text-white">
                <X size={16} />
              </button>

              <h3 className="font-extrabold text-sm text-slate-100 text-center">Прив'язка картки</h3>

              <form onSubmit={handleSaveCard} className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Номер картки:</label>
                  <input
                    type="text" required placeholder="4441 •••• •••• 4821"
                    maxLength={19}
                    value={cardInput}
                    onChange={(e) => setCardInput(e.target.value)}
                    className="w-full bg-[#141F32] border border-[#1E2E48] rounded-xl px-3 py-2 text-slate-100 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-[#00F5D4] to-[#2DD4BF] text-slate-950 font-extrabold rounded-xl shadow-lg"
                >
                  Зберегти картку
                </button>
              </form>
            </div>
          </div>
        )}

        {/* BOOKING & PAYMENT MODAL */}
        {isBookingModalOpen && selectedVenue && (
          <div className="absolute inset-0 bg-[#070B12]/85 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-3">
            <div className="bg-[#0E1726] border border-[#1E2E48] rounded-[32px] w-full max-w-sm p-5 space-y-4 shadow-2xl relative">
              <button
                onClick={() => { setIsBookingModalOpen(false); setBookingConfirmed(null); setBookingStep(1); }}
                className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-full bg-[#070B12]"
              >
                <X size={16} />
              </button>

              {!bookingConfirmed ? (
                <>
                  <div className="text-center space-y-1 pt-1">
                    <span className="text-[10px] font-mono text-[#00F5D4] bg-[#00F5D4]/10 px-2 py-0.5 rounded border border-[#00F5D4]/30">
                      КРОК {bookingStep} З 2: {bookingStep === 1 ? 'ЧАС БРОНЮВАННЯ' : 'СПОСІБ ОПЛАТИ'}
                    </span>
                    <h3 className="font-extrabold text-base text-slate-100">{selectedVenue.name}</h3>
                    <p className="text-xs text-slate-400">{selectedVenue.address}</p>
                  </div>

                  {/* STEP 1: Select Time and Duration */}
                  {bookingStep === 1 && (
                    <div className="space-y-3.5">
                      {/* Select Time */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                          <Clock size={12} className="text-[#00F5D4]" /> Оберіть час початку:
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {TIME_SLOTS.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setSelectedBookingTime(t)}
                              className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                                selectedBookingTime === t
                                  ? 'bg-[#00F5D4] text-slate-950 border-[#00F5D4] shadow-[0_0_12px_rgba(0,245,212,0.4)]'
                                  : 'bg-[#070B12] border-[#1E2E48] text-slate-300 hover:border-[#00F5D4]/40'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Select Duration */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                          <Sparkles size={12} className="text-[#C084FC]" /> Тривалість перебування:
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {DURATION_OPTIONS.map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setSelectedDuration(d)}
                              className={`py-2 px-2.5 rounded-xl border text-[11px] font-semibold transition-all ${
                                selectedDuration === d
                                  ? 'bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white border-[#C084FC] shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                                  : 'bg-[#070B12] border-[#1E2E48] text-slate-400'
                              }`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => setBookingStep(2)}
                        className="w-full py-3.5 bg-gradient-to-r from-[#00F5D4] to-[#2DD4BF] text-slate-950 font-extrabold text-xs rounded-2xl shadow-xl shadow-[#00F5D4]/25 active:scale-95 transition-all flex items-center justify-center gap-2 mt-2"
                      >
                        Перейти до оплати <ChevronRight size={16} />
                      </button>
                    </div>
                  )}

                  {/* STEP 2: Payment Method */}
                  {bookingStep === 2 && (
                    <div className="space-y-3.5">
                      {/* Summary of chosen time */}
                      <div className="bg-[#070B12] p-2.5 rounded-xl border border-[#1E2E48] flex items-center justify-between text-xs">
                        <span className="text-slate-400">Час візиту:</span>
                        <span className="font-mono text-[#00F5D4] font-bold">
                          Сьогодні о {selectedBookingTime} ({selectedDuration})
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] text-slate-400 font-medium">Спосіб оплати:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('online')}
                            className={`py-2 px-2.5 rounded-xl border text-[11px] font-semibold transition-all ${
                              paymentMethod === 'online'
                                ? 'bg-[#00F5D4]/20 border-[#00F5D4] text-[#00F5D4]'
                                : 'bg-[#070B12] border-[#1E2E48] text-slate-400'
                            }`}
                          >
                            Онлайн карткою
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('cash')}
                            className={`py-2 px-2.5 rounded-xl border text-[11px] font-semibold transition-all ${
                              paymentMethod === 'cash'
                                ? 'bg-[#FBBF24]/20 border-[#FBBF24] text-[#FDE047]'
                                : 'bg-[#070B12] border-[#1E2E48] text-slate-400'
                            }`}
                          >
                            Готівкою в закладі
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setBookingStep(1)}
                          className="py-3 px-3 bg-[#070B12] border border-[#1E2E48] text-slate-300 font-bold text-xs rounded-2xl"
                        >
                          Назад
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmBooking}
                          className="flex-1 py-3.5 bg-gradient-to-r from-[#00F5D4] via-[#2DD4BF] to-[#A855F7] text-slate-950 font-extrabold text-xs rounded-2xl shadow-xl shadow-[#00F5D4]/25 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <QrCode size={17} /> Підтвердити та отримати QR
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center space-y-4 py-1">
                  <div className="w-12 h-12 bg-[#00F5D4]/20 text-[#00F5D4] border border-[#00F5D4]/40 rounded-full flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(0,245,212,0.4)]">
                    <CheckCircle2 size={26} />
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base text-slate-100">Бронь підтверджено!</h3>
                    <p className="text-xs text-slate-400">Перепустку збережено у вкладці «Перепустки»</p>
                  </div>

                  <div className="bg-gradient-to-b from-white to-slate-100 p-4 rounded-2xl inline-block border-4 border-[#00F5D4] shadow-[0_0_35px_rgba(0,245,212,0.4)] relative">
                    <QrCode size={135} className="text-slate-950" />
                    <span className="text-[10px] font-mono font-bold text-slate-900 block mt-1">
                      код: {bookingConfirmed.code}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setIsBookingModalOpen(false);
                      setBookingConfirmed(null);
                      setSelectedVenue(null);
                      setBookingStep(1);
                      setActiveTab('bookings');
                    }}
                    className="w-full py-3 bg-[#070B12] hover:bg-slate-900 border border-[#1E2E48] text-slate-100 font-bold text-xs rounded-2xl transition-all"
                  >
                    Переглянути мої перепустки
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOTTOM APP NAVIGATION BAR */}
        <nav className="bg-[#0E1726] border-t border-[#1E2E48] px-4 py-2.5 flex justify-around items-center z-40">
          <button
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'map' ? 'text-[#00F5D4] font-bold scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Navigation size={18} />
            <span className="text-[10px]">Карта</span>
          </button>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex flex-col items-center gap-1 transition-all relative ${
              activeTab === 'bookings' ? 'text-[#00F5D4] font-bold scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Bookmark size={18} />
            <span className="text-[10px]">Перепустки</span>
            {userBookings.length > 0 && (
              <span className="absolute -top-0.5 right-1.5 w-2 h-2 bg-[#00F5D4] rounded-full animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'profile' ? 'text-[#00F5D4] font-bold scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <User size={18} />
            <span className="text-[10px]">Профіль</span>
          </button>

          <button
            onClick={() => setActiveTab('offline')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'offline' ? 'text-[#00F5D4] font-bold scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <WifiOff size={18} />
            <span className="text-[10px]">Офлайн</span>
          </button>
        </nav>

        {/* Mobile Shell Home Indicator */}
        {isMobileFrame && (
          <div className="bg-[#0E1726] pb-1.5 flex justify-center select-none">
            <div className="w-32 h-1 bg-slate-700/60 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
}