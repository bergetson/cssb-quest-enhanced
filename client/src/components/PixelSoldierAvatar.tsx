import { createContext, useContext, useId, type ReactNode } from 'react';
import type { AvatarConfig } from '../lib/gameData';

// ─── Pixel sprite system ──────────────────────────────────────────────────────
// The soldier is drawn on a 48×56 pixel grid. Every shape is an integer rect,
// rendered with crispEdges, so it scales cleanly from a 42px top-bar icon to a
// 176px portrait. A dark outline is produced by drawing the whole figure four
// times in a single "ink" colour, offset one pixel in each direction, before
// drawing the coloured figure on top.

type AvatarSize = 'sm' | 'md' | 'lg';
type Accessory = 'glasses' | 'aviator' | 'headset' | 'none';
type Headgear = 'none' | 'helmet' | 'beret' | 'patrol';

export interface FigureSpec extends AvatarConfig {
  rank?: string;
  cosmeticId?: string | null;
  accessory?: Accessory;
  headgear?: Headgear;
  stress?: 'low' | 'medium' | 'high';
}

const OUTLINE = '#070a10';

// When set, every pixel is painted in this colour (used for the outline pass).
const InkContext = createContext<string | null>(null);

function Px({ x, y, w = 1, h = 1, c, o, className }: { x: number; y: number; w?: number; h?: number; c: string; o?: number; className?: string }) {
  const ink = useContext(InkContext);
  if (ink) {
    // Translucent detail (glints, shading) never extends the silhouette.
    if (o !== undefined && o < 1) return null;
    if (className) return null;
    return <rect x={x} y={y} width={w} height={h} fill={ink} />;
  }
  return <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} className={className} />;
}

/** Draws a bitmap of '#' pixels with its top-left corner at (x, y). */
function Bitmap({ x, y, rows, c }: { x: number; y: number; rows: string[]; c: string }) {
  const cells: ReactNode[] = [];
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      if (row[rx] === '#') cells.push(<Px key={`${rx}-${ry}`} x={x + rx} y={y + ry} c={c} />);
    }
  });
  return <>{cells}</>;
}

// ─── Palettes ─────────────────────────────────────────────────────────────────

const skinColors: Record<AvatarConfig['body'], { base: string; shadow: string; light: string; lip: string }> = {
  light: { base: '#f2c9a5', shadow: '#cf9a76', light: '#ffe0c4', lip: '#b8705a' },
  tan: { base: '#d39a64', shadow: '#a46e42', light: '#e8b783', lip: '#8f5134' },
  brown: { base: '#94603a', shadow: '#6a4026', light: '#b07a4f', lip: '#5a3020' },
  dark: { base: '#62402c', shadow: '#43281b', light: '#7f5640', lip: '#3a2117' },
};

const hairColors: Record<AvatarConfig['hair'], { base: string; light: string }> = {
  black: { base: '#15181f', light: '#2e3440' },
  brown: { base: '#4f2f1a', light: '#74482a' },
  blond: { base: '#c9a24c', light: '#ead07a' },
  red: { base: '#93391f', light: '#c0582f' },
  gray: { base: '#8a929c', light: '#b8c0c9' },
};

interface UniformColors {
  main: string;
  dark: string;
  light: string;
  spotA: string;
  spotB: string;
  accent: string;
  boot: string;
  bootDark: string;
  rank: string;
}

const uniformPalette: Record<AvatarConfig['uniform'], UniformColors> = {
  ocp: { main: '#6d7652', dark: '#454d33', light: '#939a72', spotA: '#a59c70', spotB: '#3d4630', accent: '#c9c2a0', boot: '#8d7350', bootDark: '#5f4b33', rank: '#1d2016' },
  field: { main: '#55623f', dark: '#323b26', light: '#7a8660', spotA: '#8b8a5c', spotB: '#2b3322', accent: '#b4ad8a', boot: '#7a6344', bootDark: '#4f3f2b', rank: '#1a1d12' },
  pt: { main: '#232a36', dark: '#121720', light: '#3b4556', spotA: '#232a36', spotB: '#232a36', accent: '#f2d66b', boot: '#9aa3b0', bootDark: '#5b6370', rank: '#f2d66b' },
  dress: { main: '#1e2d52', dark: '#101a34', light: '#34497f', spotA: '#1e2d52', spotB: '#1e2d52', accent: '#e6c25a', boot: '#0d0f14', bootDark: '#000000', rank: '#e6c25a' },
};

const patchColors: Record<AvatarConfig['patch'], { bg: string; fg: string }> = {
  cssb: { bg: '#121212', fg: '#e6c25a' },
  s1: { bg: '#4c1d95', fg: '#ddd6fe' },
  s2: { bg: '#0e4f63', fg: '#a5f3fc' },
  s3: { bg: '#14532d', fg: '#bbf7d0' },
  s4: { bg: '#7c2d12', fg: '#fed7aa' },
  s6: { bg: '#1e3a8a', fg: '#bfdbfe' },
  spo: { bg: '#7f1d1d', fg: '#fecaca' },
};

const patchLabels: Record<AvatarConfig['patch'], string> = {
  cssb: '495',
  s1: 'S1',
  s2: 'S2',
  s3: 'S3',
  s4: 'S4',
  s6: 'S6',
  spo: 'SPO',
};

// ─── Rank insignia (4×5 bitmaps for the centre-chest tab) ─────────────────────

