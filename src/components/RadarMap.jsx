import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Compass, RotateCcw } from 'lucide-react';

const REGIONS = [
  {
    id: 'badalkumbura',
    name: 'Badalkumbura — Main Yard & HQ',
    short: 'Badalkumbura (HQ)',
    badge: 'MAIN PLANT YARD & HQ',
    coords: '6.8939° N, 81.2519° E',
    lat: 6.8939,
    lng: 81.2519,
    isHQ: true,
    activeProjects: 18,
    fleetUnits: 46,
    highlight:
      'Central Operations Headquarters, 24/7 Heavy Machinery Plant Yard, maintenance workshop, and primary rapid-dispatch hub for Uva & Southern zones.'
  },
  {
    id: 'badulla',
    name: 'Badulla District Operations',
    short: 'Badulla',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.9934° N, 81.0550° E',
    lat: 6.9934,
    lng: 81.055,
    isHQ: false,
    activeProjects: 11,
    fleetUnits: 16,
    highlight:
      'Hill-country road paving, retaining walls, slope stabilization, commercial complexes, and institutional civil engineering works.'
  },
  {
    id: 'monaragala',
    name: 'Monaragala Town & District Hub',
    short: 'Monaragala',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.8728° N, 81.3507° E',
    lat: 6.8728,
    lng: 81.3507,
    isHQ: false,
    activeProjects: 14,
    fleetUnits: 22,
    highlight:
      'District administrative buildings, highway carpeting, drainage infrastructure, and rapid heavy equipment rental deployment.'
  },
  {
    id: 'siyambalanduwa',
    name: 'Siyambalanduwa Eastern Corridor',
    short: 'Siyambalanduwa',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.9061° N, 81.5514° E',
    lat: 6.9061,
    lng: 81.5514,
    isHQ: false,
    activeProjects: 7,
    fleetUnits: 12,
    highlight:
      'Bulk earthmoving, irrigation canal structures, rural road metalling & tarring, and agricultural logistics infrastructure.'
  },
  {
    id: 'wellawaya',
    name: 'Wellawaya Highway & Civil Zone',
    short: 'Wellawaya',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.7369° N, 81.1028° E',
    lat: 6.7369,
    lng: 81.1028,
    isHQ: false,
    activeProjects: 9,
    fleetUnits: 14,
    highlight:
      'Major arterial road rehabilitation, bridge & culvert construction, commercial developments, and excavator/roller fleet hire.'
  },
  {
    id: 'kataragama',
    name: 'Kataragama & Southern Belt',
    short: 'Kataragama',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.4135° N, 81.3346° E',
    lat: 6.4135,
    lng: 81.3346,
    isHQ: false,
    activeProjects: 8,
    fleetUnits: 11,
    highlight:
      'Hospitality & pilgrims rest facilities, sacred-city concrete paving, tourism villas, and rapid crane & loader support.'
  }
];

const HQ = REGIONS[0];

