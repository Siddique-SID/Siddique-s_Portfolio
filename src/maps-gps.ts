/// <reference types="google.maps" />
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
}

declare global {
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
  interface Window {
    gm_authFailure?: () => void;
    SID_MAPS_GPS?: typeof MapsGpsBridge;
  }
}

const ATTRIBUTION_IDS = ["gmp_mcp_codeassist_v1_aistudio"];
const DEFAULT_CITY_CENTER = { lat: 53.4084, lng: -2.9916 }; // Liverpool, UK city center

export interface DispatchStop {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  kind: "depot" | "checkpoint" | "dropoff";
}

export interface DispatchRouteSummary {
  stops: DispatchStop[];
  path: Array<{ lat: number; lng: number }>;
  distanceLabel: string;
  durationLabel: string;
  source: "routes-api" | "fallback";
}

export type MapViewMode = "3d" | "2d";

export interface CarTelemetryUpdate {
  lat: number;
  lng: number;
  headingDeg: number;
  progressPct: number;
  speedKmh: number;
  nearestLabel: string;
  driving: boolean;
}

export interface GpsMapController {
  setMode: (mode: MapViewMode) => Promise<void>;
  getMode: () => MapViewMode;
  setDriverPosition: (lat: number, lng: number, label?: string, followCamera?: boolean) => void;
  startDriveAnimation: () => void;
  pauseDriveAnimation: () => void;
  isDriving: () => boolean;
  setFollowCar: (follow: boolean) => void;
  isFollowingCar: () => boolean;
  jumpToStop: (stopIndex: number) => void;
  focusEarthGlobe: () => void;
  focusLiverpool3D: () => void;
  orbitLiverpool3D: () => void;
  toggleTraffic2D: () => boolean;
  setMap3DStyle: (style: "HYBRID" | "SATELLITE") => void;
  recalculateRouteTo: (destination: { lat: number; lng: number; label: string; address: string }) => Promise<DispatchRouteSummary | null>;
  destroy: () => void;
}

export interface MountGpsMapOptions {
  hostEl: HTMLElement;
  searchHostEl?: HTMLElement | null;
  initialMode: MapViewMode;
  onStopsReady?: (summary: DispatchRouteSummary) => void;
  onLog?: (tag: string, msg: string) => void;
  onModeChanged?: (mode: MapViewMode) => void;
  onStopSelected?: (stop: DispatchStop, index: number) => void;
  onMapClickLocation?: (lat: number, lng: number) => void;
  onCarFrame?: (telemetry: CarTelemetryUpdate) => void;
}

let quotaBannerMounted = false;
let loaderConfigured = false;
let cachedDispatchSummary: DispatchRouteSummary | null = null;

function dispatchQuotaEvent(): void {
  window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
}

function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("OverQuotaMapError") ||
    msg.includes("QuotaExceededError") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("429")
  );
}

function showQuotaBanner(): void {
  if (quotaBannerMounted || typeof document === "undefined") return;
  const existing = document.getElementById("gmp-quota-banner");
  if (existing) {
    quotaBannerMounted = true;
    return;
  }
  const banner = document.createElement("div");
  banner.id = "gmp-quota-banner";
  banner.setAttribute("role", "status");
  banner.style.cssText =
    "position:sticky;top:0;z-index:999;background:#fffbeb;border-bottom:2px solid #f59e0b;color:#78350f;padding:10px 16px;font-size:13px;line-height:1.45;text-align:center;box-shadow:0 2px 6px rgba(10,10,10,0.08);";

  const span = document.createElement("span");
  span.append("Google Maps Platform quota reached. If you are the app owner, visit ");

  const link = document.createElement("a");
  link.href =
    "https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "maps developer site";
  link.style.cssText = "text-decoration:underline;font-weight:700;color:#451a03;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Dismiss";
  closeBtn.setAttribute("aria-label", "Dismiss Google Maps quota notice");
  closeBtn.style.cssText =
    "margin-left:12px;padding:2px 8px;border:1px solid #78350f;background:transparent;color:#78350f;font-size:11px;font-weight:600;cursor:pointer;";
  closeBtn.addEventListener("click", () => banner.remove());

  span.append(link, " for instructions to update your account.");
  banner.append(span, closeBtn);
  document.body.prepend(banner);
  quotaBannerMounted = true;
}

// Tier 1 Case A Quota Defense: early global auth/console listener
if (typeof window !== "undefined") {
  const prevAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    dispatchQuotaEvent();
    if (typeof prevAuthFailure === "function") prevAuthFailure();
  };

  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    origConsoleError.apply(console, args);
    const msg = args.map((a) => String(a)).join(" ");
    if (msg.includes("OverQuotaMapError") || msg.includes("QuotaExceededError")) {
      dispatchQuotaEvent();
    }
  };

  window.addEventListener("gmp-quota-exceeded", showQuotaBanner);
}

export function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function getApiKey(): string {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "").trim();
}

function ensureConfigured(): void {
  if (loaderConfigured) return;
  const key = getApiKey();
  setOptions({
    key,
    v: "weekly",
    language: "en",
    region: "GB",
  });
  loaderConfigured = true;
}