const CHEVRON = ['#..#', '.##.'];
const RANK_BITMAPS: Record<string, string[]> = {
  PV2: [...CHEVRON],
  PFC: [...CHEVRON, '....', '.##.'],
  SPC: ['.##.', '####', '####', '.##.'],
  CPL: [...CHEVRON, ...CHEVRON],
  SGT: [...CHEVRON, ...CHEVRON, '####'],
  SSG: [...CHEVRON, ...CHEVRON, '#..#'],
  SFC: [...CHEVRON, ...CHEVRON, '####'],
  MSG: [...CHEVRON, '####', '.##.', '####'],
  '1SG': [...CHEVRON, '#.##', '.##.', '####'],
  SGM: [...CHEVRON, '.#..', '###.', '####'],
  CSM: [...CHEVRON, '.#..', '###.', '####'],
  '2LT': ['.#..', '.#..', '.#..', '.#..'],
  '1LT': ['.#..', '.#..', '.#..', '.#..'],
  CPT: ['#.#.', '#.#.', '#.#.', '#.#.'],
  MAJ: ['.#..', '###.', '.#..', '#.#.'],
  LTC: ['.#..', '###.', '.#..', '#.#.'],
  COL: ['#..#', '####', '.##.', '#..#'],
  BG: ['....', '.#..', '###.', '.#..'],
  MG: ['.#..', '###.', '.#.#', '..##'],
  LTG: ['#.#.', '####', '#.#.', '.#..'],
  GEN: ['#.#.', '####', '#.##', '.###'],
};

// ─── Backdrops (48×56) ───────────────────────────────────────────────────────

function Backdrop({ type, uid }: { type: AvatarConfig['backdrop']; uid: string }) {
  const sky = `${uid}-sky`;
  if (type === 'motorpool') {
    return (
      <>
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b2230" />
            <stop offset="1" stopColor="#0f141c" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="48" height="44" fill={`url(#${sky})`} />
        <rect x="2" y="5" width="22" height="30" fill="#1e2632" />
        {[8, 11, 14, 17, 20, 23, 26, 29, 32].map(y => (
          <rect key={y} x="2" y={y} width="22" height="1" fill="#2b3544" />
        ))}
        <rect x="2" y="4" width="22" height="1" fill="#d6a630" opacity="0.75" />
        <rect x="38" y="3" width="6" height="2" fill="#fbd04b" className="pa-flicker" />
        <rect x="33" y="5" width="15" height="12" fill="#fbd04b" opacity="0.06" />
        <rect x="31" y="31" width="8" height="8" fill="#4a5733" />
        <rect x="32" y="32" width="4" height="3" fill="#9cc3d5" opacity="0.6" />
        <rect x="39" y="27" width="9" height="12" fill="#56643b" />
        <rect x="39" y="27" width="9" height="1" fill="#6e7d4b" />
        <rect x="32" y="39" width="4" height="4" fill="#0a0c10" />
        <rect x="42" y="39" width="4" height="4" fill="#0a0c10" />
        <rect x="0" y="44" width="48" height="12" fill="#1d2129" />
        <rect x="0" y="47" width="48" height="1" fill="#d6a630" opacity="0.55" />
        <rect x="0" y="44" width="48" height="1" fill="#2c323d" />
      </>
    );
  }
  if (type === 'field') {
    return (
      <>
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f1f33" />
            <stop offset="0.7" stopColor="#2b3a40" />
            <stop offset="1" stopColor="#7a5433" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="48" height="44" fill={`url(#${sky})`} />
        {[[5, 4], [13, 9], [22, 3], [44, 12], [30, 7], [8, 15]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#e2e8f0" opacity="0.7" className="pa-twinkle" />
        ))}
        <rect x="37" y="5" width="4" height="4" fill="#f1e7b5" />
        <rect x="38" y="4" width="2" height="6" fill="#f1e7b5" />
        <rect x="36" y="6" width="6" height="2" fill="#f1e7b5" />
        <rect x="39" y="6" width="2" height="2" fill="#d8cc96" />
        {[[0, 34], [3, 31], [6, 33], [10, 29], [14, 32], [33, 30], [37, 33], [41, 28], [45, 32]].map(([x, h]) => (
          <rect key={x} x={x} y={h} width="4" height={44 - h} fill="#0d1a12" />
        ))}
        <rect x="11" y="27" width="2" height="2" fill="#0d1a12" />
        <rect x="42" y="26" width="2" height="2" fill="#0d1a12" />
        <polygon points="1,44 7,36 13,44" fill="#3c4a2c" />
        <polygon points="7,36 13,44 9,44" fill="#2c3820" />
        <rect x="6" y="41" width="2" height="3" fill="#0a0f0a" />
        <rect x="0" y="44" width="48" height="12" fill="#1c2b19" />
        <rect x="0" y="44" width="48" height="1" fill="#2d4227" />
        {[[4, 47], [15, 50], [36, 48], [44, 52]].map(([x, y]) => (
          <rect key={`g${x}`} x={x} y={y} width="2" height="1" fill="#3a5531" />
        ))}
      </>
    );
  }
  if (type === 'mountains') {
    return (
      <>
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d1f33" />
            <stop offset="1" stopColor="#24435b" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="48" height="44" fill={`url(#${sky})`} />
        <rect x="6" y="5" width="3" height="3" fill="#e6edf2" opacity="0.85" />
        <polygon points="-2,44 12,20 26,44" fill="#2a4a63" />
        <polygon points="14,44 30,14 48,44" fill="#33597a" />
        <polygon points="34,44 44,26 54,44" fill="#284459" />
        <polygon points="27,19 30,14 33,19 31,18 29,20" fill="#dbe7ef" />
        <polygon points="10,23 12,20 14,23 12,22" fill="#c9d8e3" />
        <rect x="0" y="38" width="48" height="6" fill="#1b2e24" />
        <rect x="0" y="44" width="48" height="12" fill="#17231a" />
        <rect x="0" y="44" width="48" height="1" fill="#26382a" />
      </>
    );
  }
  // TOC
  return (
    <>
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101b2c" />
          <stop offset="1" stopColor="#0a111c" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="48" height="44" fill={`url(#${sky})`} />
      <rect x="0" y="0" width="48" height="1" fill="#22304a" />
      <rect x="2" y="5" width="14" height="11" fill="#3b5249" />
      <rect x="3" y="6" width="12" height="9" fill="#1b2b22" />
      <rect x="4" y="8" width="5" height="1" fill="#4b6b55" />
      <rect x="8" y="10" width="6" height="1" fill="#4b6b55" />
      <rect x="5" y="12" width="4" height="1" fill="#4b6b55" />
      <rect x="6" y="9" width="2" height="1" fill="#ef4444" />
      <rect x="11" y="12" width="2" height="1" fill="#60a5fa" />
      <rect x="33" y="5" width="13" height="9" fill="#334155" />
      <rect x="34" y="6" width="11" height="7" fill="#081420" />
      <rect x="35" y="7" width="7" height="1" fill="#22d3ee" opacity="0.85" />
      <rect x="35" y="9" width="5" height="1" fill="#eab308" opacity="0.85" />
      <rect x="35" y="11" width="3" height="1" fill="#4ade80" opacity="0.85" />
      <rect x="41" y="11" width="1" height="1" fill="#22d3ee" className="pa-flicker" />
      <rect x="38" y="14" width="3" height="2" fill="#334155" />
      <rect x="33" y="14" width="13" height="18" fill="#22d3ee" opacity="0.03" />
      <rect x="0" y="44" width="48" height="12" fill="#0c121c" />
      <rect x="0" y="44" width="48" height="1" fill="#1f2a3a" />
    </>
  );
}

