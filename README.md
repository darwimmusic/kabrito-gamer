# Kabrito PC Gamer

Site institucional do Kabrito (SP) — PC gamer 3D scroll-driven com camera cinematica
viajando entre 6 POIs (Hero, GPU, Cooler, RAM, Fonte, Gabinete) conforme o scroll.

## Stack

- **Next.js 14** App Router
- **React 18** + **TypeScript 5**
- **React Three Fiber 8** + **drei** + **Three.js 0.169**
- **@react-three/postprocessing** (Bloom)
- **Framer Motion 11** (animações de texto)
- **Zustand 5** (state + persistencia localStorage)
- **gltf-transform** (compressao Draco do modelo)

## Como rodar local

```bash
npm install
npm run dev
# http://localhost:3000
```

## Como ajustar as cameras

1. Abre `localhost:3000`
2. Aperta `D` no teclado → painel KABRITO STUDIO abre
3. Clica `■ STOP CINEMATIC` → libera o mouse
4. Posiciona a camera com o mouse (esq orbit, dir pan, scroll zoom)
5. Clica `SALVAR` no POI correspondente
6. Repete pros 6 POIs
7. Clica `▶ PLAY CINEMATIC` → câmera volta pro scroll
8. Quando estiver bom, clica `📋 EXPORTAR JSON` e cola em
   `src/store/useScene.ts` como `DEFAULT_SNAPSHOTS`

## Estrutura

```
src/
├── app/
│   ├── page.tsx              ← Home (PC 3D + 6 sections)
│   ├── servicos/page.tsx
│   ├── blog/page.tsx
│   └── contato/page.tsx
├── components/
│   ├── PCStage.tsx           ← Canvas + scene
│   ├── ScrollRig.tsx         ← Spline CatmullRom + easing cosseno
│   ├── ScrollController.tsx  ← window.scrollY → store
│   ├── SectionText.tsx       ← Texto animado por POI
│   ├── DebugPanel.tsx        ← Painel KABRITO STUDIO (tecla D)
│   └── Nav.tsx
└── store/
    └── useScene.ts           ← Zustand: POIs + snapshots
```

## Contato cliente

- WhatsApp: (11) 99187-4193
- Email: tensy007@hotmail.com
- Facebook: kabrito_flash

## Framework

Este site segue o **KABRITO 3D-Scroll Cinematic Framework** — replicavel pra outros
projetos com mesmo padrao. Documentacao completa em
`prism/docs/frameworks/kabrito-3d-scroll-cinematic.md` (PRISM repo).
