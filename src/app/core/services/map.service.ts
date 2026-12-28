// src/app/core/services/map.service.ts
// Migrado de Mapbox GL JS → MapLibre GL JS (open-source fork, $0/mes)
// Tiles: CARTO Basemaps — gratis, sin clave, CDN global (voyager/positron/dark-matter)
import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import maplibregl from 'maplibre-gl';
import { GeoJSONFeatureCollection } from '../models/geo-provider.model';

export interface CustomMarker {
  marker: maplibregl.Marker;
  type: 'user' | 'provider';
  id?: number;
}

// Estilos CARTO Basemaps — 100% gratis, sin API key, CDN global confiable
// https://carto.com/basemaps/  |  Datos OSM, vector tiles, actualizados semanalmente
// Alternativa producción alta escala: MapTiler free (100k req/mes, clave gratis maptiler.com)
export const MAP_STYLES = {
  streets: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
  light:   'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  dark:    'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
} as const;

export type MapStyleKey = keyof typeof MAP_STYLES;

const DEFAULT_AVATAR = 'assets/images/default-avatar.png';

/** Solo se admiten URLs web y datos raster, nunca HTML o SVG como imagen. */
export function resolveProviderPopupAvatar(value: unknown): string {
  if (typeof value !== 'string' || !value) return DEFAULT_AVATAR;
  if (/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/]+={0,2}$/i.test(value)) return value;
  if (/^[a-z0-9+/]+={0,2}$/i.test(value)) return `data:image/jpeg;base64,${value}`;
  if (!/^https?:\/\//i.test(value) || /[\s"'<>\\]/.test(value)) return DEFAULT_AVATAR;
  try {
    const url = new URL(value);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Los datos que no son una URL o una imagen raster válida usan el avatar predeterminado.
  }
  return DEFAULT_AVATAR;
}

/** Construye el contenido del popup sin interpretar datos del proveedor como HTML. */
export function createProviderPreviewContent(properties: any, onViewProfile: () => void): HTMLElement {
  const root = document.createElement('div');
  root.className = 'provider-popup';
  const header = document.createElement('div');
  header.className = 'popup-header';
  const name = String(properties.business_name || properties.full_name || '');
  const avatar = document.createElement('img');
  avatar.className = 'popup-avatar';
  avatar.alt = name;
  avatar.addEventListener('error', () => {
    avatar.src = DEFAULT_AVATAR;
  }, { once: true });
  avatar.src = resolveProviderPopupAvatar(properties.avatar);
  header.appendChild(avatar);

  const info = document.createElement('div');
  info.className = 'popup-header-info';
  const heading = document.createElement('h3');
  heading.className = 'provider-name';
  heading.textContent = name;
  info.appendChild(heading);

  const rating = Number(properties.rating_avg) || 0;
  const reviewCount = Number(properties.total_reviews) || 0;
  if (rating > 0) {
    const ratingRow = document.createElement('div');
    ratingRow.className = 'popup-rating';
    const star = document.createElement('ion-icon');
    star.setAttribute('name', 'star');
    star.className = 'icon-star';
    ratingRow.appendChild(star);
    const value = document.createElement('span');
    value.textContent = rating.toFixed(1);
    ratingRow.appendChild(value);
    if (reviewCount > 0 && Number.isFinite(reviewCount)) {
      const count = document.createElement('span');
      count.className = 'text-muted';
      count.textContent = `(${reviewCount})`;
      ratingRow.appendChild(count);
    }
    info.appendChild(ratingRow);
  } else {
    const label = document.createElement('span');
    label.className = 'text-muted';
    label.textContent = 'Nuevo';
    info.appendChild(label);
  }
  header.appendChild(info);
  root.appendChild(header);

  const addRow = (iconName: string, iconClass: string, text: string) => {
    const row = document.createElement('p');
    row.className = 'popup-row';
    const icon = document.createElement('ion-icon');
    icon.setAttribute('name', iconName);
    icon.className = iconClass;
    row.append(icon, document.createTextNode(text));
    root.appendChild(row);
  };
  if (properties.service_name) addRow('pricetag-outline', 'icon-star', String(properties.service_name));
  const distanceNum = Number(properties.distance);
  const distance = distanceNum > 0 && Number.isFinite(distanceNum) ? `${distanceNum.toFixed(1)} km` : 'No disponible';
  const rateNum = Number(properties.hourly_rate);
  const rate = rateNum > 0 && Number.isFinite(rateNum) ? `$${rateNum.toLocaleString('es-CL')}` : 'A consultar';
  addRow('location-outline', 'icon-location', distance);
  addRow('cash-outline', 'icon-money', `${rate} / hora`);

  const action = document.createElement('div');
  action.className = 'popup-action';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-details';
  button.dataset['providerPopupAction'] = 'view-profile';
  button.textContent = 'Ver perfil';
  button.addEventListener('click', onViewProfile);
  action.appendChild(button);
  root.appendChild(action);
  return root;
}