// ─── Body parts ───────────────────────────────────────────────────────────────

function Hair({ style, color, covered }: { style: AvatarConfig['hairStyle']; color: { base: string; light: string }; covered: boolean }) {
  if (style === 'bald') return null;
  if (covered) {
    // Only the sideburns / bun peek out from under headgear.
    return (
      <>
        <Px x={17} y={11} w={1} h={style === 'fade' ? 1 : 3} c={color.base} />
        <Px x={30} y={11} w={1} h={style === 'fade' ? 1 : 3} c={color.base} />
        {style === 'bun' && <Px x={30} y={10} w={4} h={3} c={color.base} />}
      </>
    );
  }
  if (style === 'fade') {
    return (
      <>
        <Px x={18} y={6} w={12} h={1} c={color.base} />
        <Px x={17} y={7} w={14} h={2} c={color.base} />
        <Px x={20} y={6} w={5} h={1} c={color.light} />
        <Px x={17} y={9} w={1} h={3} c={color.base} o={0.55} />
        <Px x={30} y={9} w={1} h={3} c={color.base} o={0.55} />
      </>
    );
  }
  if (style === 'bun') {
    return (
      <>
        <Px x={30} y={3} w={4} h={1} c={color.base} />
        <Px x={29} y={4} w={6} h={4} c={color.base} />
        <Px x={31} y={4} w={2} h={1} c={color.light} />
        <Px x={18} y={6} w={12} h={1} c={color.base} />
        <Px x={17} y={7} w={14} h={3} c={color.base} />
        <Px x={16} y={9} w={2} h={5} c={color.base} />
        <Px x={30} y={9} w={2} h={5} c={color.base} />
        <Px x={19} y={7} w={6} h={1} c={color.light} />
      </>
    );
  }
  return (
    <>
      <Px x={18} y={5} w={12} h={1} c={color.base} />
      <Px x={17} y={6} w={14} h={4} c={color.base} />
      <Px x={16} y={8} w={2} h={4} c={color.base} />
      <Px x={30} y={8} w={2} h={4} c={color.base} />
      <Px x={22} y={10} w={4} h={1} c={color.base} />
      <Px x={19} y={6} w={5} h={1} c={color.light} />
    </>
  );
}

function HeadgearArt({ kind, u }: { kind: Headgear; u: UniformColors }) {
  if (kind === 'helmet') {
    return (
      <>
        <Px x={18} y={3} w={12} h={1} c={u.main} />
        <Px x={16} y={4} w={16} h={2} c={u.main} />
        <Px x={15} y={6} w={18} h={4} c={u.main} />
        <Px x={15} y={10} w={18} h={1} c={u.dark} />
        <Px x={19} y={4} w={5} h={1} c={u.light} />
        <Px x={17} y={7} w={2} h={1} c={u.spotA} />
        <Px x={27} y={5} w={3} h={1} c={u.spotB} />
        <Px x={29} y={8} w={2} h={1} c={u.spotA} />
        <Px x={22} y={5} w={4} h={3} c="#1c1f24" />
        <Px x={23} y={6} w={2} h={1} c="#4b5563" />
        <Px x={16} y={11} w={1} h={8} c="#1c1f24" />
        <Px x={31} y={11} w={1} h={8} c="#1c1f24" />
      </>
    );
  }
  if (kind === 'patrol') {
    return (
      <>
        <Px x={17} y={4} w={14} h={1} c={u.main} />
        <Px x={16} y={5} w={16} h={4} c={u.main} />
        <Px x={18} y={5} w={2} h={1} c={u.spotA} />
        <Px x={26} y={6} w={3} h={1} c={u.spotB} />
        <Px x={21} y={7} w={2} h={1} c={u.spotA} />
        <Px x={15} y={9} w={18} h={1} c={u.dark} />
        <Px x={17} y={10} w={14} h={1} c="#000000" o={0.18} />
      </>
    );
  }
  if (kind === 'beret') {
    return <Beret color="#141518" flash="#e6c25a" />;
  }
  return null;
}

function Beret({ color, flash }: { color: string; flash: string }) {
  return (
    <>
      <Px x={18} y={4} w={11} h={1} c={color} />
      <Px x={14} y={5} w={17} h={3} c={color} />
      <Px x={16} y={8} w={16} h={1} c={color} />
      <Px x={14} y={8} w={2} h={2} c={color} />
      <Px x={16} y={9} w={16} h={1} c="#000000" o={0.35} />
      <Px x={26} y={5} w={3} h={3} c={flash} />
      <Px x={27} y={6} w={1} h={1} c="#ffffff" o={0.5} />
      <Px x={19} y={5} w={4} h={1} c="#ffffff" o={0.08} />
    </>
  );
}

