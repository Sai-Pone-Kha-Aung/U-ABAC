import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Crosshair } from 'lucide-react';
import { ABAC_CAMPUS_CENTER, type RankTier } from '../data/mockAdminData';
import { RANK_TIER_CONFIG } from './TierBadge';
import { cn } from './tokens';

export interface MapPlacePin {
  id: string;
  name: string;
  tier: RankTier;
  lat: number;
  lng: number;
  status?: 'Published' | 'Pending review';
  subtitle?: string;
}

export type MapThemeStyle = 'voyager' | 'positron';

export interface PlacesMapProps {
  pins: MapPlacePin[];
  selectedId?: string | null;
  onSelectPin?: (id: string) => void;
  center?: { lat: number; lng: number };
  zoom?: number;
  heightClassName?: string;
  showResetButton?: boolean;
  showStyleToggle?: boolean;
  ariaLabel?: string;
  className?: string;
}

function buildRasterStyle(theme: MapThemeStyle): maplibregl.StyleSpecification {
  const isMinimal = theme === 'positron';

  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors',
      },
    },
    layers: [
      {
        id: 'osm-layer',
        type: 'raster',
        source: 'osm',
        minzoom: 0,
        maxzoom: 19,
        paint: isMinimal
          ? {
              'raster-saturation': -0.7,
              'raster-brightness-min': 0.14,
              'raster-contrast': -0.12,
            }
          : {
              'raster-saturation': -0.15,
              'raster-contrast': 0.02,
            },
      },
    ],
  };
}

function getTierGlyph(tier: RankTier): string {
  switch (tier) {
    case 'Platinum':
      return '★';
    case 'Gold':
      return '◆';
    case 'Silver':
      return '●';
    case 'Bronze':
      return '•';
  }
}

/**
 * Reusable MapLibre GL JS map component for U-ABAC Admin.
 * Uses crisp @2x Retina CARTO Voyager / Positron tiles (no API key required)
 * and renders custom Bronze / Silver / Gold / Platinum ranked pins with zIndex priority.
 */
export function PlacesMap({
  pins,
  selectedId,
  onSelectPin,
  center = ABAC_CAMPUS_CENTER,
  zoom = 15,
  heightClassName = 'h-[540px]',
  showResetButton = true,
  showStyleToggle = true,
  ariaLabel = 'U-ABAC places ranking map around ABAC Suvarnabhumi',
  className,
}: PlacesMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapTheme, setMapTheme] = useState<MapThemeStyle>('voyager');

  // Initialize MapLibre instance
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: buildRasterStyle(mapTheme),
      center: [center.lng, center.lat],
      zoom,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      map.resize();
    });

    // Add ABAC Suvarnabhumi Campus landmark marker
    const campusEl = document.createElement('div');
    campusEl.className =
      'px-2.5 py-1 rounded-full bg-surface/95 text-primary border border-primary/25 shadow-sm text-[11px] font-semibold tracking-tight pointer-events-none select-none';
    campusEl.textContent = 'ABAC Suvarnabhumi';

    new maplibregl.Marker({ element: campusEl, anchor: 'center' })
      .setLngLat([ABAC_CAMPUS_CENTER.lng, ABAC_CAMPUS_CENTER.lat])
      .addTo(map);

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [center.lat, center.lng, zoom]);

  // Update map tile style when toggled
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(buildRasterStyle(mapTheme));
  }, [mapTheme]);

  // Sync ranked place pins whenever pins or selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    pins.forEach((pin) => {
      const cfg = RANK_TIER_CONFIG[pin.tier];
      const isSelected = pin.id === selectedId;
      const isPending = pin.status === 'Pending review';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `${pin.name} (${pin.tier} tier)`);
      btn.style.backgroundColor = cfg.pinBg;
      btn.style.color = cfg.pinText;
      btn.style.borderColor = isSelected ? '#14213D' : cfg.pinBorder;
      btn.style.zIndex = String(isSelected ? 100 : cfg.zIndex);
      btn.className = cn(
        'group relative flex items-center gap-1.5 rounded-full border-2 shadow-md transition-transform duration-150 cursor-pointer select-none whitespace-nowrap',
        pin.tier === 'Platinum'
          ? 'px-3 py-1.5 text-xs font-bold'
          : pin.tier === 'Gold'
            ? 'px-2.5 py-1 text-xs font-semibold'
            : 'px-2 py-1 text-[11px] font-semibold',
        isSelected && 'scale-110 ring-4 ring-primary/25',
        !isSelected && 'hover:scale-105',
      );

      const glyph = document.createElement('span');
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = getTierGlyph(pin.tier);
      btn.appendChild(glyph);

      const label = document.createElement('span');
      label.textContent = pin.name;
      btn.appendChild(label);

      if (isPending) {
        const dot = document.createElement('span');
        dot.title = 'Pending review';
        dot.className =
          'inline-block w-2 h-2 rounded-full bg-[#F97316] ring-2 ring-white shrink-0';
        btn.appendChild(dot);
      }

      if (onSelectPin) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          onSelectPin(pin.id);
        });
      }

      const marker = new maplibregl.Marker({ element: btn, anchor: 'bottom' })
        .setLngLat([pin.lng, pin.lat])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [pins, selectedId, onSelectPin]);

  // Smoothly fly to selected pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const selected = pins.find((p) => p.id === selectedId);
    if (!selected) return;

    map.flyTo({
      center: [selected.lng, selected.lat],
      zoom: Math.max(map.getZoom(), 15.5),
      duration: 500,
    });
  }, [selectedId, pins]);

  const handleResetView = () => {
    mapRef.current?.flyTo({
      center: [center.lng, center.lat],
      zoom,
      duration: 500,
    });
  };

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-2xl border border-border-subtle bg-canvas',
        heightClassName,
        className,
      )}
    >
      <div
        ref={containerRef}
        role="region"
        aria-label={ariaLabel}
        className="w-full h-full"
      />

      {showStyleToggle && (
        <div
          role="group"
          aria-label="Map style"
          className="absolute top-3 left-3 z-10 inline-flex rounded-xl bg-surface/95 p-1 border border-border shadow-sm"
        >
          <button
            type="button"
            onClick={() => setMapTheme('voyager')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              mapTheme === 'voyager'
                ? 'bg-primary text-surface'
                : 'text-secondary hover:text-text',
            )}
          >
            Standard
          </button>
          <button
            type="button"
            onClick={() => setMapTheme('positron')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              mapTheme === 'positron'
                ? 'bg-primary text-surface'
                : 'text-secondary hover:text-text',
            )}
          >
            Minimal
          </button>
        </div>
      )}

      {showResetButton && (
        <button
          type="button"
          onClick={handleResetView}
          className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-xl bg-surface/95 px-3 py-2 text-xs font-semibold text-text border border-border shadow-sm hover:bg-surface cursor-pointer"
        >
          <Crosshair size={14} className="text-primary" aria-hidden="true" />
          <span>Recenter campus</span>
        </button>
      )}
    </div>
  );
}