@Injectable({
  providedIn: 'root'
})
export class MapService {
  private map: maplibregl.Map | null = null;
  private markers: CustomMarker[] = [];
  private currentStyle: string = MAP_STYLES.dark;

  // Cluster
  private readonly clusterSourceId = 'providers-cluster';
  private readonly clusterLayerIds = ['cluster-circles', 'cluster-count', 'unclustered-point'];
  private clusterClickHandlers: { layer: string; fn: (e: any) => void }[] = [];
  private hoverHandlers: Array<{ layer: string; event: string; fn: any }> = []; // ✅ Fix memory leak
  private readonly clusterPointClickSubject = new Subject<any>();
  clusterPointClick$ = this.clusterPointClickSubject.asObservable();
  private activePreviewPopup: maplibregl.Popup | null = null;

  // Observables
  private readonly mapLoadedSubject = new BehaviorSubject<boolean>(false);
  mapLoaded$ = this.mapLoadedSubject.asObservable();

  private readonly providerClickSubject = new Subject<number>();
  providerClick$ = this.providerClickSubject.asObservable();

  constructor() {}

  /**
   * Inicializa el mapa en el contenedor especificado.
   * MapLibre GL no requiere accessToken — sin costo de uso.
   */
  initializeMap(
    container: HTMLElement,
    center: [number, number],
    zoom: number = 14,
    style?: string
  ): maplibregl.Map {
    if (this.map) {
      this.destroy();
    }

    this.currentStyle = style || MAP_STYLES.dark;

    this.map = new maplibregl.Map({
      container,
      style: this.currentStyle,
      center,
      zoom,
      attributionControl: false
    });

    this.map.addControl(
      new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }),
      'bottom-right'
    );

    this.map.on('load', () => {
      console.log('✓ Mapa MapLibre cargado');
      this.mapLoadedSubject.next(true);
      // Primer resize: corrige dimensiones tras animación de entrada
      setTimeout(() => this.map?.resize(), 100);
      // Segundo resize a 600ms: en Android el WebView puede pintar el contenedor
      // con dimensiones 0 en el primer frame. El segundo resize fuerza el recálculo.
      setTimeout(() => this.map?.resize(), 600);
    });

    this.map.on('error', (e) => {
      console.error('Error en el mapa');
    });

    this.map.on('style.load', () => {
      console.log('✓ Estilo MapLibre cargado');
      // Al cambiar de estilo, las imágenes se borran: re-cargar el pin de proveedor
      this.map!.loadImage(MapService.PROVIDER_PIN_URL)
        .then(({ data: image }) => {
          if (this.map && !this.map.hasImage('custom-marker')) {
            this.map.addImage('custom-marker', image);
          }
        })
        .catch(() => { /* no-op: el layer ya usa fallback de círculos */ });
    });

    return this.map;
  }

  /**
   * Agrega un marcador personalizado con elemento HTML.
   */
  addCustomMarker(
    lngLat: [number, number],
    element: HTMLElement,
    popupContent?: HTMLElement,
    type: 'user' | 'provider' = 'provider',
    id?: number
  ): maplibregl.Marker {
    if (!this.map) {
      throw new Error('Mapa no inicializado');
    }

    const marker = new maplibregl.Marker({ element, anchor: 'center' })
      .setLngLat(lngLat);

    if (popupContent) {
      const popup = new maplibregl.Popup({
        offset: [0, -20],
        closeButton: true,
        closeOnClick: false,
        maxWidth: '280px'
      }).setDOMContent(popupContent);

      marker.setPopup(popup);
    }

    marker.addTo(this.map);
    this.markers.push({ marker, type, id });

    if (type === 'provider' && id !== undefined) {
      element.addEventListener('click', () => {
        this.providerClickSubject.next(id);
      });
    }

    return marker;
  }

  addMarker(lngLat: [number, number], element: HTMLElement): maplibregl.Marker {
    return this.addCustomMarker(lngLat, element, undefined, 'provider');
  }

  updateProvidersData(collection: GeoJSONFeatureCollection): void {
    if (!this.map) return;

    const sourceId = 'providers-source';
    const source = this.map.getSource(sourceId) as maplibregl.GeoJSONSource;

    if (source) {
      source.setData(collection as any);
    } else {
      this.map.addSource(sourceId, { type: 'geojson', data: collection as any });
    }
  }

  flyTo(center: [number, number], zoom?: number): void {
    if (!this.map) return;
    this.map.flyTo({ center, zoom: zoom || this.map.getZoom(), essential: true, duration: 1000 });
  }

  setCenter(center: [number, number]): void {
    if (!this.map) return;
    this.map.setCenter(center);
  }

  zoomIn(): void { this.map?.zoomIn({ duration: 300 }); }
  zoomOut(): void { this.map?.zoomOut({ duration: 300 }); }
  setZoom(zoom: number): void { this.map?.setZoom(zoom); }
  getZoom(): number { return this.map?.getZoom() || 14; }

  setStyle(styleUrl: string): void {
    if (!this.map) return;
    this.currentStyle = styleUrl;
    this.map.setStyle(styleUrl);
  }

  fitBounds(coordinates: [number, number][], options?: maplibregl.FitBoundsOptions): void {
    if (!this.map || coordinates.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();
    coordinates.forEach(coord => bounds.extend(coord));
    this.map.fitBounds(bounds, { padding: 50, maxZoom: 15, ...options });
  }

  clearMarkers(): void {
    this.markers.forEach(({ marker }) => marker.remove());
    this.markers = [];
  }

  clearProviderMarkers(): void {
    this.markers = this.markers.filter(({ marker, type }) => {
      if (type === 'provider') { marker.remove(); return false; }
      return true;
    });
  }

  clearUserMarker(): void {
    this.markers = this.markers.filter(({ marker, type }) => {
      if (type === 'user') { marker.remove(); return false; }
      return true;
    });
  }

  resize(): void { this.map?.resize(); }
  getMap(): maplibregl.Map | null { return this.map; }
  isInitialized(): boolean { return this.map !== null; }

  destroy(): void {
    this.clearMarkers();
    this.activePreviewPopup?.remove();
    this.activePreviewPopup = null;
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.mapLoadedSubject.next(false);
  }

  addSearchRadiusCircle(center: [number, number], radiusKm: number): void {
    if (!this.map) return;

    const sourceId = 'search-radius-source';
    const layerId = 'search-radius-layer';
    const circle = this.createCircleGeoJSON(center, radiusKm);

    if (this.map.getSource(sourceId)) {
      (this.map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(circle);
    } else {
      this.map.addSource(sourceId, { type: 'geojson', data: circle });
      this.map.addLayer({
        id: layerId, type: 'fill', source: sourceId,
        paint: { 'fill-color': '#4285f4', 'fill-opacity': 0.1 }
      });
      this.map.addLayer({
        id: `${layerId}-outline`, type: 'line', source: sourceId,
        paint: { 'line-color': '#4285f4', 'line-width': 2, 'line-opacity': 0.5 }
      });
    }
  }

  removeSearchRadiusCircle(): void {
    if (!this.map) return;
    const sourceId = 'search-radius-source';
    const layerId = 'search-radius-layer';
    if (this.map.getLayer(layerId)) this.map.removeLayer(layerId);
    if (this.map.getLayer(`${layerId}-outline`)) this.map.removeLayer(`${layerId}-outline`);
    if (this.map.getSource(sourceId)) this.map.removeSource(sourceId);
  }

  // ── Cluster layer ──────────────────────────────────────────────────────

  // URL del pin de proveedor (SVG Cloudinary — mismo que web)
  private static readonly PROVIDER_PIN_URL =
    'https://res.cloudinary.com/dghwotofx/image/upload/v1774631660/proveedor_y6k7il.ico';

  addProviderCluster(collection: GeoJSONFeatureCollection): void {
    if (!this.map) return;
    this.clearProviderCluster();

    if (this.map.hasImage('custom-marker')) {
      this.addProviderClusterWithIcon(collection);
    } else {
      // MapLibre v4+: loadImage() retorna Promise
      this.map.loadImage(MapService.PROVIDER_PIN_URL)
        .then(({ data: image }) => {
          if (this.map) {
            this.map.addImage('custom-marker', image);
            this.addProviderClusterWithIcon(collection);
          }
        })
        .catch(() => {
          // fallback: intentar con asset local antes de círculos
          this.map!.loadImage('/assets/icon/ubicacion.ico')
            .then(({ data: img2 }) => {
              if (this.map) { this.map.addImage('custom-marker', img2); this.addProviderClusterWithIcon(collection); }
            })
            .catch(() => this.addProviderClusterFallback(collection));
        });
    }
  }

  private addProviderClusterWithIcon(collection: GeoJSONFeatureCollection): void {
    if (!this.map) return;

    this.map.addSource(this.clusterSourceId, {
      type: 'geojson',
      data: collection as any
    });

    this.map.addLayer({
      id: 'unclustered-point',
      type: 'symbol',
      source: this.clusterSourceId,
      layout: {
        'icon-image': 'custom-marker',
        // Escala el ícono según el zoom del mapa: más chico al alejar, más grande al acercar.
        // Cubre todo el rango de zoom (2-22) para que siga achicándose/agrandándose
        // en los extremos en vez de quedar fijo (clamp) fuera de 10-18.
        'icon-size': [
          'interpolate', ['linear'], ['zoom'],
          2, 0.05,
          6, 0.08,
          10, 0.12,
          14, 0.2,
          18, 0.32,
          22, 0.5
        ],
        'icon-allow-overlap': true
      },
      paint: {
        'icon-opacity': [
          'case',
          ['coalesce', ['get', 'isLocked'], false], 0.35,
          1
        ]
      }
    });

    this.setupClusterEventHandlers();
  }

  private addProviderClusterFallback(collection: GeoJSONFeatureCollection): void {
    if (!this.map) return;

    this.map.addSource(this.clusterSourceId, {
      type: 'geojson',
      data: collection as any
    });

    this.map.addLayer({
      id: 'unclustered-point',
      type: 'circle',
      source: this.clusterSourceId,
      paint: {
        'circle-color': [
          'case',
          ['>=', ['coalesce', ['get', 'rating_avg'], 0], 4], '#4CAF50',
          ['>=', ['coalesce', ['get', 'rating_avg'], 0], 3], '#2196F3',
          '#FF9800'
        ],
        'circle-radius': [
          'interpolate', ['linear'], ['zoom'],
          2, 3,
          6, 4,
          10, 8,
          14, 16,
          18, 26,
          22, 40
        ],
        'circle-stroke-width': 3,
        'circle-stroke-color': '#fff'
      }
    });

    this.setupClusterEventHandlers();
  }

  private setupClusterEventHandlers(): void {
    if (!this.map) return;

    const pointClickFn = (e: any) => {
      if (!e.features?.length) return;
      const feature = e.features[0];
      const coordinates = (feature.geometry.coordinates as [number, number]).slice() as [number, number];
      this.showProviderPreviewPopup(coordinates, feature.properties);
    };

    const cursorOn  = () => { if (this.map) this.map.getCanvas().style.cursor = 'pointer'; };
    const cursorOff = () => { if (this.map) this.map.getCanvas().style.cursor = ''; };

    this.map.on('click', 'unclustered-point', pointClickFn);
    this.map.on('mouseenter', 'unclustered-point', cursorOn);
    this.map.on('mouseleave', 'unclustered-point', cursorOff);

    this.clusterClickHandlers = [
      { layer: 'unclustered-point', fn: pointClickFn }
    ];

    // ✅ Fix memory leak: Guardar referencias de hover handlers para limpieza
    this.hoverHandlers = [
      { layer: 'unclustered-point', event: 'mouseenter', fn: cursorOn },
      { layer: 'unclustered-point', event: 'mouseleave', fn: cursorOff }
    ];
  }

  /**
   * Popup informativo (no modal) con la información básica del proveedor y un
   * botón "Ver perfil". Equivalente al popup del marcador de proveedor en el
   * proyecto web (service-map.component.ts → createProviderPopup), implementado
   * con el Popup nativo de MapLibre en vez de un modal de Ionic.
   */
  private showProviderPreviewPopup(coordinates: [number, number], properties: any): void {
    if (!this.map) return;

    this.activePreviewPopup?.remove();

    const popup = new maplibregl.Popup({
      offset: [0, -14],
      closeButton: true,
      closeOnClick: false,
      maxWidth: '260px'
    })
      .setLngLat(coordinates)
      .setDOMContent(createProviderPreviewContent(properties, () => {
        popup.remove();
        this.clusterPointClickSubject.next(properties);
      }))
      .addTo(this.map);

    this.activePreviewPopup = popup;
  }

  clearProviderCluster(): void {
    if (!this.map) return;
    
    // Limpiar click listeners
    for (const { layer, fn } of this.clusterClickHandlers) {
      this.map.off('click', layer, fn);
    }
    this.clusterClickHandlers = [];

    // ✅ Fix memory leak: Limpiar hover listeners
    for (const { layer, event, fn } of this.hoverHandlers) {
      this.map.off(event as any, layer, fn);
    }
    this.hoverHandlers = [];
    
    for (const layerId of this.clusterLayerIds) {
      if (this.map.getLayer(layerId)) this.map.removeLayer(layerId);
    }
    if (this.map.getSource(this.clusterSourceId)) {
      this.map.removeSource(this.clusterSourceId);
    }
  }

  private createCircleGeoJSON(center: [number, number], radiusKm: number): any {
    const points = 64;
    const coords: [number, number][] = [];

    for (let i = 0; i < points; i++) {
      const angle = (i / points) * 2 * Math.PI;
      const dx = radiusKm * Math.cos(angle);
      const dy = radiusKm * Math.sin(angle);
      const lat = center[1] + (dy / 111);
      const lng = center[0] + (dx / (111 * Math.cos(center[1] * Math.PI / 180)));
      coords.push([lng, lat]);
    }
    coords.push(coords[0]);

    return {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [coords] },
      properties: {}
    };
  }
}