function Face({ face, skin, hair, stress }: {
  face: AvatarConfig['face'];
  skin: (typeof skinColors)[AvatarConfig['body']];
  hair: { base: string; light: string };
  stress: 'low' | 'medium' | 'high';
}) {
  const brow = hair.base === '#8a929c' ? '#5d636b' : hair.base;
  const worried = stress === 'high';
  const narrow = face === 'focused';

  return (
    <>
      {/* Eyes: white + pupil, looking slightly toward the viewer */}
      <Px x={19} y={14} w={3} h={narrow ? 1 : 2} c="#f8fafc" />
      <Px x={26} y={14} w={3} h={narrow ? 1 : 2} c="#f8fafc" />
      <Px x={20} y={14} w={2} h={narrow ? 1 : 2} c="#111827" />
      <Px x={26} y={14} w={2} h={narrow ? 1 : 2} c="#111827" />
      <Px x={20} y={14} w={1} h={1} c="#ffffff" o={0.55} />
      <Px x={26} y={14} w={1} h={1} c="#ffffff" o={0.55} />

      {/* Eyelids for the idle blink */}
      <Px x={19} y={14} w={3} h={2} c={skin.base} className="pa-blink" />
      <Px x={26} y={14} w={3} h={2} c={skin.base} className="pa-blink" />

      {/* Brows */}
      {worried ? (
        <>
          <Px x={19} y={12} w={2} h={1} c={brow} />
          <Px x={21} y={11} w={1} h={1} c={brow} />
          <Px x={27} y={12} w={2} h={1} c={brow} />
          <Px x={26} y={11} w={1} h={1} c={brow} />
        </>
      ) : face === 'focused' || face === 'serious' ? (
        <>
          <Px x={19} y={12} w={2} h={1} c={brow} />
          <Px x={21} y={13} w={1} h={1} c={brow} />
          <Px x={27} y={12} w={2} h={1} c={brow} />
          <Px x={26} y={13} w={1} h={1} c={brow} />
        </>
      ) : face === 'smirk' ? (
        <>
          <Px x={19} y={12} w={3} h={1} c={brow} />
          <Px x={26} y={11} w={3} h={1} c={brow} />
        </>
      ) : (
        <>
          <Px x={19} y={12} w={3} h={1} c={brow} />
          <Px x={26} y={12} w={3} h={1} c={brow} />
        </>
      )}

      {/* Nose */}
      <Px x={24} y={15} w={1} h={2} c={skin.shadow} />
      <Px x={23} y={17} w={2} h={1} c={skin.shadow} o={0.7} />

      {/* Mouth */}
      {worried ? (
        <>
          <Px x={22} y={19} w={4} h={2} c="#3b1612" />
          <Px x={23} y={19} w={2} h={1} c="#f1f5f9" />
        </>
      ) : face === 'calm' ? (
        <>
          <Px x={22} y={19} w={4} h={1} c={skin.lip} />
          <Px x={21} y={18} w={1} h={1} c={skin.lip} />
          <Px x={26} y={18} w={1} h={1} c={skin.lip} />
        </>
      ) : face === 'smirk' ? (
        <>
          <Px x={22} y={19} w={4} h={1} c={skin.lip} />
          <Px x={26} y={18} w={1} h={1} c={skin.lip} />
        </>
      ) : face === 'serious' ? (
        <Px x={21} y={19} w={6} h={1} c={skin.lip} />
      ) : (
        <Px x={22} y={19} w={4} h={1} c={skin.lip} />
      )}

      {stress !== 'low' && (
        <g className="pa-sweat">
          <Px x={31} y={10} w={1} h={1} c="#bae6fd" />
          <Px x={31} y={11} w={2} h={2} c="#7dd3fc" />
        </g>
      )}
    </>
  );
}

