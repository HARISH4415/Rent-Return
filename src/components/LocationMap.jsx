import { Component } from 'react';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  MarkerPopup,
} from '@/components/ui/map';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '@/utils/formatters';

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticRadiusFallback({ locationLabel, latitude, longitude, products, height }) {
  const pins = products.length
    ? products.slice(0, 6)
    : [{ id: 'center', title: locationLabel, location: locationLabel, price_per_day: null }];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-[#EAE6F2] bg-[#F3EEFF]/65 p-5 ${height}`}
    >
      <div className="dot-pattern absolute inset-0 opacity-60" />
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6F2] bg-white px-3.5 py-1.5 text-xs font-bold text-[#19152B] shadow-sm">
            <Navigation className="h-3.5 w-3.5 text-[#5420A8]" />
            {locationLabel} Zone
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#5420A8] shadow-sm transition hover:bg-[#5420A8] hover:text-white"
          >
            Open Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
          {pins.map((pin) => (
            <div
              key={pin.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#5420A8]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#19152B] shadow-sm"
            >
              <MapPin className="h-3.5 w-3.5 text-[#5420A8]" />
              <span className="max-w-[140px] truncate">{pin.location || pin.title}</span>
              {pin.price_per_day && (
                <span className="rounded-full bg-[#EFE9FA] px-2 py-0.5 text-[11px] font-extrabold text-[#5420A8]">
                  {formatCurrency(pin.price_per_day)}/d
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-[11px] font-medium text-[#77738A]">
          Approximate pickup radius shown &bull; Exact address shared upon booking confirmation
        </p>
      </div>
    </div>
  );
}

export default function LocationMap({
  locationLabel = 'Austin, TX',
  latitude = 30.2672,
  longitude = -97.7431,
  products = [],
  height = 'h-72',
}) {
  if (MAPS_KEY) {
    const query = encodeURIComponent(`${latitude},${longitude}`);
    const embedSrc = `https://www.google.com/maps/embed/v1/place?key=${MAPS_KEY}&q=${query}&zoom=13`;
    return (
      <div className={`overflow-hidden rounded-3xl border border-[#EAE6F2] bg-white ${height}`}>
        <iframe
          title={`Map for ${locationLabel}`}
          src={embedSrc}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    );
  }

  const mapPins = products.length
    ? products.filter((p) => p.latitude != null && p.longitude != null)
    : [{ id: 'center', title: locationLabel, location: locationLabel, latitude, longitude }];

  const centerLng = mapPins[0]?.longitude ?? longitude;
  const centerLat = mapPins[0]?.latitude ?? latitude;

  return (
    <MapErrorBoundary
      fallback={
        <StaticRadiusFallback
          locationLabel={locationLabel}
          latitude={latitude}
          longitude={longitude}
          products={products}
          height={height}
        />
      }
    >
      <div
        className={`relative overflow-hidden rounded-3xl border border-[#EAE6F2] bg-white shadow-card ${height}`}
      >
        <Map center={[centerLng, centerLat]} zoom={11.5} theme="light">
          <MapControls position="bottom-right" showZoom showCompass showLocate />

          {mapPins.map((pin) => (
            <MapMarker
              key={pin.id}
              longitude={Number(pin.longitude)}
              latitude={Number(pin.latitude)}
            >
              <MarkerContent>
                <div className="flex items-center gap-1 rounded-full border border-white bg-[#5420A8] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md transition hover:scale-105 hover:bg-[#7C3AED]">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="tabular-nums">
                    {pin.price_per_day ? `${formatCurrency(pin.price_per_day)}/d` : pin.location}
                  </span>
                </div>
              </MarkerContent>

              {pin.price_per_day && (
                <MarkerPopup closeButton className="w-60 overflow-hidden rounded-2xl border border-[#EAE6F2] bg-white p-0 shadow-float">
                  <Link to={`/products/${pin.id}`} className="block">
                    <img
                      src={pin.images?.[0] || FALLBACK_PRODUCT_IMAGE}
                      alt={pin.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="h-28 w-full object-cover"
                    />
                    <div className="p-3">
                      <p className="line-clamp-1 text-xs font-extrabold text-[#19152B]">
                        {pin.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#77738A]">{pin.location}</p>
                      <p className="mt-1.5 text-sm font-extrabold tabular-nums text-[#5420A8]">
                        {formatCurrency(pin.price_per_day)}
                        <span className="text-xs font-medium text-[#77738A]"> / day</span>
                      </p>
                    </div>
                  </Link>
                </MarkerPopup>
              )}
            </MapMarker>
          ))}
        </Map>

        <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#EAE6F2] bg-white/95 px-3 py-1.5 text-xs font-bold text-[#19152B] shadow-sm backdrop-blur-sm">
          <Navigation className="h-3.5 w-3.5 text-[#5420A8]" />
          {locationLabel} &bull; {mapPins.length} pins
        </div>
      </div>
    </MapErrorBoundary>
  );
}