export default function RadarMap({ isLight = false }) {
  const [activeId, setActiveId] = useState('badalkumbura');
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef({});

  const current = REGIONS.find((r) => r.id === activeId) || HQ;

  // Initialize Real Leaflet Map of Sri Lanka
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [6.79, 81.28],
      zoom: 9,
      zoomControl: true,
      scrollWheelZoom: false
    });
    mapRef.current = map;

    // Dispatch route polylines from Badalkumbura Main Yard to every project zone
    REGIONS.filter((r) => !r.isHQ).forEach((r) => {
      L.polyline(
        [
          [HQ.lat, HQ.lng],
          [r.lat, r.lng]
        ],
        {
          color: '#38bdf8',
          weight: 2,
          opacity: 0.65,
          dashArray: '6 8'
        }
      ).addTo(map);
    });

    // Add interactive glowing markers for each town
    REGIONS.forEach((r) => {
      const html = r.isHQ
        ? `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">
             <span style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(250,204,21,0.35);animation:radarPing 2s infinite;"></span>
             <span style="width:16px;height:16px;border-radius:9999px;background:#facc15;border:3px solid #050810;box-shadow:0 0 16px #facc15;"></span>
           </div>`
        : `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:22px;height:22px;">
             <span style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(14,165,233,0.35);animation:radarPing 2.4s infinite;"></span>
             <span style="width:12px;height:12px;border-radius:9999px;background:#0ea5e9;border:2.5px solid #050810;box-shadow:0 0 12px #0ea5e9;"></span>
           </div>`;

      const icon = L.divIcon({
        html,
        className: 'ekvin-map-marker',
        iconSize: r.isHQ ? [28, 28] : [22, 22],
        iconAnchor: r.isHQ ? [14, 14] : [11, 11]
      });

      const marker = L.marker([r.lat, r.lng], { icon })
        .addTo(map)
        .bindTooltip(r.isHQ ? '★ Badalkumbura (Main Yard)' : r.short, {
          permanent: true,
          direction: r.id === 'badulla' || r.id === 'wellawaya' ? 'left' : 'right',
          offset: [r.id === 'badulla' || r.id === 'wellawaya' ? -10 : 10, 0],
          className: r.isHQ ? 'ekvin-tooltip-hq' : 'ekvin-tooltip'
        });

      marker.on('click', () => {
        setActiveId(r.id);
      });

      markersRef.current[r.id] = marker;
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Swap Dark Matter / Voyager Light tiles when theme changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl = isLight
      ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

    tileLayerRef.current = L.tileLayer(tileUrl, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 18
    }).addTo(map);
  }, [isLight]);

  // Fly smoothly to selected region
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !current) return;
    map.flyTo([current.lat, current.lng], current.isHQ ? 10 : 10, {
      duration: 0.9
    });
  }, [activeId]);

  function resetSriLankaView() {
    mapRef.current?.flyTo([7.55, 80.75], 7, { duration: 1.0 });
  }

  function focusUvaZone() {
    mapRef.current?.flyTo([6.79, 81.28], 9, { duration: 0.9 });
  }

  return (
    <section id="footprint" className="theme-section-alt py-24 bg-[#0b1120]/60 border-y border-slate-400/15">
      <div className="mx-auto w-[min(1360px,92vw)]">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              UVA &amp; SOUTHERN OPERATIONS NETWORK
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold">
              Active Sites &amp;{' '}
              <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                Main Plant Yard.
              </span>
            </h2>
          </div>
          <p className="text-slate-400 max-w-md">
            Headquartered at our <strong className="text-amber-400">Badalkumbura Main Yard</strong>, delivering civil projects and rapid machinery dispatch across Badulla, Monaragala, Siyambalanduwa, Wellawaya &amp; Kataragama.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Real Interactive Sri Lanka Map */}
          <div className="theme-card lg:col-span-7 relative rounded-3xl overflow-hidden border border-sky-400/30 shadow-2xl min-h-[440px]">
            <div ref={mapElRef} className="w-full h-full min-h-[440px] z-10" />

            {/* Map View Controls Overlay */}
            <div className="absolute top-3.5 right-3.5 z-[400] flex gap-2">
              <button
                type="button"
                onClick={focusUvaZone}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050810]/85 backdrop-blur border border-sky-400/40 text-xs font-mono text-sky-300 hover:bg-sky-500/20 transition"
              >
                <Compass className="w-3.5 h-3.5" /> Project Zone
              </button>
              <button
                type="button"
                onClick={resetSriLankaView}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050810]/85 backdrop-blur border border-slate-400/30 text-xs font-mono text-slate-200 hover:border-amber-400 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Full Sri Lanka
              </button>
            </div>
          </div>

          {/* Region Details Card */}
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="theme-card lg:col-span-5 p-7 rounded-3xl bg-[#0d1526]/85 border border-sky-400/35 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap gap-2 mb-6">
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveId(r.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      r.id === activeId
                        ? r.isHQ
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-lg font-bold'
                          : 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-lg'
                        : 'bg-white/5 border border-slate-400/20 text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    {r.short}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-400 mb-3">
                <MapPin className="w-3 h-3" /> {current.badge}
              </div>

              <div className="font-mono text-xs text-sky-400 mb-1">{current.coords}</div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-3">{current.name}</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-7">{current.highlight}</p>

              <div className="grid grid-cols-2 gap-4 mb-7">
                <div className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                  <div className="font-display text-3xl font-extrabold text-sky-400">{current.activeProjects}</div>
                  <div className="text-xs text-slate-400 mt-1">Projects Delivered</div>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                  <div className="font-display text-3xl font-extrabold text-amber-400">{current.fleetUnits}</div>
                  <div className="text-xs text-slate-400 mt-1">Ready Machinery Units</div>
                </div>
              </div>
            </div>

            <a
              href="#contact"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-semibold text-sm hover:brightness-110 transition"
            >
              Schedule Dispatch from Badalkumbura Yard
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