function Torso({ uniform, u, rank, patch }: { uniform: AvatarConfig['uniform']; u: UniformColors; rank?: string; patch: AvatarConfig['patch'] }) {
  const rankRows = rank ? RANK_BITMAPS[rank.toUpperCase()] : undefined;
  const pc = patchColors[patch];

  if (uniform === 'pt') {
    return (
      <>
        <Px x={15} y={24} w={18} h={1} c={u.main} />
        <Px x={14} y={25} w={20} h={13} c={u.main} />
        <Px x={21} y={24} w={6} h={1} c={u.dark} />
        <Px x={30} y={25} w={4} h={13} c={u.dark} o={0.6} />
        <Px x={15} y={25} w={2} h={10} c={u.light} o={0.5} />
        {/* "ARMY" in pixel letters */}
        <Bitmap x={17} y={28} c={u.accent} rows={[
          '.#..##..#.#.#.#',
          '#.#.#.#.###.#.#',
          '###.##..#.#..#.',
          '#.#.#.#.#.#..#.',
        ]} />
        <Px x={14} y={37} w={20} h={2} c={u.dark} />
      </>
    );
  }

  if (uniform === 'dress') {
    return (
      <>
        <Px x={15} y={24} w={18} h={1} c={u.main} />
        <Px x={14} y={25} w={20} h={13} c={u.main} />
        <Px x={21} y={24} w={6} h={4} c="#f1f5f9" />
        <Px x={23} y={25} w={2} h={6} c="#0b0d12" />
        <Px x={20} y={24} w={1} h={6} c={u.light} />
        <Px x={27} y={24} w={1} h={6} c={u.light} />
        <Px x={19} y={30} w={2} h={1} c={u.dark} />
        <Px x={27} y={30} w={2} h={1} c={u.dark} />
        <Px x={24} y={32} w={1} h={1} c={u.accent} />
        <Px x={24} y={35} w={1} h={1} c={u.accent} />
        {/* Ribbon rack */}
        <Px x={16} y={28} w={2} h={1} c="#dc2626" />
        <Px x={18} y={28} w={2} h={1} c="#2563eb" />
        <Px x={16} y={29} w={2} h={1} c="#16a34a" />
        <Px x={18} y={29} w={2} h={1} c="#eab308" />
        {/* Name plate */}
        <Px x={28} y={29} w={4} h={1} c="#0b0d12" />
        {/* Shoulder boards carry rank on the dress uniform */}
        <Px x={14} y={24} w={4} h={2} c={u.dark} />
        <Px x={30} y={24} w={4} h={2} c={u.dark} />
        {rankRows && <Px x={31} y={24} w={2} h={1} c={u.accent} />}
        {rankRows && <Px x={15} y={24} w={2} h={1} c={u.accent} />}
        <Px x={30} y={26} w={4} h={11} c={u.dark} o={0.55} />
        <Px x={15} y={26} w={2} h={9} c={u.light} o={0.4} />
        <Px x={14} y={37} w={20} h={2} c={u.dark} />
        <Px x={23} y={37} w={2} h={2} c={u.accent} />
      </>
    );
  }

  // OCP / field utility uniform
  return (
    <>
      <Px x={15} y={24} w={18} h={1} c={u.main} />
      <Px x={14} y={25} w={20} h={13} c={u.main} />
      {/* Camouflage */}
      <Px x={16} y={26} w={3} h={1} c={u.spotA} />
      <Px x={28} y={33} w={3} h={1} c={u.spotA} />
      <Px x={17} y={34} w={2} h={2} c={u.spotB} />
      <Px x={29} y={27} w={2} h={1} c={u.spotB} />
      <Px x={20} y={35} w={2} h={1} c={u.spotA} />
      {/* Collar */}
      <Px x={20} y={24} w={3} h={2} c={u.light} />
      <Px x={25} y={24} w={3} h={2} c={u.light} />
      <Px x={23} y={24} w={2} h={1} c="#000000" o={0.25} />
      {/* Zipper + tapes */}
      <Px x={24} y={26} w={1} h={11} c={u.dark} />
      <Px x={16} y={28} w={6} h={1} c={u.accent} />
      <Px x={27} y={28} w={5} h={1} c={u.accent} />
      <Px x={17} y={28} w={4} h={1} c={u.rank} o={0.5} />
      <Px x={28} y={28} w={3} h={1} c={u.rank} o={0.5} />
      {/* Rank tab */}
      <Px x={22} y={29} w={4} h={6} c={u.light} />
      {rankRows && <Bitmap x={22} y={30} rows={rankRows} c={u.rank} />}
      {/* Shading */}
      <Px x={31} y={25} w={3} h={13} c="#000000" o={0.22} />
      <Px x={15} y={25} w={2} h={10} c="#ffffff" o={0.08} />
      {uniform === 'field' && (
        <>
          {/* Plate carrier */}
          <Px x={16} y={24} w={3} h={3} c="#5c5138" />
          <Px x={29} y={24} w={3} h={3} c="#5c5138" />
          <Px x={15} y={27} w={18} h={10} c="#6b5f42" />
          <Px x={15} y={27} w={18} h={1} c="#857756" />
          <Px x={16} y={33} w={4} h={4} c="#564b33" />
          <Px x={22} y={33} w={4} h={4} c="#564b33" />
          <Px x={28} y={33} w={4} h={4} c="#564b33" />
          <Px x={16} y={33} w={4} h={1} c="#7a6c4b" />
          <Px x={22} y={33} w={4} h={1} c="#7a6c4b" />
          <Px x={28} y={33} w={4} h={1} c="#7a6c4b" />
          <Px x={21} y={29} w={6} h={3} c={u.main} />
          {rankRows && <Bitmap x={22} y={29} rows={rankRows.slice(0, 3)} c={u.rank} />}
          <Px x={30} y={27} w={3} h={10} c="#000000" o={0.2} />
        </>
      )}
      {/* Belt */}
      <Px x={14} y={37} w={20} h={2} c={u.dark} />
      <Px x={23} y={37} w={2} h={2} c="#9ca3af" />
      {/* Shoulder-sleeve unit patch (soldier's left arm) */}
      <Px x={34} y={26} w={3} h={4} c={pc.bg} />
      <Px x={35} y={27} w={1} h={2} c={pc.fg} />
    </>
  );
}

function Arms({ uniform, u, skin }: { uniform: AvatarConfig['uniform']; u: UniformColors; skin: (typeof skinColors)[AvatarConfig['body']] }) {
  const sleeveEnd = uniform === 'pt' ? 29 : 35;
  return (
    <>
      {/* Right arm (viewer's left) */}
      <Px x={12} y={24} w={2} h={1} c={u.main} />
      <Px x={11} y={25} w={3} h={sleeveEnd - 25} c={u.main} />
      <Px x={11} y={25} w={1} h={sleeveEnd - 25} c="#000000" o={0.2} />
      {uniform === 'pt' && <Px x={11} y={29} w={3} h={7} c={skin.base} />}
      {uniform === 'pt' && <Px x={11} y={29} w={1} h={7} c={skin.shadow} />}
      <Px x={11} y={sleeveEnd} w={3} h={1} c={uniform === 'pt' ? skin.base : u.dark} />
      <Px x={11} y={36} w={3} h={3} c={skin.base} />
      <Px x={11} y={38} w={3} h={1} c={skin.shadow} />
      {/* Left arm (viewer's right) */}
      <Px x={34} y={24} w={2} h={1} c={u.main} />
      <Px x={34} y={25} w={3} h={sleeveEnd - 25} c={u.main} />
      <Px x={36} y={25} w={1} h={sleeveEnd - 25} c="#000000" o={0.3} />
      {uniform === 'pt' && <Px x={34} y={29} w={3} h={7} c={skin.base} />}
      {uniform === 'pt' && <Px x={36} y={29} w={1} h={7} c={skin.shadow} />}
      <Px x={34} y={sleeveEnd} w={3} h={1} c={uniform === 'pt' ? skin.base : u.dark} />
      <Px x={34} y={36} w={3} h={3} c={skin.base} />
      <Px x={34} y={38} w={3} h={1} c={skin.shadow} />
    </>
  );
}

