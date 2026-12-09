import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Необязательный ключ CARTO (carto.com/basemaps/apikey) → в .env: VITE_CARTO_KEY=...
// Если ключа нет или тайлы CARTO не грузятся, карта сама переключится на OpenStreetMap в тёмной теме.
const CARTO_KEY = import.meta.env.VITE_CARTO_KEY;
const CARTO_DARK_URL = `https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${CARTO_KEY}`;
const OSM_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

// Обычная тёмная карта на тайлах OpenStreetMap (CSS-фильтр .dark-tiles лежит в index.css)
function addOsmDark(map) {
  return L.tileLayer(OSM_URL, {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
    className: 'dark-tiles'
  }).addTo(map);
}

function addBaseLayer(map) {
  if (!CARTO_KEY) {
    addOsmDark(map);
    return;
  }

  const carto = L.tileLayer(CARTO_DARK_URL, {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }).addTo(map);

  let errors = 0;
  carto.on('tileerror', () => {
    errors += 1;
    if (errors === 4) {
      // тайлы CARTO не грузятся — запасной вариант
      map.removeLayer(carto);
      addOsmDark(map);
    }
  });
}

// ====== HTML пинов (классы Tailwind) ======
function pinHTML(venue, isSelected) {
  const hasSeats = venue.availableSeats > 0;
  return `
    <div class="relative flex flex-col items-center cursor-pointer ${isSelected ? 'scale-125' : 'hover:scale-110'} transition-transform duration-300">
      <div class="px-2 py-0.5 rounded-full text-[9px] font-extrabold flex items-center gap-1 border bg-[#0E1726]/90 whitespace-nowrap ${
        venue.hasPower
          ? 'text-[#00F5D4] border-[#00F5D4]/60 shadow-[0_0_12px_rgba(0,245,212,0.3)]'
          : 'text-slate-500 border-slate-800'
      }">
        ⚡ <span class="font-mono ${hasSeats ? 'text-[#00F5D4]' : 'text-rose-400'}">${
          hasSeats ? venue.availableSeats + ' місць' : 'Зайнято'
        }</span>
      </div>
      <div class="w-9 h-9 mt-1 mb-2 rounded-2xl rotate-45 flex items-center justify-center border-2 bg-[#0B131E] ${
        isSelected
          ? 'border-white shadow-[0_0_30px_rgba(0,245,212,0.8)]'
          : venue.hasPower
            ? 'border-[#FBBF24] text-[#FBBF24] shadow-[0_0_18px_rgba(245,158,11,0.35)]'
            : 'border-slate-800 text-slate-600'
      }">
        <div class="-rotate-45 text-sm">${venue.isPromoted ? '✨' : '▣'}</div>
      </div>
      ${
        venue.isPromoted && !isSelected
          ? '<div class="absolute bottom-0 bg-[#FDE047] text-slate-950 text-[8px] font-black px-1 rounded-sm uppercase tracking-tighter">VIP</div>'
          : ''
      }
    </div>`;
}

const makePinIcon = (venue, isSelected) =>
  L.divIcon({
    className: 'lumina-pin',
    html: pinHTML(venue, isSelected),
    iconSize: [80, 66],
    iconAnchor: [40, 56]
  });

const userIcon = L.divIcon({
  className: 'lumina-user',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  html: `
    <div class="relative w-8 h-8 pointer-events-none">
      <div class="absolute -inset-2 rounded-full bg-[#00F5D4]/20 animate-ping"></div>
      <div class="relative w-8 h-8 rounded-full bg-[#00F5D4]/30 border-2 border-[#00F5D4] flex items-center justify-center shadow-[0_0_25px_rgba(0,245,212,0.6)]">
        <div class="w-3.5 h-3.5 rounded-full bg-white"></div>
      </div>
    </div>`
});

