/**
 * Scene store — POI snapshots + scroll state + debug toggle.
 *
 * Design:
 *   POIs are captured directly in the browser from the live OrbitControls
 *   camera. Each snapshot stores world position, world quaternion, and fov.
 *   The scroll rig interpolates linearly between consecutive POIs.
 *
 *   Persistence: snapshots auto-save to localStorage. They survive reloads.
 *   "Export JSON" dumps the current snapshots so they can be baked into the
 *   code as defaults.
 */

import { create } from 'zustand';

export type POIName = 'hero' | 'gpu' | 'cooler' | 'ram' | 'psu' | 'case';

export interface POIDef {
  name: POIName;
  label: string;
  section: string;        // section id used by the page
  badge: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  align: 'left' | 'right';
}

const WPP = 'https://wa.me/5511991874193?text=Oi%20Kabrito%2C%20vim%20pelo%20site';

export const POIS: POIDef[] = [
  {
    name: 'hero',
    label: 'O PC',
    section: 'hero',
    badge: 'KABRITO PC GAMER · SÃO PAULO',
    title: 'O seu PC montado do jeito certo.',
    body: 'Sem peça errada. Sem gargalo. Sem cabo solto. Cada build sai daqui rodando frio, silencioso e do tamanho dos seus jogos.',
    ctaLabel: 'Entrar no grupo do WhatsApp',
    ctaHref: WPP,
    align: 'left',
  },
  {
    name: 'gpu',
    label: 'GPU',
    section: 'gpu',
    badge: 'SERVIÇO 01',
    title: 'Montagem de PC Gamer',
    body: 'Você escolhe o orçamento, a gente escolhe as peças. Montagem completa, cable management caprichado, testes de stress, BIOS atualizada e Windows pronto pra jogar.',
    ctaLabel: 'Pedir orçamento',
    ctaHref: WPP,
    align: 'right',
  },
  {
    name: 'cooler',
    label: 'Cooler',
    section: 'cooler',
    badge: 'SERVIÇO 02',
    title: 'Formatação de Computador',
    body: 'Windows limpo, drivers certos, o lixo que veio de fábrica fora. Seu PC volta a ligar em segundos — não em minutos. Backup dos seus arquivos antes, garantido.',
    ctaLabel: 'Agendar formatação',
    ctaHref: WPP,
    align: 'left',
  },
  {
    name: 'ram',
    label: 'RAM',
    section: 'ram',
    badge: 'SERVIÇO 03',
    title: 'Programas e Jogos instalados',
    body: 'Office, Adobe, drivers, antivírus, Steam, Epic, Riot, Battle.net, emuladores e mods. Tudo configurado, com login feito e otimização gráfica pelo seu hardware.',
    ctaLabel: 'Falar com o Kabrito',
    ctaHref: WPP,
    align: 'right',
  },
  {
    name: 'psu',
    label: 'Fonte',
    section: 'psu',
    badge: 'COMUNIDADE',
    title: 'Blog e grupo de informática',
    body: 'Reviews, tutoriais, builds da galera, dicas de overclock e os bugs que ninguém te conta. Tudo no blog. As conversas e o suporte rápido acontecem no grupo do WhatsApp.',
    ctaLabel: 'Ver o blog',
    ctaHref: '/blog',
    align: 'left',
  },
  {
    name: 'case',
    label: 'Gabinete',
    section: 'case',
    badge: 'CONTATO',
    title: 'Chama o Kabrito.',
    body: 'WhatsApp (11) 99187-4193 · tensy007@hotmail.com · Facebook: kabrito_flash. Atendimento na zona de São Paulo e suporte remoto pra qualquer lugar do Brasil.',
    ctaLabel: 'Abrir WhatsApp',
    ctaHref: WPP,
    align: 'right',
  },
];

export interface CamSnapshot {
  pos: [number, number, number];
  quat: [number, number, number, number];
  fov: number;
}

/**
 * Default POI snapshots, captured live in the browser by the operator on
 * 2026-05-11 and baked here for permanent use across sessions / devices.
 * Operators can still override via the debug panel; defaults are used when
 * localStorage is empty (e.g. first visit, incognito).
 */