function Legs({ uniform, u, skin }: { uniform: AvatarConfig['uniform']; u: UniformColors; skin: (typeof skinColors)[AvatarConfig['body']] }) {
  if (uniform === 'pt') {
    return (
      <>
        <Px x={16} y={39} w={7} h={4} c={u.main} />
        <Px x={25} y={39} w={7} h={4} c={u.main} />
        <Px x={21} y={39} w={6} h={2} c={u.main} />
        <Px x={17} y={43} w={5} h={5} c={skin.base} />
        <Px x={26} y={43} w={5} h={5} c={skin.base} />
        <Px x={21} y={43} w={1} h={5} c={skin.shadow} />
        <Px x={30} y={43} w={1} h={5} c={skin.shadow} />
        <Px x={17} y={48} w={5} h={1} c="#f8fafc" />
        <Px x={26} y={48} w={5} h={1} c="#f8fafc" />
        <Px x={16} y={49} w={7} h={2} c={u.boot} />
        <Px x={25} y={49} w={7} h={2} c={u.boot} />
        <Px x={16} y={51} w={7} h={1} c={u.bootDark} />
        <Px x={25} y={51} w={7} h={1} c={u.bootDark} />
      </>
    );
  }
  const pants = uniform === 'dress' ? u.main : u.main;
  return (
    <>
      <Px x={16} y={39} w={7} h={9} c={pants} />
      <Px x={25} y={39} w={7} h={9} c={pants} />
      <Px x={21} y={39} w={6} h={2} c={pants} />
      <Px x={22} y={41} w={1} h={7} c="#000000" o={0.2} />
      <Px x={30} y={39} w={2} h={9} c="#000000" o={0.22} />
      {uniform !== 'dress' && (
        <>
          <Px x={17} y={42} w={4} h={3} c={u.dark} o={0.6} />
          <Px x={26} y={42} w={4} h={3} c={u.dark} o={0.6} />
          <Px x={18} y={45} w={2} h={1} c={u.spotA} />
          <Px x={27} y={40} w={2} h={1} c={u.spotB} />
        </>
      )}
      {uniform === 'dress' && (
        <>
          <Px x={16} y={39} w={1} h={9} c={u.accent} />
          <Px x={31} y={39} w={1} h={9} c={u.accent} />
        </>
      )}
      <Px x={16} y={48} w={7} h={3} c={u.boot} />
      <Px x={25} y={48} w={7} h={3} c={u.boot} />
      <Px x={17} y={48} w={4} h={1} c="#ffffff" o={uniform === 'dress' ? 0.35 : 0.12} />
      <Px x={26} y={48} w={4} h={1} c="#ffffff" o={uniform === 'dress' ? 0.35 : 0.12} />
      <Px x={16} y={51} w={7} h={1} c={u.bootDark} />
      <Px x={25} y={51} w={7} h={1} c={u.bootDark} />
    </>
  );
}

function AccessoryArt({ kind }: { kind?: Accessory }) {
  if (kind === 'glasses') {
    return (
      <>
        <Px x={18} y={13} w={5} h={1} c="#1f2937" />
        <Px x={25} y={13} w={5} h={1} c="#1f2937" />
        <Px x={18} y={14} w={1} h={2} c="#1f2937" />
        <Px x={22} y={14} w={1} h={2} c="#1f2937" />
        <Px x={25} y={14} w={1} h={2} c="#1f2937" />
        <Px x={29} y={14} w={1} h={2} c="#1f2937" />
        <Px x={18} y={16} w={5} h={1} c="#1f2937" />
        <Px x={25} y={16} w={5} h={1} c="#1f2937" />
        <Px x={23} y={14} w={2} h={1} c="#1f2937" />
      </>
    );
  }
  if (kind === 'aviator') return <Aviators />;
  if (kind === 'headset') {
    return (
      <>
        <Px x={17} y={6} w={14} h={1} c="#111827" />
        <Px x={15} y={7} w={2} h={2} c="#111827" />
        <Px x={31} y={7} w={2} h={2} c="#111827" />
        <Px x={15} y={12} w={2} h={5} c="#111827" />
        <Px x={31} y={12} w={2} h={5} c="#111827" />
        <Px x={15} y={9} w={1} h={3} c="#111827" />
        <Px x={32} y={9} w={1} h={3} c="#111827" />
        <Px x={17} y={17} w={1} h={1} c="#111827" />
        <Px x={18} y={18} w={3} h={1} c="#111827" />
        <Px x={21} y={18} w={1} h={1} c="#ef4444" />
      </>
    );
  }
  return null;
}

function Aviators() {
  return (
    <>
      <Px x={18} y={13} w={5} h={3} c="#0f172a" />
      <Px x={25} y={13} w={5} h={3} c="#0f172a" />
      <Px x={19} y={16} w={3} h={1} c="#0f172a" />
      <Px x={26} y={16} w={3} h={1} c="#0f172a" />
      <Px x={23} y={13} w={2} h={1} c="#cbd5e1" />
      <Px x={19} y={13} w={2} h={1} c="#67e8f9" o={0.7} />
      <Px x={26} y={13} w={2} h={1} c="#67e8f9" o={0.7} />
    </>
  );
}

