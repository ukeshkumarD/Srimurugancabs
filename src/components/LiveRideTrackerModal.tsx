import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  CarFront,
  ExternalLink,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Radio,
  Square,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { updateBookingLiveLocation } from '../firebase';
import { Booking } from '../types/cab';

interface LiveRideTrackerModalProps {
  booking: Booking | null;
  canBroadcastGps?: boolean;
  viewerRole: 'admin' | 'customer';
  onClose: () => void;
}

interface LatLngPoint {
  lat: number;
  lng: number;
}

const DEFAULT_TN_CENTER: LatLngPoint = { lat: 13.0418, lng: 80.2341 };

function formatDuration(durationMs?: number): string {
  if (!durationMs || durationMs <= 0) return '—';
  const totalMinutes = Math.round(durationMs / 60000);
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function formatUpdatedAgo(iso?: string): string {
  if (!iso) return 'No GPS signal yet';
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 15) return 'Updated just now';
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `Updated ${diffMin}m ago`;
  return `Updated ${new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

interface RouteMapSceneProps {
  bookingId: string;
  originAddress: string;
  destinationAddress: string;
  liveLat?: number;
  liveLng?: number;
  plateNumber: string;
  onRouteInfo: (info: { distanceText: string; durationText: string }) => void;
  onRouteError: (msg: string | null) => void;
}

const RouteMapScene: React.FC<RouteMapSceneProps> = ({
  bookingId,
  originAddress,
  destinationAddress,
  liveLat,
  liveLng,
  plateNumber,
  onRouteInfo,
  onRouteError,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const coreLib = useMapsLibrary('core');

  const [pickupPoint, setPickupPoint] = useState<LatLngPoint | null>(null);
  const [dropPoint, setDropPoint] = useState<LatLngPoint | null>(null);

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onRouteInfoRef = useRef(onRouteInfo);
  const onRouteErrorRef = useRef(onRouteError);

  onRouteInfoRef.current = onRouteInfo;
  onRouteErrorRef.current = onRouteError;

  const originKey = originAddress.trim();
  const destinationKey = destinationAddress.trim();
  const requestKey = `${bookingId}|${originKey}|${destinationKey}`;

  useEffect(() => {
    if (!map || !routesLib || !coreLib || !originKey || !destinationKey) return;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;

    const clearPolylines = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };

    const run = async () => {
      onRouteErrorRef.current(null);
      try {
        const originQuery = originKey.toLowerCase().includes('india')
          ? originKey
          : `${originKey}, Tamil Nadu, India`;
        const destQuery = destinationKey.toLowerCase().includes('india')
          ? destinationKey
          : `${destinationKey}, Tamil Nadu, India`;

        const { routes } = await routesLib.Route.computeRoutes({
          origin: originQuery,
          destination: destQuery,
          travelMode: 'DRIVING' as google.maps.TravelMode,
          fields: ['path', 'distanceMeters', 'durationMillis'],
        });

        if (cancelled) return;
        const primaryRoute = routes?.[0];
        if (!primaryRoute || !primaryRoute.path || primaryRoute.path.length === 0) {
          onRouteErrorRef.current('Could not find a driving route for these addresses.');
          lastFetchedKeyRef.current = requestKey;
          return;
        }

        clearPolylines();
        const created = primaryRoute.createPolylines({
          polylineOptions: {
            strokeColor: '#6A4DF5',
            strokeOpacity: 0.9,
            strokeWeight: 5,
          },
        });
        created.forEach((polyline) => polyline.setMap(map));
        polylinesRef.current = created;

        const pathPoints: LatLngPoint[] = primaryRoute.path.map((pt) => {
          const raw = pt as unknown as { lat: number | (() => number); lng: number | (() => number) };
          return {
            lat: typeof raw.lat === 'function' ? raw.lat() : raw.lat,
            lng: typeof raw.lng === 'function' ? raw.lng() : raw.lng,
          };
        });

        setPickupPoint(pathPoints[0]);
        setDropPoint(pathPoints[pathPoints.length - 1]);

        const bounds = new coreLib.LatLngBounds();
        pathPoints.forEach((p) => bounds.extend(p));
        map.fitBounds(bounds, 56);

        const distKm =
          typeof primaryRoute.distanceMeters === 'number'
            ? `${(primaryRoute.distanceMeters / 1000).toFixed(1)} km`
            : '—';
        const durText = formatDuration(primaryRoute.durationMillis ?? undefined);
        onRouteInfoRef.current({ distanceText: distKm, durationText: durText });
        lastFetchedKeyRef.current = requestKey;
      } catch (err: unknown) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : String(err);
        if (
          message.includes('RESOURCE_EXHAUSTED') ||
          message.includes('OVER_QUERY_LIMIT') ||
          message.includes('429') ||
          message.toLowerCase().includes('quota')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteErrorRef.current(
          'Unable to load live route map right now. Check network or try Open in Google Maps.'
        );
        lastFetchedKeyRef.current = requestKey;
      }
    };

    if (inFlightRef.current && inFlightRef.current.key === requestKey) {
      return;
    }

    const promise = run();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, coreLib, requestKey, originKey, destinationKey]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  // Re-center gently if live GPS moves
  useEffect(() => {
    if (!map || typeof liveLat !== 'number' || typeof liveLng !== 'number') return;
    map.panTo({ lat: liveLat, lng: liveLng });
  }, [map, liveLat, liveLng]);

  const hasLivePosition =
    typeof liveLat === 'number' && typeof liveLng === 'number';

  return (
    <>
      {pickupPoint && (
        <AdvancedMarker position={pickupPoint} title="Pickup Location">
          <div className="flex flex-col items-center">
            <span className="px-2 py-0.5 mb-1 rounded-full bg-white text-[#171923] text-[10.5px] font-bold shadow-md border border-[#E2E8F0]">
              Pickup
            </span>
            <span className="w-4 h-4 rounded-full bg-[#6A4DF5] border-2 border-white shadow-md" />
          </div>
        </AdvancedMarker>
      )}

      {dropPoint && (
        <AdvancedMarker position={dropPoint} title="Drop Location">
          <div className="flex flex-col items-center">
            <span className="px-2 py-0.5 mb-1 rounded-full bg-white text-[#171923] text-[10.5px] font-bold shadow-md border border-[#E2E8F0]">
              Drop
            </span>
            <span className="w-4 h-4 rounded-full bg-[#2D8E8A] border-2 border-white shadow-md" />
          </div>
        </AdvancedMarker>
      )}

      {hasLivePosition && (
        <AdvancedMarker
          position={{ lat: liveLat, lng: liveLng }}
          title={`Live Vehicle: ${plateNumber}`}
          zIndex={40}
        >
          <div className="flex flex-col items-center">
            <span className="px-2 py-0.5 mb-1 rounded-full bg-[#0F172A] text-white text-[10px] font-bold shadow-lg whitespace-nowrap">
              {plateNumber || 'LIVE CAB'}
            </span>
            <div className="relative flex items-center justify-center">
              <span className="absolute w-11 h-11 rounded-full bg-[#6A4DF5]/35 animate-ping" />
              <span className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[#6A4DF5] to-[#38B2AE] border-2 border-white shadow-lg flex items-center justify-center">
                <CarFront className="w-4.5 h-4.5 text-white" />
              </span>
            </div>
          </div>
        </AdvancedMarker>
      )}
    </>
  );
};

export const LiveRideTrackerModal: React.FC<LiveRideTrackerModalProps> = ({
  booking,
  canBroadcastGps = false,
  viewerRole,
  onClose,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [routeInfo, setRouteInfo] = useState<{
    distanceText: string;
    durationText: string;
  }>({ distanceText: '—', durationText: '—' });
  const [routeError, setRouteError] = useState<string | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastPushTimeRef = useRef<number>(0);

  const stopBroadcast = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsBroadcasting(false);
    setGpsStatusMsg(null);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!booking) {
      stopBroadcast();
      setRouteError(null);
      setGpsError(null);
    }
  }, [booking]);

  const startBroadcast = () => {
    if (!booking) return;
    if (!('geolocation' in navigator)) {
      setGpsError('GPS location is not supported on this device or browser.');
      return;
    }
    setGpsError(null);
    setGpsStatusMsg('Waiting for GPS lock...');
    setIsBroadcasting(true);
    lastPushTimeRef.current = 0;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const now = Date.now();
        if (now - lastPushTimeRef.current < 5000) return;
        lastPushTimeRef.current = now;

        const { latitude, longitude, heading } = position.coords;
        setGpsStatusMsg(
          `Sharing live GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`
        );
        void updateBookingLiveLocation(booking.id, {
          lat: latitude,
          lng: longitude,
          heading,
        }).catch(() => {
          setGpsError('Could not update live location. Check internet & permissions.');
        });
      },
      (err) => {
        setGpsError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Allow GPS access in your browser settings.'
            : 'Unable to read GPS signal right now.'
        );
        stopBroadcast();
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 12000 }
    );
  };

  if (!booking) return null;

  const hasLiveGps =
    typeof booking.liveLat === 'number' && typeof booking.liveLng === 'number';
  const externalDirectionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    booking.pickup
  )}&destination=${encodeURIComponent(booking.dropoff)}&travelmode=driving`;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label={`Live tracking for ${booking.id}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full sm:max-w-3xl max-h-[92dvh] overflow-y-auto rounded-t-[30px] sm:rounded-[30px] bg-white/95 backdrop-blur-2xl border border-white shadow-[0_24px_70px_rgba(15,23,42,0.35)] text-[#171923]"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-white/90 backdrop-blur-xl border-b border-slate-200/80">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    hasLiveGps
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : 'bg-[#EDE9FE] text-[#5B21B6]'
                  }`}
                >
                  <Radio className={`w-3 h-3 ${hasLiveGps ? 'animate-pulse' : ''}`} />
                  <span>{hasLiveGps ? 'LIVE GPS ACTIVE' : 'ROUTE TRACKING'}</span>
                </span>
                <span className="text-[12.5px] font-bold text-[#6A4DF5] tabular-nums">
                  {booking.id}
                </span>
              </div>
              <h2 className="mt-1 text-[18px] font-bold truncate">
                {booking.vehicleName} · {booking.plateNumber || 'Assigned Cab'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                stopBroadcast();
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0"
              aria-label="Close live tracking"
            >
              <X className="w-4.5 h-4.5 text-[#171923]" />
            </button>
          </div>

          {/* Interactive Google Map */}
          <div className="relative h-[320px] sm:h-[380px] w-full bg-slate-100">
            {apiKey ? (
              <APIProvider apiKey={apiKey} language="en" region="IN">
                <GoogleMap
                  defaultCenter={
                    hasLiveGps
                      ? { lat: booking.liveLat!, lng: booking.liveLng! }
                      : DEFAULT_TN_CENTER
                  }
                  defaultZoom={11}
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  gestureHandling="greedy"
                  mapTypeControl={false}
                  streetViewControl={false}
                  className="w-full h-full"
                >
                  <RouteMapScene
                    bookingId={booking.id}
                    originAddress={booking.pickup}
                    destinationAddress={booking.dropoff}
                    liveLat={booking.liveLat}
                    liveLng={booking.liveLng}
                    plateNumber={booking.plateNumber}
                    onRouteInfo={setRouteInfo}
                    onRouteError={setRouteError}
                  />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                <MapPin className="w-9 h-9 text-[#6A4DF5]" />
                <p className="mt-2 text-[14px] font-bold">
                  Google Maps key is not configured yet
                </p>
                <p className="mt-1 text-[12.5px] text-[#596072]">
                  Use Open in Google Maps below to inspect the route.
                </p>
              </div>
            )}

            {/* Floating Route Distance & ETA Badge */}
            <div className="absolute top-3 left-3 z-10 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md shadow-md border border-white flex items-center gap-3 text-[12px]">
              <div>
                <p className="text-[10px] font-semibold text-[#596072] uppercase">
                  Route Dist.
                </p>
                <p className="font-bold tabular-nums text-[#171923]">
                  {routeInfo.distanceText !== '—'
                    ? routeInfo.distanceText
                    : `${booking.distanceKm} km`}
                </p>
              </div>
              <div className="w-px h-6 bg-slate-200" />
              <div>
                <p className="text-[10px] font-semibold text-[#596072] uppercase">
                  Est. Time
                </p>
                <p className="font-bold tabular-nums text-[#6A4DF5]">
                  {routeInfo.durationText}
                </p>
              </div>
            </div>
          </div>

          {/* Info & Live GPS Share Controls */}
          <div className="p-5 space-y-4">
            {routeError && (
              <p className="px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-[12.5px] font-medium text-amber-900">
                {routeError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <p className="text-[11px] font-semibold text-[#596072] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#6A4DF5]" />
                  <span>Route</span>
                </p>
                <p className="mt-1 font-semibold text-[#171923] leading-snug">
                  {booking.pickup} → {booking.dropoff}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <p className="text-[11px] font-semibold text-[#596072] flex items-center gap-1">
                  <LocateFixed className="w-3.5 h-3.5 text-[#38B2AE]" />
                  <span>Live Vehicle Signal</span>
                </p>
                <p className="mt-1 font-semibold text-[#171923]">
                  {hasLiveGps
                    ? `${booking.liveLat!.toFixed(4)}, ${booking.liveLng!.toFixed(4)}`
                    : 'Waiting for driver GPS'}
                </p>
                <p className="text-[11.5px] text-[#596072] mt-0.5">
                  {formatUpdatedAgo(booking.liveUpdatedAt)}
                </p>
              </div>
            </div>

            {gpsError && (
              <p className="px-3.5 py-2.5 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-[12.5px] font-medium text-[#C23E4B]">
                {gpsError}
              </p>
            )}

            {gpsStatusMsg && (
              <p className="px-3.5 py-2.5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[12.5px] font-semibold text-[#0F766E] flex items-center gap-2">
                <Radio className="w-4 h-4 animate-pulse shrink-0" />
                <span>{gpsStatusMsg}</span>
              </p>
            )}

            {canBroadcastGps && booking.syncedToCloud && booking.status !== 'completed' && booking.status !== 'cancelled' && (
              <div className="rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#171923]">
                    {viewerRole === 'admin'
                      ? 'Broadcast Vehicle GPS (Admin / Driver Device)'
                      : 'Share Your Live Trip Location'}
                  </p>
                  <p className="text-[11.5px] text-[#596072]">
                    With your permission, this device sends live GPS every 5 seconds to the Admin Console map. You can stop anytime.
                  </p>
                </div>

                {isBroadcasting ? (
                  <button
                    type="button"
                    onClick={stopBroadcast}
                    className="h-9 px-4 rounded-full bg-[#C23E4B] hover:bg-[#9F1239] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Stop Sharing</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startBroadcast}
                    className="liquid-btn-primary h-9 px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Start Sharing Live GPS</span>
                  </button>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-200/80">
              <div className="flex flex-wrap gap-2">
                {booking.driverPhone && (
                  <a
                    href={`tel:${booking.driverPhone.replace(/\s+/g, '')}`}
                    className="liquid-btn-primary h-10 px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Driver ({booking.driverName})</span>
                  </a>
                )}
                <a
                  href={externalDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-pill h-10 px-4 rounded-full text-[13px] font-semibold text-[#171923] inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4 text-[#6A4DF5]" />
                  <span>Open in Google Maps</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopBroadcast();
                  onClose();
                }}
                className="liquid-pill h-10 px-4 rounded-full text-[13px] font-semibold text-[#4B5264]"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