function formatDistanceMeters(meters: number | null | undefined): string {
  if (typeof meters !== "number" || !Number.isFinite(meters) || meters <= 0) {
    return "Live route";
  }
  if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`;
  return `${Math.round(meters)} m`;
}

function formatDurationMillis(ms: number | null | undefined): string {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) {
    return "Calculating";
  }
  const mins = Math.max(1, Math.round(ms / 60000));
  return `${mins} min`;
}

async function resolveDispatchStops(): Promise<DispatchStop[]> {
  if (cachedDispatchSummary && cachedDispatchSummary.stops.length >= 2) {
    return cachedDispatchSummary.stops;
  }

  try {
    const placesLib = (await importLibrary("places")) as google.maps.PlacesLibrary;
    const { places } = await placesLib.Place.searchByText({
      textQuery: "Liverpool Lime Street Bold Street Royal Albert Dock Liverpool UK",
      fields: ["displayName", "location", "formattedAddress"],
      locationBias: DEFAULT_CITY_CENTER,
      maxResultCount: 5,
      language: "en",
      region: "gb",
      internalUsageAttributionIds: ATTRIBUTION_IDS,
    } as google.maps.places.SearchByTextRequest);

    const valid = (places || []).filter((p) => p.location != null).slice(0, 4);
    if (valid.length >= 2) {
      return valid.map((p, idx) => ({
        id: p.id || `stop-${idx + 1}`,
        label: p.displayName || `Stop ${idx + 1}`,
        address: p.formattedAddress || "Liverpool, UK",
        lat: p.location!.lat(),
        lng: p.location!.lng(),
        kind: idx === 0 ? "depot" : idx === valid.length - 1 ? "dropoff" : "checkpoint",
      }));
    }
  } catch (err) {
    if (isQuotaError(err)) dispatchQuotaEvent();
  }

  return [
    {
      id: "depot-liverpool",
      label: "Dispatch Hub",
      address: "Liverpool City Centre, UK",
      lat: DEFAULT_CITY_CENTER.lat,
      lng: DEFAULT_CITY_CENTER.lng,
      kind: "depot",
    },
  ];
}

async function computeDispatchRoute(stops: DispatchStop[]): Promise<DispatchRouteSummary> {
  if (stops.length < 2) {
    return {
      stops,
      path: stops.map((s) => ({ lat: s.lat, lng: s.lng })),
      distanceLabel: "Hub Ready",
      durationLabel: "Live GPS",
      source: "fallback",
    };
  }

  try {
    const routesLib = (await importLibrary("routes")) as google.maps.RoutesLibrary;
    const origin = { lat: stops[0].lat, lng: stops[0].lng };
    const destination = { lat: stops[stops.length - 1].lat, lng: stops[stops.length - 1].lng };
    const intermediates = stops.slice(1, -1).map((s) => ({
      location: { lat: s.lat, lng: s.lng },
    }));

    const { routes } = await routesLib.Route.computeRoutes({
      origin,
      destination,
      intermediates,
      travelMode: "DRIVING",
      fields: ["path", "distanceMeters", "durationMillis", "viewport"],
      internalUsageAttributionIds: ATTRIBUTION_IDS,
    } as google.maps.routes.ComputeRoutesRequest);

    if (routes && routes.length > 0) {
      const route = routes[0];
      const rawPath = (route.path || []).map((pt) => ({
        lat: pt.lat,
        lng: pt.lng,
      }));
      const path =
        rawPath.length >= 2 ? rawPath : stops.map((s) => ({ lat: s.lat, lng: s.lng }));

      return {
        stops,
        path,
        distanceLabel: formatDistanceMeters(route.distanceMeters),
        durationLabel: formatDurationMillis(route.durationMillis),
        source: "routes-api",
      };
    }
  } catch (err) {
    if (isQuotaError(err)) dispatchQuotaEvent();
  }

  return {
    stops,
    path: stops.map((s) => ({ lat: s.lat, lng: s.lng })),
    distanceLabel: `${stops.length} stops`,
    durationLabel: "Direct leg",
    source: "fallback",
  };
}

interface CumulativePathPoint {
  lat: number;
  lng: number;
  cumDist: number;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}

function computeBearingDeg(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  if (Math.abs(a.lat - b.lat) < 1e-8 && Math.abs(a.lng - b.lng) < 1e-8) return 0;
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function buildCumulativePath(pts: Array<{ lat: number; lng: number }>): {
  points: CumulativePathPoint[];
  totalDist: number;
} {
  if (!pts || pts.length === 0) {
    return {
      points: [{ lat: DEFAULT_CITY_CENTER.lat, lng: DEFAULT_CITY_CENTER.lng, cumDist: 0 }],
      totalDist: 0,
    };
  }
  const points: CumulativePathPoint[] = [{ lat: pts[0].lat, lng: pts[0].lng, cumDist: 0 }];
  let total = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const segLen = haversineMeters(pts[i - 1], pts[i]);
    if (segLen > 0.25) {
      total += segLen;
      points.push({ lat: pts[i].lat, lng: pts[i].lng, cumDist: total });
    }
  }
  return { points, totalDist: total };
}

function sampleAlongCumulativePath(
  cumPts: CumulativePathPoint[],
  totalDist: number,
  distanceMeters: number
): { lat: number; lng: number; headingDeg: number; progressPct: number } {
  if (cumPts.length < 2 || totalDist <= 0.5) {
    return {
      lat: cumPts[0]?.lat ?? DEFAULT_CITY_CENTER.lat,
      lng: cumPts[0]?.lng ?? DEFAULT_CITY_CENTER.lng,
      headingDeg: 0,
      progressPct: 0,
    };
  }
  const clamped = ((distanceMeters % totalDist) + totalDist) % totalDist;
  let lo = 0;
  let hi = cumPts.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cumPts[mid].cumDist <= clamped) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const p1 = cumPts[lo];
  const p2 = cumPts[hi];
  const segLen = Math.max(0.001, p2.cumDist - p1.cumDist);
  const t = Math.min(1, Math.max(0, (clamped - p1.cumDist) / segLen));
  const lat = p1.lat + (p2.lat - p1.lat) * t;
  const lng = p1.lng + (p2.lng - p1.lng) * t;
  const headingDeg = computeBearingDeg(p1, p2);
  const progressPct = (clamped / totalDist) * 100;
  return { lat, lng, headingDeg, progressPct };
}

function findNearestStopLabel(
  lat: number,
  lng: number,
  stops: DispatchStop[],
  progressPct: number
): string {
  let bestStop: DispatchStop | null = null;
  let bestDist = Infinity;
  for (const st of stops) {
    const d = Math.hypot(st.lat - lat, st.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      bestStop = st;
    }
  }
  if (bestStop && bestDist < 0.0028) {
    return bestStop.label;
  }
  return `En route · ${Math.round(progressPct)}%`;
}

function findStopDistanceOnPath(
  stop: { lat: number; lng: number },
  cumPts: CumulativePathPoint[]
): number {
  let bestDist = Infinity;
  let bestCum = 0;
  for (const pt of cumPts) {
    const d = Math.hypot(pt.lat - stop.lat, pt.lng - stop.lng);
    if (d < bestDist) {
      bestDist = d;
      bestCum = pt.cumDist;
    }
  }
  return bestCum;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function buildCarSvgElement(driving: boolean): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 44 56");
  svg.setAttribute("width", "38");
  svg.setAttribute("height", "48");
  svg.setAttribute("aria-hidden", "true");
  svg.style.display = "block";
  svg.style.filter = "drop-shadow(0 3px 6px rgba(10,10,10,0.45))";

  const headlightOpacity = driving ? "0.95" : "0.28";
  const beaconColor = driving ? "#10B981" : "#F59E0B";

  svg.innerHTML = `
    <g>
      <polygon points="14,10 10,0 19,0 18,10" fill="#FEF08A" opacity="${headlightOpacity}"/>
      <polygon points="26,10 25,0 34,0 30,10" fill="#FEF08A" opacity="${headlightOpacity}"/>
      <rect x="6" y="13" width="5" height="9" rx="2" fill="#0A0A0A"/>
      <rect x="33" y="13" width="5" height="9" rx="2" fill="#0A0A0A"/>
      <rect x="6" y="36" width="5" height="9" rx="2" fill="#0A0A0A"/>
      <rect x="33" y="36" width="5" height="9" rx="2" fill="#0A0A0A"/>
      <rect x="9" y="8" width="26" height="42" rx="7" fill="#FFFDF8" stroke="#0A0A0A" stroke-width="2.4"/>
      <path d="M12 16 C12 12, 32 12, 32 16 L32 23 L12 23 Z" fill="#1E293B"/>
      <rect x="12" y="24" width="20" height="15" rx="3" fill="#EA580C" stroke="#0A0A0A" stroke-width="1.4"/>
      <rect x="13" y="40" width="18" height="4.5" rx="1.5" fill="#1E293B"/>
      <circle cx="22" cy="31.5" r="3.6" fill="${beaconColor}" stroke="#0A0A0A" stroke-width="1.3"/>
      <rect x="11" y="8.2" width="6" height="2.4" rx="1" fill="#FEF08A"/>
      <rect x="27" y="8.2" width="6" height="2.4" rx="1" fill="#FEF08A"/>
      <rect x="11" y="47.4" width="6" height="2.2" rx="1" fill="#EF4444"/>
      <rect x="27" y="47.4" width="6" height="2.2" rx="1" fill="#EF4444"/>
    </g>
  `;
  return svg;
}

interface CarMarker2DHandle {
  root: HTMLElement;
  rotator: HTMLElement;
  badge: HTMLElement;
  update: (headingDeg: number, label: string, driving: boolean) => void;
}

function createCarMarker2DHandle(initialHeadingDeg: number, label: string, driving: boolean): CarMarker2DHandle {
  const root = document.createElement("div");
  root.style.cssText =
    "position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center;transform:translate(0, 50%);pointer-events:auto;cursor:pointer;";

  const halo = document.createElement("div");
  halo.style.cssText =
    "position:absolute;inset:3px;border-radius:999px;border:2px solid rgba(16,185,129,0.55);background:rgba(16,185,129,0.12);transition:border-color 180ms ease,transform 180ms ease;";

  const rotator = document.createElement("div");
  rotator.style.cssText = `position:relative;display:flex;align-items:center;justify-content:center;transform:rotate(${initialHeadingDeg.toFixed(1)}deg);transform-origin:center center;will-change:transform;`;
  rotator.append(buildCarSvgElement(driving));

  const badge = document.createElement("div");
  badge.style.cssText =
    "position:absolute;top:-22px;left:50%;transform:translateX(-50%);padding:2px 6px;background:#0A0A0A;color:#FFFDF8;border:1.5px solid #10B981;font-family:'Inter Tight',sans-serif;font-size:10px;font-weight:700;letter-spacing:0.03em;white-space:nowrap;box-shadow:0 2px 8px rgba(10,10,10,0.35);";
  badge.textContent = label;

  root.append(halo, rotator, badge);

  let prevDriving = driving;
  const update = (headingDeg: number, nextLabel: string, isDriving: boolean) => {
    rotator.style.transform = `rotate(${headingDeg.toFixed(1)}deg)`;
    if (badge.textContent !== nextLabel) {
      badge.textContent = nextLabel;
    }
    if (isDriving !== prevDriving) {
      prevDriving = isDriving;
      halo.style.borderColor = isDriving ? "rgba(16,185,129,0.75)" : "rgba(245,158,11,0.55)";
      halo.style.transform = isDriving ? "scale(1.08)" : "scale(1)";
      badge.style.borderColor = isDriving ? "#10B981" : "#F59E0B";
      rotator.replaceChildren(buildCarSvgElement(isDriving));
    }
  };

  return { root, rotator, badge, update };
}

function createCar3DTemplate(driving: boolean): HTMLTemplateElement {
  const tpl = document.createElement("template");
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 56 56");
  svg.setAttribute("width", "46");
  svg.setAttribute("height", "46");
  const beaconColor = driving ? "#10B981" : "#F59E0B";
  svg.innerHTML = `
    <g>
      <circle cx="28" cy="28" r="24" fill="#0A0A0A" fill-opacity="0.82" stroke="${beaconColor}" stroke-width="3"/>
      <rect x="13" y="25" width="30" height="12" rx="4" fill="#FFFDF8" stroke="#0A0A0A" stroke-width="2"/>
      <path d="M18 25 L22 16 L35 16 L40 25 Z" fill="#EA580C" stroke="#0A0A0A" stroke-width="2"/>
      <polygon points="23,18 33.5,18 37,24.5 20.5,24.5" fill="#BAE6FD" stroke="#0A0A0A" stroke-width="1.2"/>
      <circle cx="19" cy="38" r="4.5" fill="#0A0A0A" stroke="#FFFDF8" stroke-width="1.5"/>
      <circle cx="37" cy="38" r="4.5" fill="#0A0A0A" stroke="#FFFDF8" stroke-width="1.5"/>
      <circle cx="28" cy="13.5" r="3.2" fill="${beaconColor}" stroke="#0A0A0A" stroke-width="1.2"/>
    </g>
  `;
  tpl.content.append(svg);
  return tpl;
}

export async function mountGpsMap(options: MountGpsMapOptions): Promise<GpsMapController> {
  const {
    hostEl,
    searchHostEl,
    onStopsReady,
    onLog,
    onModeChanged,
    onStopSelected,
    onMapClickLocation,
    onCarFrame,
  } = options;

  ensureConfigured();

  let destroyed = false;
  let currentMode: MapViewMode =
    options.initialMode === "3d" && supportsWebGL2() ? "3d" : "2d";
  let map3DStyle: "HYBRID" | "SATELLITE" = "HYBRID";
  let trafficOn = false;

  let map2D: google.maps.Map | null = null;
  let trafficLayer: google.maps.TrafficLayer | null = null;
  let infoWindow2D: google.maps.InfoWindow | null = null;
  let polyline2D: google.maps.Polyline | null = null;
  let driverMarker2D: google.maps.marker.AdvancedMarkerElement | null = null;
  let driverMarker2DHandle: CarMarker2DHandle | null = null;
  let stopMarkers2D: google.maps.marker.AdvancedMarkerElement[] = [];

  let map3D: google.maps.maps3d.Map3DElement | null = null;
  let polyline3D: google.maps.maps3d.Polyline3DElement | null = null;
  let driverMarker3D: google.maps.maps3d.Marker3DElement | null = null;
  let stopMarkers3D: google.maps.maps3d.Marker3DInteractiveElement[] = [];
  let popover3D: google.maps.maps3d.PopoverElement | null = null;

  let driving = false;
  let followCar = true;
  let rafId = 0;
  let lastFrameTs = 0;
  let lastHudNotifyTs = 0;
  let lastCameraFollowTs = 0;
  let routeProgressDist = 0;

  let driverState = {
    lat: DEFAULT_CITY_CENTER.lat,
    lng: DEFAULT_CITY_CENTER.lng,
    headingDeg: 0,
    progressPct: 0,
    label: "CAR · STANDBY",
  };

  if (!cachedDispatchSummary) {
    const stops = await resolveDispatchStops();
    if (destroyed) {
      return createNoopController();
    }
    cachedDispatchSummary = await computeDispatchRoute(stops);
    if (destroyed) {
      return createNoopController();
    }
  }

  let routeSummary = cachedDispatchSummary;
  let cumulativePath = buildCumulativePath(
    routeSummary.path.length >= 2
      ? routeSummary.path
      : routeSummary.stops.map((s) => ({ lat: s.lat, lng: s.lng }))
  );

  function syncDriverFromDistance(distMeters: number): void {
    const sampled = sampleAlongCumulativePath(
      cumulativePath.points,
      cumulativePath.totalDist,
      distMeters
    );
    const nearest = findNearestStopLabel(
      sampled.lat,
      sampled.lng,
      routeSummary.stops,
      sampled.progressPct
    );
    driverState = {
      lat: sampled.lat,
      lng: sampled.lng,
      headingDeg: sampled.headingDeg,
      progressPct: sampled.progressPct,
      label: driving ? `CAR · ${nearest}` : `PARKED · ${nearest}`,
    };
  }

  syncDriverFromDistance(0);
  onStopsReady?.(routeSummary);

  // Mount PlaceAutocompleteElement inside optional search host
  if (searchHostEl) {
    void mountSearchWidget(searchHostEl);
  }

  async function mountSearchWidget(container: HTMLElement): Promise<void> {
    try {
      const placesLib = (await importLibrary("places")) as google.maps.PlacesLibrary;
      if (destroyed || !container.isConnected) return;

      const autocompleteEl = new placesLib.PlaceAutocompleteElement({
        includedRegionCodes: ["gb"],
      });
      autocompleteEl.style.cssText = "width:100%;display:block;";
      container.innerHTML = "";
      container.append(autocompleteEl);

      autocompleteEl.addEventListener("gmp-select", async (ev: Event) => {
        const selectEvent = ev as unknown as {
          placePrediction?: { toPlace: () => google.maps.places.Place };
        };
        if (!selectEvent.placePrediction) return;
        try {
          const place = selectEvent.placePrediction.toPlace();
          await place.fetchFields({
            fields: ["displayName", "formattedAddress", "location"],
          });
          if (!place.location || destroyed) return;
          const dest = {
            lat: place.location.lat(),
            lng: place.location.lng(),
            label: place.displayName || "Selected Stop",
            address: place.formattedAddress || "Liverpool, UK",
          };
          onLog?.("DEST", `Dispatch target updated: ${dest.label}`);
          await controller.recalculateRouteTo(dest);
        } catch (err) {
          if (isQuotaError(err)) dispatchQuotaEvent();
        }
      });
    } catch (err) {
      if (isQuotaError(err)) dispatchQuotaEvent();
    }
  }

  function clear2DEntities(): void {
    stopMarkers2D.forEach((m) => {
      m.map = null;
    });
    stopMarkers2D = [];
    if (driverMarker2D) {
      driverMarker2D.map = null;
      driverMarker2D = null;
    }
    driverMarker2DHandle = null;
    if (polyline2D) {
      polyline2D.setMap(null);
      polyline2D = null;
    }
  }

  function clear3DEntities(): void {
    stopMarkers3D.forEach((m) => m.remove());
    stopMarkers3D = [];
    if (driverMarker3D) {
      driverMarker3D.remove();
      driverMarker3D = null;
    }
    if (polyline3D) {
      polyline3D.remove();
      polyline3D = null;
    }
    if (popover3D) {
      popover3D.remove();
      popover3D = null;
    }
  }

  async function render2D(): Promise<void> {
    try {
      const [mapsLib, markerLib, coreLib] = await Promise.all([
        importLibrary("maps") as Promise<google.maps.MapsLibrary>,
        importLibrary("marker") as Promise<google.maps.MarkerLibrary>,
        importLibrary("core") as Promise<google.maps.CoreLibrary>,
      ]);
      if (destroyed || !hostEl.isConnected) return;

      hostEl.innerHTML = "";
      const mapDiv = document.createElement("div");
      mapDiv.className = "lab-gmp-canvas";
      hostEl.append(mapDiv);

      const center = routeSummary.stops[0]
        ? { lat: routeSummary.stops[0].lat, lng: routeSummary.stops[0].lng }
        : DEFAULT_CITY_CENTER;

      map2D = new mapsLib.Map(mapDiv, {
        center,
        zoom: 14,
        mapId: "DEMO_MAP_ID",
        gestureHandling: "cooperative",
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        internalUsageAttributionIds: ATTRIBUTION_IDS,
      });

      infoWindow2D = new mapsLib.InfoWindow({ disableAutoPan: true });

      if (trafficOn) {
        trafficLayer = new mapsLib.TrafficLayer();
        trafficLayer.setMap(map2D);
      }

      map2D.addListener("click", (ev: google.maps.MapMouseEvent) => {
        if (!ev.latLng) return;
        const lat = ev.latLng.lat();
        const lng = ev.latLng.lng();
        onMapClickLocation?.(lat, lng);
      });

      await draw2DRouteAndMarkers(mapsLib, markerLib, coreLib);
    } catch (err) {
      if (isQuotaError(err)) dispatchQuotaEvent();
      onLog?.("MAP", "2D Map initialization encountered an error; check network or quota.");
    }
  }

  async function draw2DRouteAndMarkers(
    mapsLib: google.maps.MapsLibrary,
    markerLib: google.maps.MarkerLibrary,
    coreLib: google.maps.CoreLibrary
  ): Promise<void> {
    if (!map2D || destroyed) return;
    clear2DEntities();

    if (routeSummary.path.length >= 2) {
      polyline2D = new mapsLib.Polyline({
        path: routeSummary.path,
        strokeColor: "#1E40AF",
        strokeOpacity: 0.9,
        strokeWeight: 5,
        geodesic: true,
        map: map2D,
      });
    }

    const bounds = new coreLib.LatLngBounds();
    routeSummary.stops.forEach((stop, idx) => {
      const pos = { lat: stop.lat, lng: stop.lng };
      bounds.extend(pos);

      const bg =
        stop.kind === "depot" ? "#0A0A0A" : stop.kind === "dropoff" ? "#EA580C" : "#0D9488";
      const pin = new markerLib.PinElement({
        background: bg,
        borderColor: "#FFFDF8",
        glyphColor: "#FFFDF8",
        glyphText: String(idx + 1),
        scale: 1.05,
      });

      const marker = new markerLib.AdvancedMarkerElement({
        map: map2D!,
        position: pos,
        title: `${stop.label} — ${stop.address}`,
      });
      marker.append(pin);

      marker.addListener("click", () => {
        onStopSelected?.(stop, idx);
        if (infoWindow2D && map2D) {
          const box = document.createElement("div");
          box.style.cssText = "font-family:'Inter Tight',sans-serif;font-size:12px;color:#0A0A0A;max-width:220px;";
          const titleEl = document.createElement("strong");
          titleEl.textContent = `${idx + 1}. ${stop.label}`;
          const addrEl = document.createElement("div");
          addrEl.style.cssText = "margin-top:3px;opacity:0.78;";
          addrEl.textContent = stop.address;
          box.append(titleEl, addrEl);
          infoWindow2D.setContent(box);
          infoWindow2D.open(map2D, marker);
        }
      });

      stopMarkers2D.push(marker);
    });

    if (routeSummary.stops.length > 1) {
      map2D.fitBounds(bounds, 48);
    }

    driverMarker2DHandle = createCarMarker2DHandle(
      driverState.headingDeg,
      driverState.label,
      driving
    );
    driverMarker2D = new markerLib.AdvancedMarkerElement({
      map: map2D,
      position: { lat: driverState.lat, lng: driverState.lng },
      title: "Live Dispatch Vehicle",
      zIndex: 999,
    });
    driverMarker2D.append(driverMarker2DHandle.root);
  }

  async function render3D(): Promise<void> {
    if (!supportsWebGL2()) {
      currentMode = "2d";
      onModeChanged?.("2d");
      onLog?.("3D", "WebGL2 unavailable in this browser; switched to 2D Live Route Map.");
      await render2D();
      return;
    }

    try {
      const [maps3dLib, markerLib] = await Promise.all([
        importLibrary("maps3d") as Promise<google.maps.Maps3DLibrary>,
        importLibrary("marker") as Promise<google.maps.MarkerLibrary>,
      ]);
      if (destroyed || !hostEl.isConnected) return;

      hostEl.innerHTML = "";
      const focusPt = routeSummary.stops[0]
        ? { lat: routeSummary.stops[0].lat, lng: routeSummary.stops[0].lng, altitude: 25 }
        : { lat: DEFAULT_CITY_CENTER.lat, lng: DEFAULT_CITY_CENTER.lng, altitude: 25 };

      map3D = new maps3dLib.Map3DElement({
        center: focusPt,
        range: 2400,
        tilt: 64,
        heading: 22,
        mode: map3DStyle,
        gestureHandling: "COOPERATIVE",
        internalUsageAttributionIds: ATTRIBUTION_IDS,
      });
      map3D.className = "lab-gmp-canvas lab-gmp-3d";
      map3D.setAttribute("internal-usage-attribution-ids", ATTRIBUTION_IDS[0]);
      hostEl.append(map3D);

      map3D.addEventListener("gmp-error", () => {
        if (destroyed) return;
        onLog?.("3D", "3D Earth tiles unavailable here; switching to 2D Live Route Map.");
        void controller.setMode("2d");
      });

      map3D.addEventListener("gmp-click", (ev: Event) => {
        const clickEv = ev as google.maps.maps3d.LocationClickEvent;
        if (clickEv.position) {
          onMapClickLocation?.(clickEv.position.lat, clickEv.position.lng);
        }
      });

      await draw3DRouteAndMarkers(maps3dLib, markerLib);
    } catch (err) {
      if (isQuotaError(err)) dispatchQuotaEvent();
      currentMode = "2d";
      onModeChanged?.("2d");
      onLog?.("3D", "3D Earth fallback activated — loaded 2D Live Route Map.");
      await render2D();
    }
  }

  async function draw3DRouteAndMarkers(
    maps3dLib: google.maps.Maps3DLibrary,
    markerLib: google.maps.MarkerLibrary
  ): Promise<void> {
    if (!map3D || destroyed) return;
    clear3DEntities();

    if (routeSummary.path.length >= 2) {
      polyline3D = new maps3dLib.Polyline3DElement({
        coordinates: routeSummary.path,
        strokeColor: "#1E40AF",
        outerColor: "#FFFDF8",
        strokeWidth: 9,
        outerWidth: 0.35,
        altitudeMode: "RELATIVE_TO_GROUND",
        drawsOccludedSegments: true,
        geodesic: true,
      });
      map3D.append(polyline3D);
    }

    popover3D = new maps3dLib.PopoverElement({ open: false });
    map3D.append(popover3D);

    routeSummary.stops.forEach((stop, idx) => {
      const bg =
        stop.kind === "depot" ? "#0A0A0A" : stop.kind === "dropoff" ? "#EA580C" : "#0D9488";
      const pin = new markerLib.PinElement({
        background: bg,
        borderColor: "#FFFDF8",
        glyphColor: "#FFFDF8",
        glyphText: String(idx + 1),
        scale: 1.15,
      });

      const m3d = new maps3dLib.Marker3DInteractiveElement({
        position: { lat: stop.lat, lng: stop.lng, altitude: 28 },
        altitudeMode: "RELATIVE_TO_GROUND",
        extruded: true,
        label: stop.label,
        title: `${stop.label} — ${stop.address}`,
        collisionBehavior: "REQUIRED",
      });
      m3d.append(pin);

      m3d.addEventListener("gmp-click", () => {
        onStopSelected?.(stop, idx);
        if (popover3D && map3D) {
          popover3D.innerHTML = "";
          const card = document.createElement("div");
          card.style.cssText = "padding:8px 10px;max-width:220px;font-family:'Inter Tight',sans-serif;color:#0A0A0A;";
          const t = document.createElement("strong");
          t.style.fontSize = "12px";
          t.textContent = `${idx + 1}. ${stop.label}`;
          const a = document.createElement("p");
          a.style.cssText = "margin:4px 0 0;font-size:11px;opacity:0.8;";
          a.textContent = stop.address;
          card.append(t, a);
          popover3D.append(card);
          popover3D.positionAnchor = m3d;
          popover3D.open = true;
        }
      });

      map3D!.append(m3d);
      stopMarkers3D.push(m3d);
    });

    driverMarker3D = new maps3dLib.Marker3DElement({
      position: { lat: driverState.lat, lng: driverState.lng, altitude: 24 },
      altitudeMode: "RELATIVE_TO_GROUND",
      extruded: true,
      label: driverState.label,
      collisionBehavior: "REQUIRED",
    });
    driverMarker3D.append(createCar3DTemplate(driving));
    map3D.append(driverMarker3D);
  }

  function applyCarVisualsToMap(): void {
    if (currentMode === "2d" && driverMarker2D && driverMarker2DHandle) {
      driverMarker2D.position = { lat: driverState.lat, lng: driverState.lng };
      driverMarker2DHandle.update(driverState.headingDeg, driverState.label, driving);
    } else if (currentMode === "3d" && driverMarker3D) {
      driverMarker3D.position = { lat: driverState.lat, lng: driverState.lng, altitude: 24 };
      if (driverMarker3D.label !== driverState.label) {
        driverMarker3D.label = driverState.label;
      }
    }
  }

  function refresh3DCarStateIcon(): void {
    if (driverMarker3D) {
      driverMarker3D.replaceChildren(createCar3DTemplate(driving));
    }
    if (driverMarker2DHandle) {
      driverMarker2DHandle.update(driverState.headingDeg, driverState.label, driving);
    }
  }

  function emitCarTelemetry(speedMps: number): void {
    const speedKmh = driving ? Math.round(Math.min(64, Math.max(28, speedMps * 0.42))) : 0;
    onCarFrame?.({
      lat: driverState.lat,
      lng: driverState.lng,
      headingDeg: driverState.headingDeg,
      progressPct: driverState.progressPct,
      speedKmh,
      nearestLabel: driverState.label.replace(/^(CAR|PARKED|DRIVER)\s*·\s*/, ""),
      driving,
    });
  }

  function stopAnimationLoop(): void {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameTs = 0;
  }

  function runDriveFrame(now: number): void {
    if (destroyed || !driving) {
      stopAnimationLoop();
      return;
    }

    if (cumulativePath.totalDist <= 5) {
      driving = false;
      stopAnimationLoop();
      refresh3DCarStateIcon();
      emitCarTelemetry(0);
      return;
    }

    if (!lastFrameTs) {
      lastFrameTs = now;
    }
    const dt = Math.min(0.08, Math.max(0.001, (now - lastFrameTs) / 1000));
    lastFrameTs = now;

    // Traverse the route smoothly in ~26s per loop regardless of route distance
    const speedMps = Math.max(42, cumulativePath.totalDist / 26);
    routeProgressDist = (routeProgressDist + speedMps * dt) % cumulativePath.totalDist;

    syncDriverFromDistance(routeProgressDist);
    applyCarVisualsToMap();

    if (followCar) {
      if (currentMode === "2d" && map2D && now - lastCameraFollowTs >= 360) {
        lastCameraFollowTs = now;
        map2D.panTo({ lat: driverState.lat, lng: driverState.lng });
      } else if (currentMode === "3d" && map3D && now - lastCameraFollowTs >= 1150) {
        lastCameraFollowTs = now;
        map3D.flyCameraTo({
          endCamera: {
            center: { lat: driverState.lat, lng: driverState.lng, altitude: 22 },
            range: 1180,
            tilt: 64,
            heading: driverState.headingDeg,
          },
          durationMillis: 1050,
        });
      }
    }

    if (now - lastHudNotifyTs >= 240) {
      lastHudNotifyTs = now;
      emitCarTelemetry(speedMps);
    }

    rafId = window.requestAnimationFrame(runDriveFrame);
  }

  const controller: GpsMapController = {
    async setMode(mode: MapViewMode) {
      if (destroyed) return;
      if (mode === "3d" && !supportsWebGL2()) {
        onLog?.("3D", "WebGL2 is required for 3D Earth; staying in 2D Live Route Map.");
        return;
      }
      if (mode === currentMode && hostEl.childElementCount > 0) return;
      currentMode = mode;
      onModeChanged?.(mode);
      if (mode === "3d") {
        clear2DEntities();
        map2D = null;
        await render3D();
      } else {
        clear3DEntities();
        map3D = null;
        await render2D();
      }
    },

    getMode() {
      return currentMode;
    },

    setDriverPosition(lat: number, lng: number, label?: string, followCamera = true) {
      if (destroyed) return;
      if (driving) {
        driving = false;
        stopAnimationLoop();
      }
      driverState = {
        ...driverState,
        lat,
        lng,
        label: label || driverState.label,
      };
      applyCarVisualsToMap();
      refresh3DCarStateIcon();
      emitCarTelemetry(0);

      if (followCamera) {
        if (currentMode === "2d" && map2D) {
          map2D.panTo({ lat, lng });
        } else if (currentMode === "3d" && map3D) {
          map3D.flyCameraTo({
            endCamera: {
              center: { lat, lng, altitude: 22 },
              range: 1350,
              tilt: 64,
              heading: map3D.heading ?? 22,
            },
            durationMillis: 900,
          });
        }
      }
    },

    startDriveAnimation() {
      if (destroyed || driving) return;
      driving = true;
      followCar = true;
      lastFrameTs = 0;
      lastHudNotifyTs = 0;
      lastCameraFollowTs = 0;
      syncDriverFromDistance(routeProgressDist);
      applyCarVisualsToMap();
      refresh3DCarStateIcon();
      const speedMps = Math.max(42, cumulativePath.totalDist / 26);
      emitCarTelemetry(speedMps);
      rafId = window.requestAnimationFrame(runDriveFrame);
    },

    pauseDriveAnimation() {
      if (destroyed) return;
      driving = false;
      stopAnimationLoop();
      syncDriverFromDistance(routeProgressDist);
      applyCarVisualsToMap();
      refresh3DCarStateIcon();
      emitCarTelemetry(0);
    },

    isDriving() {
      return driving;
    },

    setFollowCar(follow: boolean) {
      followCar = follow;
    },

    isFollowingCar() {
      return followCar;
    },

    jumpToStop(stopIndex: number) {
      if (destroyed) return;
      const stop = routeSummary.stops[stopIndex];
      if (!stop) return;
      routeProgressDist = findStopDistanceOnPath(stop, cumulativePath.points);
      syncDriverFromDistance(routeProgressDist);
      driverState.label = `${driving ? "CAR" : "PARKED"} · ${stop.label}`;
      applyCarVisualsToMap();
      emitCarTelemetry(driving ? Math.max(42, cumulativePath.totalDist / 26) : 0);
      if (currentMode === "2d" && map2D) {
        map2D.panTo({ lat: stop.lat, lng: stop.lng });
      } else if (currentMode === "3d" && map3D) {
        map3D.flyCameraTo({
          endCamera: {
            center: { lat: stop.lat, lng: stop.lng, altitude: 24 },
            range: 1350,
            tilt: 64,
            heading: driverState.headingDeg,
          },
          durationMillis: 950,
        });
      }
    },

    focusEarthGlobe() {
      if (destroyed || currentMode !== "3d" || !map3D) return;
      followCar = false;
      map3D.flyCameraTo({
        endCamera: {
          center: { lat: driverState.lat, lng: driverState.lng, altitude: 0 },
          range: 10500000,
          tilt: 14,
          heading: 0,
        },
        durationMillis: 1900,
      });
    },

    focusLiverpool3D() {
      if (destroyed || currentMode !== "3d" || !map3D) return;
      followCar = true;
      map3D.flyCameraTo({
        endCamera: {
          center: { lat: driverState.lat, lng: driverState.lng, altitude: 25 },
          range: 1550,
          tilt: 65,
          heading: driverState.headingDeg,
        },
        durationMillis: 1400,
      });
    },

    orbitLiverpool3D() {
      if (destroyed || currentMode !== "3d" || !map3D) return;
      followCar = false;
      map3D.flyCameraAround({
        camera: {
          center: { lat: driverState.lat, lng: driverState.lng, altitude: 25 },
          range: 1700,
          tilt: 66,
          heading: map3D.heading ?? 0,
        },
        durationMillis: 9000,
        rounds: 1,
      });
    },

    toggleTraffic2D() {
      trafficOn = !trafficOn;
      if (map2D) {
        if (trafficOn) {
          void importLibrary("maps").then((mapsLib) => {
            if (!map2D || destroyed || !trafficOn) return;
            trafficLayer = trafficLayer || new (mapsLib as google.maps.MapsLibrary).TrafficLayer();
            trafficLayer.setMap(map2D);
          });
        } else if (trafficLayer) {
          trafficLayer.setMap(null);
        }
      }
      return trafficOn;
    },

    setMap3DStyle(style: "HYBRID" | "SATELLITE") {
      map3DStyle = style;
      if (map3D) {
        map3D.mode = style;
      }
    },

    async recalculateRouteTo(destination) {
      if (destroyed) return null;
      const depot: DispatchStop = routeSummary.stops[0] || {
        id: "depot",
        label: "Current Hub",
        address: "Liverpool, UK",
        lat: driverState.lat,
        lng: driverState.lng,
        kind: "depot",
      };
      const newStops: DispatchStop[] = [
        depot,
        {
          id: `custom-${Date.now()}`,
          label: destination.label,
          address: destination.address,
          lat: destination.lat,
          lng: destination.lng,
          kind: "dropoff",
        },
      ];
      routeSummary = await computeDispatchRoute(newStops);
      cachedDispatchSummary = routeSummary;
      if (destroyed) return null;

      cumulativePath = buildCumulativePath(
        routeSummary.path.length >= 2
          ? routeSummary.path
          : routeSummary.stops.map((s) => ({ lat: s.lat, lng: s.lng }))
      );
      routeProgressDist = 0;
      syncDriverFromDistance(0);
      onStopsReady?.(routeSummary);

      if (currentMode === "2d" && map2D) {
        const [mapsLib, markerLib, coreLib] = await Promise.all([
          importLibrary("maps") as Promise<google.maps.MapsLibrary>,
          importLibrary("marker") as Promise<google.maps.MarkerLibrary>,
          importLibrary("core") as Promise<google.maps.CoreLibrary>,
        ]);
        await draw2DRouteAndMarkers(mapsLib, markerLib, coreLib);
      } else if (currentMode === "3d" && map3D) {
        const [maps3dLib, markerLib] = await Promise.all([
          importLibrary("maps3d") as Promise<google.maps.Maps3DLibrary>,
          importLibrary("marker") as Promise<google.maps.MarkerLibrary>,
        ]);
        await draw3DRouteAndMarkers(maps3dLib, markerLib);
        map3D.flyCameraTo({
          endCamera: {
            center: { lat: destination.lat, lng: destination.lng, altitude: 25 },
            range: 2000,
            tilt: 62,
            heading: 18,
          },
          durationMillis: 1400,
        });
      }
      return routeSummary;
    },

    destroy() {
      destroyed = true;
      driving = false;
      stopAnimationLoop();
      clear2DEntities();
      clear3DEntities();
      if (trafficLayer) trafficLayer.setMap(null);
      map2D = null;
      map3D = null;
      hostEl.innerHTML = "";
    },
  };

  if (currentMode === "3d") {
    await render3D();
  } else {
    await render2D();
  }

  return controller;
}

function createNoopController(): GpsMapController {
  return {
    setMode: async () => {},
    getMode: () => "2d",
    setDriverPosition: () => {},
    startDriveAnimation: () => {},
    pauseDriveAnimation: () => {},
    isDriving: () => false,
    setFollowCar: () => {},
    isFollowingCar: () => true,
    jumpToStop: () => {},
    focusEarthGlobe: () => {},
    focusLiverpool3D: () => {},
    orbitLiverpool3D: () => {},
    toggleTraffic2D: () => false,
    setMap3DStyle: () => {},
    recalculateRouteTo: async () => null,
    destroy: () => {},
  };
}

export const MapsGpsBridge = {
  mountGpsMap,
  supportsWebGL2,
  hasApiKey: () => Boolean(getApiKey()),
};

if (typeof window !== "undefined") {
  window.SID_MAPS_GPS = MapsGpsBridge;
}