function CosmeticArt({ id }: { id?: string | null }) {
  switch (id) {
    case 'beret':
      return <Beret color="#2c5a37" flash="#e6c25a" />;
    case 'funny_hat':
      return (
        <>
          <Px x={23} y={0} w={2} h={1} c="#facc15" />
          <Px x={22} y={1} w={4} h={2} c="#a855f7" />
          <Px x={20} y={3} w={8} h={2} c="#7c3aed" />
          <Px x={18} y={5} w={12} h={2} c="#a855f7" />
          <Px x={21} y={3} w={2} h={1} c="#facc15" />
          <Px x={24} y={5} w={2} h={1} c="#facc15" />
          <Px x={16} y={7} w={16} h={2} c="#6d28d9" />
          <Px x={16} y={7} w={16} h={1} c="#ffffff" o={0.15} />
        </>
      );
    case 'aviator_glasses':
      return <Aviators />;
    case 'iron_man_mustache':
      return (
        <>
          <Px x={20} y={18} w={3} h={1} c="#2a160d" />
          <Px x={25} y={18} w={3} h={1} c="#2a160d" />
          <Px x={19} y={19} w={1} h={2} c="#2a160d" />
          <Px x={28} y={19} w={1} h={2} c="#2a160d" />
          <Px x={23} y={20} w={2} h={2} c="#2a160d" />
        </>
      );
    case 'coffee_mug':
      return (
        <>
          <g className="pa-steam">
            <Px x={8} y={30} w={1} h={1} c="#cbd5e1" o={0.6} />
            <Px x={9} y={31} w={1} h={1} c="#cbd5e1" o={0.6} />
          </g>
          <Px x={7} y={33} w={5} h={5} c="#e5e7eb" />
          <Px x={7} y={33} w={5} h={1} c="#3f2a1d" />
          <Px x={6} y={34} w={1} h={3} c="#e5e7eb" />
          <Px x={8} y={35} w={3} h={1} c="#ca8a04" />
        </>
      );
    case 'whiteboard_marker':
      return (
        <>
          <Px x={36} y={35} w={7} h={2} c="#e5e7eb" />
          <Px x={43} y={35} w={1} h={2} c="#22d3ee" />
          <Px x={36} y={35} w={1} h={2} c="#111827" />
        </>
      );
    default:
      return null;
  }
}

/** The complete soldier (no backdrop). */
function FigureBody({ spec }: { spec: FigureSpec }) {
  const skin = skinColors[spec.body] || skinColors.tan;
  const hair = hairColors[spec.hair] || hairColors.brown;
  const u = uniformPalette[spec.uniform] || uniformPalette.ocp;
  const stress = spec.stress || 'low';
  const cosmetic = spec.cosmeticId;
  const hatCosmetic = cosmetic === 'beret' || cosmetic === 'funny_hat';
  const headgear: Headgear = hatCosmetic
    ? 'none'
    : spec.headgear ?? (spec.uniform === 'field' ? 'helmet' : spec.uniform === 'dress' ? 'beret' : 'none');
  const covered = headgear !== 'none' || hatCosmetic;

  return (
    <>
      <Legs uniform={spec.uniform} u={u} skin={skin} />
      <Arms uniform={spec.uniform} u={u} skin={skin} />
      <Torso uniform={spec.uniform} u={u} rank={spec.rank} patch={spec.patch} />

      {/* Neck */}
      <Px x={21} y={22} w={6} h={2} c={skin.shadow} />

      {/* Head */}
      <Px x={18} y={8} w={12} h={1} c={skin.base} />
      <Px x={17} y={9} w={14} h={11} c={skin.base} />
      <Px x={18} y={20} w={12} h={1} c={skin.base} />
      <Px x={20} y={21} w={8} h={1} c={skin.base} />
      <Px x={16} y={13} w={1} h={4} c={skin.base} />
      <Px x={31} y={13} w={1} h={4} c={skin.shadow} />
      <Px x={29} y={10} w={2} h={10} c={skin.shadow} o={0.55} />
      <Px x={20} y={21} w={8} h={1} c={skin.shadow} o={0.6} />
      <Px x={19} y={9} w={4} h={2} c={skin.light} o={0.7} />
      <Px x={18} y={17} w={2} h={1} c="#f87171" o={stress === 'high' ? 0.55 : 0.18} />
      <Px x={28} y={17} w={2} h={1} c="#f87171" o={stress === 'high' ? 0.55 : 0.18} />

      <Hair style={spec.hairStyle} color={hair} covered={covered} />
      <Face face={spec.face} skin={skin} hair={hair} stress={stress} />
      <AccessoryArt kind={spec.accessory} />
      <HeadgearArt kind={headgear} u={u} />
      <CosmeticArt id={cosmetic} />
    </>
  );
}

/** Figure with a pixel outline. */
export function SoldierFigure({ spec, animate = true }: { spec: FigureSpec; animate?: boolean }) {
  return (
    <g className={animate ? 'pa-figure' : undefined}>
      <InkContext.Provider value={OUTLINE}>
        <g transform="translate(-1 0)"><FigureBody spec={spec} /></g>
        <g transform="translate(1 0)"><FigureBody spec={spec} /></g>
        <g transform="translate(0 -1)"><FigureBody spec={spec} /></g>
        <g transform="translate(0 1)"><FigureBody spec={spec} /></g>
      </InkContext.Provider>
      <FigureBody spec={spec} />
    </g>
  );
}

// ─── Player avatar ────────────────────────────────────────────────────────────