const MapView = forwardRef(function MapView(
  { center, venues, selectedVenue, onSelectVenue, userPos, isOffline },
  ref
) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const userMarkerRef = useRef(null);
  const outerCircleRef = useRef(null);
  const innerCircleRef = useRef(null);
  const routeRef = useRef(null);
  const onSelectRef = useRef(onSelectVenue);
  const [error, setError] = useState(null);

  onSelectRef.current = onSelectVenue;

  // Методы для App.jsx: mapRef.current.flyTo([lat, lng], zoom) / getCenter()
  useImperativeHandle(ref, () => ({
    flyTo: (pos, zoom = 15) => mapRef.current?.flyTo(pos, zoom, { duration: 0.9 }),
    getCenter: () => {
      const c = mapRef.current?.getCenter();
      return c ? { lat: c.lat, lng: c.lng } : null;
    }
  }));

  // ---- Создание карты ----
  useEffect(() => {
    let map;
    try {
      map = L.map(containerRef.current, {
        center,
        zoom: 15,
        maxZoom: 19,
        zoomControl: false
      });
    } catch (e) {
      console.error('Leaflet init error:', e);
      setError(String(e?.message || e));
      return;
    }

    mapRef.current = map;
    addBaseLayer(map);

    // Радиус вокруг пользователя
    outerCircleRef.current = L.circle(userPos, {
      radius: 400,
      color: '#00F5D4',
      weight: 1,
      dashArray: '4 6',
      fillColor: '#00F5D4',
      fillOpacity: 0.06,
      interactive: false
    }).addTo(map);

    innerCircleRef.current = L.circle(userPos, {
      radius: 150,
      stroke: false,
      fillColor: '#A855F7',
      fillOpacity: 0.12,
      interactive: false
    }).addTo(map);

    // Подстраиваемся под размер контейнера (рамка смартфона / полный экран)
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markersRef.current = [];
      userMarkerRef.current = null;
      outerCircleRef.current = null;
      innerCircleRef.current = null;
      routeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Пины заведений ----
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = venues.map((venue) => {
      const isSelected = selectedVenue?.id === venue.id;
      const marker = L.marker(venue.pos, {
        icon: makePinIcon(venue, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
        keyboard: false
      }).addTo(map);
      marker.on('click', () => onSelectRef.current?.(venue));
      return marker;
    });
  }, [venues, selectedVenue?.id]);

  // ---- Позиция пользователя + радиус ----
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(userPos, {
        icon: userIcon,
        interactive: false,
        keyboard: false,
        zIndexOffset: 500
      }).addTo(map);
    } else {
      userMarkerRef.current.setLatLng(userPos);
    }

    outerCircleRef.current?.setLatLng(userPos);
    innerCircleRef.current?.setLatLng(userPos);
  }, [userPos]);

  // ---- Оффлайн-маршрут ----
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeRef.current) {
      map.removeLayer(routeRef.current);
      routeRef.current = null;
    }
    if (isOffline && selectedVenue) {
      routeRef.current = L.polyline([userPos, selectedVenue.pos], {
        color: '#FBBF24',
        weight: 4,
        dashArray: '8 4',
        interactive: false
      }).addTo(map);
    }
  }, [isOffline, selectedVenue, userPos]);

  // ---- Полёт к выбранному заведению (со сдвигом, чтобы нижняя карточка не закрывала пин) ----
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedVenue) return;

    const z = Math.max(map.getZoom(), 15);
    const target = map.unproject(map.project(L.latLng(selectedVenue.pos), z).add([0, 140]), z);
    map.flyTo(target, z, { duration: 0.9 });
  }, [selectedVenue?.id]);

  return (
    // isolate + z-0: чтобы внутренние z-index Leaflet не перекрывали шапку, кнопки и карточку
    <div className="absolute inset-0 z-0 isolate">
      <div ref={containerRef} className="absolute inset-0" />
      {error && (
        <div className="absolute left-3 right-3 top-3 z-[1000] rounded-xl border border-rose-500/40 bg-[#0E1726]/95 p-3 text-[11px] text-rose-300 break-words">
          Помилка карти: {error}
        </div>
      )}
    </div>
  );
});

export default MapView;