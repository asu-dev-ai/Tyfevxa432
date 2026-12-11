import React, {useEffect, useMemo, useRef} from 'react';
import {
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Deck} from '@deck.gl/core';
import {ArcLayer, GeoJsonLayer, ScatterplotLayer, TextLayer} from '@deck.gl/layers';
import worldCountries from '../../public/data/world-countries.geo.json';

// DeckMap — the 2.5D map hero, ported from givemotion's deck-map block to a React
// component (the full contract and data rules live in doctrine/2.5d-deckgl.md).
// Frame-exact by construction: the Deck is created once; after EVERY render an
// effect applies viewState + layers computed purely from the current frame and
// forces a synchronous redraw, so Remotion's screenshot never races the GPU queue.
// Declutter + labelPlate are the givemotion V3/V4 fixes, ported verbatim.

type LngLat = [number, number];

export type DeckMapProps = {
  data?: any; // GeoJSON FeatureCollection; default: bundled world countries
  values?: Record<string, number>;
  base?: number;
  scale?: number;
  tiers?: [number, number];
  colors?: [string, string, string];
  hub?: LngLat | null;
  arcs?: LngLat[];
  labels?: Array<{n: string; p: LngLat}>;
  labelSize?: number;
  labelPlate?: boolean;
  declutter?: boolean;
  lon?: number;
  lat?: number;
  zoom?: number;
  zoomEnd?: number;
  pitch?: number;
  bearing?: number;
  drift?: number;
  rise?: number;
  arcDelay?: number;
  arcDraw?: number;
  /** the scene's length in frames — camera drift is a function of it */
  durationInFrames: number;
  style?: React.CSSProperties;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const hex = (h: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec((h || '').trim());
  return m
    ? ([0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as [number, number, number])
    : [255, 255, 255];
};

export const DeckMap: React.FC<DeckMapProps> = ({
  data,
  values = {},
  base = 14,
  scale = 2600,
  tiers = [38, 55],
  colors = ['#F5C518', '#D86014', '#E50914'],
  hub = null,
  arcs = [],
  labels = [],
  labelSize = 21,
  labelPlate = false,
  declutter = true,
  lon = 12,
  lat = 27,
  zoom = 1.5,
  zoomEnd,
  pitch = 42,
  bearing = -8,
  drift = 6,
  rise = 1.4,
  arcDelay = 0.5,
  arcDraw = 1.6,
  durationInFrames,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const containerRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<Deck | null>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const handleRef = useRef<{handle: number; released: boolean} | null>(null);

  const zoomEndVal = zoomEnd ?? zoom;
  const [cLow, cMid, cHigh] = colors.map(hex);
  const [tMid, tHigh] = tiers;

  // ---- data prep (once): drop Antarctica, EVERY region gets a value (data rule 1) ----
  const world = useMemo(() => {
    const src = data ?? (worldCountries as any);
    const features = (src.features as any[])
      .filter((f) => f.id !== 'ATA')
      .map((f) => ({
        ...f,
        properties: {
          ...f.properties,
          v: values[f.id] ?? values[f.properties?.name] ?? base,
        },
      }));
    return {...src, features};
  }, [data, values, base]);

  const arcData = useMemo(
    () => (hub ? arcs.map((to, i) => ({from: hub, to, i})) : []),
    [hub, arcs],
  );

  // ---- declutter (once, from the END zoom — the givemotion algorithm verbatim) ----
  const keptLabels = useMemo(() => {
    if (!declutter || labels.length < 2) return labels;
    const pxDeg = (512 * Math.pow(2, zoomEndVal)) / 360;
    const cosP = Math.cos((pitch * Math.PI) / 180);
    const kept: Array<{n: string; p: LngLat; _x: number; _y: number; _w: number; _h: number}> = [];
    for (const l of labels) {
      const w = l.n.length * labelSize * 0.62 + 18;
      const h = labelSize + 16;
      const x = l.p[0] * pxDeg;
      const y = (-l.p[1] * pxDeg * cosP) / Math.max(0.35, Math.cos((l.p[1] * Math.PI) / 180));
      if (
        !kept.some(
          (k) => Math.abs(k._x - x) < (k._w + w) / 2 && Math.abs(k._y - y) < (k._h + h) / 2,
        )
      ) {
        kept.push({...l, _x: x, _y: y, _w: w, _h: h});
      }
    }
    return kept.map(({n, p}) => ({n, p}));
  }, [declutter, labels, zoomEndVal, pitch, labelSize]);

  const charSet = useMemo(
    () => [...new Set(labels.map((l) => l.n).join(''))].join(''),
    [labels],
  );

  // ---- pure frame functions ----
  const viewFor = (f: number) => {
    const t = f / fps;
    const p = clamp01(f / Math.max(1, durationInFrames));
    return {
      longitude: lon,
      latitude: lat,
      zoom: zoom + (zoomEndVal - zoom) * easeOut(clamp01(t / 3)),
      pitch,
      bearing: bearing + drift * easeInOut(p),
    };
  };
  const layersFor = (f: number) => {
    const t = f / fps;
    const grow = easeOut(clamp01(t / Math.max(0.01, rise)));
    const layers: any[] = [
      new GeoJsonLayer({
        id: 'deck-base',
        data: world,
        filled: true,
        stroked: true,
        getFillColor: [34, 50, 80, 255],
        getLineColor: [96, 128, 182, 110],
        lineWidthMinPixels: 0.5,
      }),
      new GeoJsonLayer({
        id: 'deck-extruded',
        data: world,
        filled: true,
        extruded: true,
        wireframe: false,
        getElevation: (feat: any) => feat.properties.v * scale * grow,
        updateTriggers: {getElevation: grow},
        getFillColor: (feat: any) => [
          ...(feat.properties.v >= tHigh ? cHigh : feat.properties.v >= tMid ? cMid : cLow),
          232,
        ],
        getLineColor: [255, 230, 180, 110],
        lineWidthMinPixels: 0.6,
        material: {ambient: 0.6, diffuse: 0.7, shininess: 18, specularColor: [110, 100, 80]},
      }),
    ];
    if (arcData.length) {
      layers.push(
        new ArcLayer({
          id: 'deck-arcs',
          data: arcData,
          getSourcePosition: (a: any) => a.from,
          getTargetPosition: (a: any) => {
            const p = easeOut(clamp01((t - arcDelay - a.i * 0.06) / arcDraw));
            return [
              a.from[0] + (a.to[0] - a.from[0]) * p,
              a.from[1] + (a.to[1] - a.from[1]) * p,
            ];
          },
          getSourceColor: [...cHigh, 235],
          getTargetColor: [...cLow, 235],
          getWidth: 3.2,
          widthMinPixels: 2,
          getHeight: 0.5,
          updateTriggers: {getTargetPosition: t},
        }),
        new ScatterplotLayer({
          id: 'deck-dots',
          data: [{p: hub}, ...arcs.map((p) => ({p}))],
          getPosition: (x: any) => x.p,
          getRadius: 24000,
          radiusMinPixels: 4,
          radiusMaxPixels: 8,
          getFillColor: [255, 240, 200, 255],
          stroked: true,
          getLineColor: [...cHigh, 255],
          lineWidthMinPixels: 2,
        }),
      );
    }
    if (keptLabels.length) {
      layers.push(
        new TextLayer({
          id: 'deck-labels',
          data: keptLabels,
          characterSet: charSet || undefined,
          getPosition: (x: any) => x.p,
          getText: (x: any) => x.n,
          getSize: labelSize,
          sizeUnits: 'pixels',
          getColor: [245, 239, 224, 255],
          getPixelOffset: [0, -20],
          fontFamily: 'Inter',
          fontWeight: '700',
          outlineWidth: 4,
          outlineColor: [5, 8, 15, 220],
          fontSettings: {sdf: true},
          ...(labelPlate
            ? {
                background: true,
                getBackgroundColor: [5, 8, 15, 205] as [number, number, number, number],
                backgroundPadding: [12, 5] as [number, number],
              }
            : {}),
        }),
      );
    }
    return layers;
  };
  // keep the latest builders reachable from the mount effect
  const buildersRef = useRef({viewFor, layersFor});
  buildersRef.current = {viewFor, layersFor};

  // ---- mount once; apply after every render ----
  useEffect(() => {
    if (!containerRef.current || deckRef.current) return;
    const handle = delayRender('DeckMap: creating deck.gl canvas');
    handleRef.current = {handle, released: false};
    let renders = 0;
    const release = () => {
      if (handleRef.current && !handleRef.current.released) {
        handleRef.current.released = true;
        continueRender(handle);
      }
    };
    const safety = setTimeout(release, 25000);
    try {
      const deck = new Deck({
        parent: containerRef.current,
        width,
        height,
        controller: false,
        initialViewState: buildersRef.current.viewFor(frameRef.current),
        parameters: {clearColor: [0.043, 0.059, 0.098, 1]},
        onAfterRender: () => {
          renders += 1;
          if (renders >= 3) {
            clearTimeout(safety);
            release();
          }
        },
        onError: (e: Error) => {
          console.error('DeckMap deck error', e);
          clearTimeout(safety);
          release();
        },
      });
      deckRef.current = deck;
      deck.setProps({
        viewState: buildersRef.current.viewFor(frameRef.current),
        layers: buildersRef.current.layersFor(frameRef.current),
      });
      deck.redraw(true);
    } catch (e) {
      console.error('DeckMap failed to initialise', e);
      clearTimeout(safety);
      release();
    }
    return () => {
      clearTimeout(safety);
      deckRef.current?.finalize();
      deckRef.current = null;
    };
  }, []);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    deck.setProps({
      viewState: buildersRef.current.viewFor(frameRef.current),
      layers: buildersRef.current.layersFor(frameRef.current),
    });
    deck.redraw(true);
  });

  return <div ref={containerRef} style={{position: 'absolute', inset: 0, ...style}} />;
};