export function PixelSoldierAvatar({
  avatar,
  cosmeticId,
  chaos = 0,
  size = 'md',
  className = '',
  showLabel = false,
  rank,
}: {
  avatar: AvatarConfig;
  cosmeticId?: string | null;
  chaos?: number;
  size?: AvatarSize;
  className?: string;
  showLabel?: boolean;
  rank?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const stress = chaos >= 70 ? 'high' : chaos >= 40 ? 'medium' : 'low';
  const patch = patchLabels[avatar.patch] || '495';

  return (
    <div
      className={`pixel-avatar pixel-avatar-v2 pixel-avatar-${size} pixel-avatar-${stress} ${className}`}
      data-backdrop={avatar.backdrop}
      data-face={avatar.face}
    >
      <svg
        className="pixel-avatar-art"
        viewBox="0 0 48 56"
        role="img"
        aria-label={`Pixel art soldier in ${avatar.uniform.toUpperCase()} uniform`}
        shapeRendering="crispEdges"
      >
        <Backdrop type={avatar.backdrop} uid={uid} />
        <ellipse cx="24" cy="52" rx="11" ry="1.6" fill="#000000" opacity="0.45" />
        <SoldierFigure spec={{ ...avatar, rank, cosmeticId, stress }} animate={size !== 'sm'} />
        {stress === 'high' && (
          <g className="pa-alarm">
            <rect x="6" y="10" width="2" height="4" fill="#ef4444" />
            <rect x="6" y="15" width="2" height="1" fill="#ef4444" />
            <rect x="40" y="10" width="2" height="4" fill="#ef4444" />
            <rect x="40" y="15" width="2" height="1" fill="#ef4444" />
          </g>
        )}
      </svg>
      {showLabel && (
        <div className="pixel-avatar-caption">
          {avatar.uniform.toUpperCase()} / {patch}
        </div>
      )}
    </div>
  );
}

// ─── NPC portraits ────────────────────────────────────────────────────────────

const NPC_SPECS: Record<string, FigureSpec> = {
  xo: { body: 'light', hair: 'brown', hairStyle: 'short', face: 'focused', uniform: 'ocp', patch: 'cssb', backdrop: 'toc', rank: 'MAJ' },
  bc: { body: 'tan', hair: 'gray', hairStyle: 'fade', face: 'serious', uniform: 'ocp', patch: 'cssb', backdrop: 'toc', rank: 'LTC' },
  csm: { body: 'dark', hair: 'black', hairStyle: 'bald', face: 'serious', uniform: 'ocp', patch: 'cssb', backdrop: 'toc', rank: 'CSM', headgear: 'patrol' },
  s1: { body: 'brown', hair: 'black', hairStyle: 'bun', face: 'calm', uniform: 'ocp', patch: 's1', backdrop: 'toc', rank: 'CPT' },
  s2: { body: 'light', hair: 'red', hairStyle: 'short', face: 'focused', uniform: 'ocp', patch: 's2', backdrop: 'toc', rank: '1LT' },
  s3: { body: 'light', hair: 'blond', hairStyle: 'fade', face: 'calm', uniform: 'field', patch: 's3', backdrop: 'field', rank: 'CPT' },
  s4: { body: 'tan', hair: 'brown', hairStyle: 'short', face: 'smirk', uniform: 'ocp', patch: 's4', backdrop: 'motorpool', rank: 'CPT' },
  s6: { body: 'brown', hair: 'black', hairStyle: 'fade', face: 'focused', uniform: 'ocp', patch: 's6', backdrop: 'toc', rank: '1LT', accessory: 'headset' },
  spo: { body: 'dark', hair: 'black', hairStyle: 'short', face: 'serious', uniform: 'ocp', patch: 'spo', backdrop: 'motorpool', rank: 'MAJ' },
  ray: { body: 'tan', hair: 'black', hairStyle: 'bald', face: 'smirk', uniform: 'ocp', patch: 'cssb', backdrop: 'motorpool', rank: 'SFC', accessory: 'aviator' },
  bash: { body: 'light', hair: 'brown', hairStyle: 'fade', face: 'focused', uniform: 'pt', patch: 'cssb', backdrop: 'toc', rank: 'SSG' },
  cho: { body: 'tan', hair: 'black', hairStyle: 'short', face: 'focused', uniform: 'ocp', patch: 's2', backdrop: 'toc', rank: 'CPT', accessory: 'glasses' },
  kyle: { body: 'light', hair: 'blond', hairStyle: 'short', face: 'calm', uniform: 'ocp', patch: 'spo', backdrop: 'toc', rank: 'CPT', accessory: 'glasses' },
  ashley: { body: 'light', hair: 'brown', hairStyle: 'bun', face: 'calm', uniform: 'ocp', patch: 's3', backdrop: 'toc', rank: 'CPT' },
  ppt: { body: 'light', hair: 'blond', hairStyle: 'short', face: 'smirk', uniform: 'dress', patch: 's3', backdrop: 'toc', rank: 'CPT', headgear: 'none' },
  gibson: { body: 'light', hair: 'gray', hairStyle: 'short', face: 'serious', uniform: 'dress', patch: 'cssb', backdrop: 'mountains', rank: 'MG' },
  moreni: { body: 'tan', hair: 'gray', hairStyle: 'fade', face: 'calm', uniform: 'dress', patch: 'cssb', backdrop: 'mountains', rank: 'GEN' },
  dorval: { body: 'dark', hair: 'black', hairStyle: 'bun', face: 'serious', uniform: 'dress', patch: 'cssb', backdrop: 'mountains', rank: 'BG' },
  snedigar: { body: 'light', hair: 'red', hairStyle: 'fade', face: 'smirk', uniform: 'field', patch: 'cssb', backdrop: 'motorpool', rank: 'PVT' },
};

function TerminalPortrait() {
  return (
    <>
      <rect x="10" y="2" width="28" height="28" fill="#08111c" />
      <rect x="13" y="6" width="22" height="16" fill="#334155" />
      <rect x="14" y="7" width="20" height="14" fill="#04131c" />
      <rect x="17" y="10" width="3" height="3" fill="#22d3ee" className="pa-blink-inverse" />
      <rect x="28" y="10" width="3" height="3" fill="#22d3ee" className="pa-blink-inverse" />
      <rect x="19" y="16" width="10" height="1" fill="#22d3ee" />
      <rect x="18" y="15" width="1" height="1" fill="#22d3ee" />
      <rect x="29" y="15" width="1" height="1" fill="#22d3ee" />
      <rect x="14" y="7" width="20" height="1" fill="#22d3ee" opacity="0.12" />
      <rect x="14" y="11" width="20" height="1" fill="#22d3ee" opacity="0.06" />
      <rect x="14" y="15" width="20" height="1" fill="#22d3ee" opacity="0.06" />
      <rect x="21" y="22" width="6" height="3" fill="#1e293b" />
      <rect x="17" y="25" width="14" height="2" fill="#334155" />
      <rect x="32" y="20" width="1" height="1" fill="#4ade80" className="pa-flicker" />
    </>
  );
}

/** Head-and-shoulders pixel portrait for a story character (see CHARS). */
export function NpcPortrait({ charId, className = '' }: { charId: string; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const spec = NPC_SPECS[charId];
  return (
    <svg
      className={`npc-pixel-portrait ${className}`}
      viewBox="10 2 28 28"
      role="img"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {spec ? (
        <>
          <Backdrop type={spec.backdrop} uid={uid} />
          <SoldierFigure spec={spec} />
        </>
      ) : (
        <TerminalPortrait />
      )}
    </svg>
  );
}

export default PixelSoldierAvatar;