export const DEFAULT_SNAPSHOTS: Record<POIName, CamSnapshot> = {
  hero: {
    pos: [-0.2777032244821809, 0.4791079079749066, -0.10683168380022649],
    quat: [0.020447831540943994, -0.7008633181420001, 0.02010769720079296, 0.7127188618112615],
    fov: 45,
  },
  gpu: {
    pos: [-0.17309229013149247, 0.47839338633456374, -0.28718347599035143],
    quat: [-0.009589641263577931, 0.9623730047958093, -0.03425778862564162, -0.26939310002151473],
    fov: 45,
  },
  cooler: {
    pos: [-0.2489059168860192, 0.34678505034228413, 0.1180233635403456],
    quat: [0.19062611792023432, -0.4094320543106484, 0.08790601412831171, 0.8878623816502738],
    fov: 45,
  },
  ram: {
    pos: [-0.31885217256240755, 0.403175562654159, -0.0928437233063526],
    quat: [0.0032239272927635436, -0.7036011840053233, 0.0031922614537266713, 0.7105806003726313],
    fov: 45,
  },
  psu: {
    pos: [0.03086555781681017, 0.4073474357340202, 0.2873714170184444],
    quat: [0.011422210752033838, 0.04734321134237792, -0.0005414066650146426, 0.9988132259437447],
    fov: 45,
  },
  case: {
    pos: [-0.3185085552983908, 0.3405748500888005, 0.05990199121260305],
    quat: [0.163405503265941, -0.6292201592407723, 0.13758686334289555, 0.7472954487636634],
    fov: 45,
  },
};

const STORAGE_KEY = 'kabrito-pois-v1';

/**
 * Snapshot source priority:
 *   1. localStorage (operator overrides for the current browser)
 *   2. DEFAULT_SNAPSHOTS (baked in code, works on first visit)
 * SSR returns defaults; localStorage only resolves on the client.
 */
function loadSnapshots(): Partial<Record<POIName, CamSnapshot>> {
  if (typeof window === 'undefined') return DEFAULT_SNAPSHOTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SNAPSHOTS;
    const parsed = JSON.parse(raw) as Partial<Record<POIName, CamSnapshot>>;
    // Merge: defaults provide any POI that was never recorded in localStorage.
    return { ...DEFAULT_SNAPSHOTS, ...parsed };
  } catch {
    return DEFAULT_SNAPSHOTS;
  }
}

function saveSnapshots(snapshots: Partial<Record<POIName, CamSnapshot>>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots));
  } catch {}
}

interface SceneState {
  /** scroll progress 0..1 across the entire page */
  scrollProgress: number;
  /** Captured POI snapshots; undefined = not yet recorded */
  snapshots: Partial<Record<POIName, CamSnapshot>>;
  /** Debug overlay visibility */
  debugOpen: boolean;
  /** Cinematic mode — when TRUE, the scroll rig drives the camera and
   *  OrbitControls is disabled. When FALSE (default), the operator has full
   *  free control via mouse. This is opt-in by an explicit user action;
   *  never inferred from snapshot count or scroll position. */
  cinematicMode: boolean;

  setScrollProgress: (p: number) => void;
  saveSnapshot: (name: POIName, snap: CamSnapshot) => void;
  clearSnapshot: (name: POIName) => void;
  clearAll: () => void;
  hydrate: () => void;
  toggleDebug: () => void;
  setCinematicMode: (on: boolean) => void;
}

export const useScene = create<SceneState>((set, get) => ({
  scrollProgress: 0,
  // Start with the baked defaults so the cinematic works on first visit.
  // hydrate() later replaces with whatever the operator saved in localStorage.
  snapshots: DEFAULT_SNAPSHOTS,
  debugOpen: false,
  // Default: cinematic ON. POIs are baked, so the scroll-driven tour works on
  // first visit. Toggle OFF via the debug panel ("D") to fly around freely.
  cinematicMode: true,

  setScrollProgress: (p) => set({ scrollProgress: p }),

  saveSnapshot: (name, snap) => {
    const next = { ...get().snapshots, [name]: snap };
    saveSnapshots(next);
    set({ snapshots: next });
  },
  clearSnapshot: (name) => {
    const next = { ...get().snapshots };
    delete next[name];
    saveSnapshots(next);
    set({ snapshots: next });
  },
  clearAll: () => {
    saveSnapshots({});
    set({ snapshots: {} });
  },
  hydrate: () => set({ snapshots: loadSnapshots() }),

  toggleDebug: () => set((s) => ({ debugOpen: !s.debugOpen })),
  setCinematicMode: (on) => set({ cinematicMode: on }),
}));

/** Helper: how many POIs have been captured. */
export function recordedCount(snapshots: Partial<Record<POIName, CamSnapshot>>): number {
  return POIS.filter((p) => snapshots[p.name]).length;
}
