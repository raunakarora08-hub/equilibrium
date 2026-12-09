// G1 field-mapping slide: four stick figures walk a roadmap past the 23 Indiranagar salons we mapped.
// Every outlet lights up as the group passes; the standout premium salons pause the walk and pop an info card.
// Data: Group Outlet Sheet — G1 (Indiranagar Salons & Wellness), 8 Dec.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EyeOff, Gem, MapPin, Sparkles, UserCheck } from 'lucide-react';

// ── Outlets (sheet order). tier: P = premium, M = mid, B = budget. `feature` = pops a card. ──
// Add `range: '₹… – ₹…'` to any outlet to show a rupee price range on its card.
const OUTLETS = [
  { n: 1, name: 'Bellance Salon', type: 'Luxury unisex salon', size: 'Medium', tier: 'P', feature: 'Kérastase & L’Oréal Professionnel; filler & keratin therapies' },
  { n: 2, name: 'Kingsmen Barbershop', tier: 'P' },
  { n: 3, name: 'Truefitt & Hill', type: 'Heritage luxury men’s salon', size: 'Medium', tier: 'P', feature: 'English shaving creams, colognes & royal grooming kits' },
  { n: 4, name: 'Franck Provost Paris', type: 'International unisex salon', size: 'Medium', tier: 'P', feature: 'Parisian hair colour, balayage & French protein masks' },
  { n: 5, name: 'Élevé Salon', tier: 'M' },
  { n: 6, name: 'Justin’s Salon & Academy', tier: 'B' },
  { n: 7, name: 'Play Salon', tier: 'M' },
  { n: 8, name: 'Bodycraft Salon & Skin Clinic', type: 'Salon & cosmetology clinic', size: 'Large', tier: 'P', feature: 'Kérastase, Moroccanoil & clinical skin treatments' },
  { n: 9, name: 'Balance Wellness Spa', tier: 'P' },
  { n: 10, name: 'Toni & Guy Hairdressing', type: 'International unisex hair salon', size: 'Medium', tier: 'P', feature: 'label.m & L’Oréal Professionnel; precision haircuts' },
  { n: 11, name: 'Bounce Salon & Spa', type: 'Luxury unisex salon & spa', size: 'Large', tier: 'P', feature: 'L’Oréal Professionnel & Olaplex; high-fashion colour' },
  { n: 12, name: 'Vurve Signature Salon', type: 'Luxury hair & beauty salon', size: 'Medium', tier: 'P', feature: 'Kérastase & Olaplex rituals; couture colour & styling' },
  { n: 13, name: 'NOODIRA Unisex Salon', tier: 'P' },
  { n: 14, name: 'STRAIGHT Salon', tier: 'M' },
  { n: 15, name: 'Marie Claire Paris', tier: 'P' },
  { n: 16, name: 'Hakim’s Aalim Lounge', type: 'Luxury hair & styling lounge', size: 'Medium', tier: 'P', feature: 'Celebrity haircuts & beard styling; L’Oréal Professionnel' },
  { n: 17, name: 'Tres Mink Salon & Academy', tier: 'M' },
  { n: 18, name: 'Blown Salon', tier: 'P' },
  { n: 19, name: 'Zazzle Salon', tier: 'M' },
  { n: 20, name: 'HAIR ’N’ CARE', tier: 'B' },
  { n: 21, name: 'Lovely Med Salon', tier: 'M' },
  { n: 22, name: 'Artemis Salon & Wellness', tier: 'M' },
  { n: 23, name: 'Lakmē Salon', tier: 'M' },
];
const TIER = {
  P: { label: 'Premium', sign: '₹₹₹', color: '#C8952E', soft: '#FBF1DC' },
  M: { label: 'Mid', sign: '₹₹', color: '#C97B6B', soft: '#F8E6E1' },
  B: { label: 'Budget', sign: '₹', color: '#7C8FA6', soft: '#E9EEF4' },
};
const COUNTS = { P: OUTLETS.filter((o) => o.tier === 'P').length, M: OUTLETS.filter((o) => o.tier === 'M').length, B: OUTLETS.filter((o) => o.tier === 'B').length };

const MEMBERS = [
  { name: 'Aryan', color: '#2E3A8C', captain: true },
  { name: 'Nalysha', color: '#C97B6B' },
  { name: 'Gunnika', color: '#2F8F83' },
  { name: 'Raunak', color: '#7A4E9C' },
];

// ── Route: three lanes joined by two U-turns (1920x1080 slide coords) ──
const LANE_Y = [380, 610, 840];
const R = 115;
const L1 = 1260; // (120,380) → (1380,380)
const ARC = Math.PI * R;
const L2 = 1120; // (1380,610) → (260,610)
const L3 = 1140; // (260,840) → (1400,840)
const TOTAL = L1 + ARC + L2 + ARC + L3;
const ROUTE_D = `M 120 380 L 1380 380 A ${R} ${R} 0 0 1 1380 610 L 260 610 A ${R} ${R} 0 0 0 260 840 L 1400 840`;

/** Point + horizontal direction at distance s along the route. */
const pointAt = (s) => {
  s = Math.max(0, Math.min(TOTAL, s));
  if (s <= L1) return { x: 120 + s, y: 380, dir: 1 };
  s -= L1;
  if (s <= ARC) {
    const th = -Math.PI / 2 + s / R;
    return { x: 1380 + R * Math.cos(th), y: 495 + R * Math.sin(th), dir: -Math.sin(th) >= 0 ? 1 : -1 };
  }
  s -= ARC;
  if (s <= L2) return { x: 1380 - s, y: 610, dir: -1 };
  s -= L2;
  if (s <= ARC) {
    const th = -Math.PI / 2 - s / R;
    return { x: 260 + R * Math.cos(th), y: 725 + R * Math.sin(th), dir: Math.sin(th) >= 0 ? 1 : -1 };
  }
  s -= ARC;
  return { x: 260 + s, y: 840, dir: 1 };
};

// Outlet positions: 8 on lane 1, 7 on lane 2, 8 on lane 3 (straight sections only)
const STOPS = OUTLETS.map((o, i) => {
  let lane;
  let x;
  let s;
  if (i < 8) {
    lane = 0;
    x = 210 + i * 150;
    s = x - 120;
  } else if (i < 15) {
    lane = 1;
    x = 1290 - (i - 8) * 160;
    s = L1 + ARC + (1380 - x);
  } else {
    lane = 2;
    x = 350 + (i - 15) * 140;
    s = L1 + ARC + L2 + ARC + (x - 260);
  }
  // Featured pins sit opposite their info card (cards open below lanes 1–2, above lane 3)
  return { ...o, lane, x, y: LANE_Y[lane], s, above: o.feature ? lane < 2 : i % 2 === 0 };
});

// Adjacent featured salons alternate their tag heights so the tags never overlap
const FEATURED = STOPS.filter((o) => o.feature);
const STAGGER = Object.fromEntries(FEATURED.map((o, k) => [o.n, (k % 2) * 34]));

// ── Timeline: walk at SPEED, pause at featured salons, hold at the end, loop ──
const SPEED = 125; // px per second
const PAUSE = 2.8; // s at each featured salon
const START = 1.4;
const HOLD = 7;
const TIMELINE = (() => {
  const segs = [];
  let t = START;
  let s = 0;
  for (const st of STOPS.filter((o) => o.feature)) {
    const dt = (st.s - s) / SPEED;
    segs.push({ t0: t, t1: t + dt, s0: s, s1: st.s });
    t += dt;
    segs.push({ t0: t, t1: t + PAUSE, s0: st.s, s1: st.s, stop: st.n });
    t += PAUSE;
    s = st.s;
  }
  const dt = (TOTAL - s) / SPEED;
  segs.push({ t0: t, t1: t + dt, s0: s, s1: TOTAL });
  return { segs, end: t + dt, loop: t + dt + HOLD };
})();

const leaderAt = (t) => {
  if (t <= START) return { s: 0, walking: false, stop: null };
  for (const g of TIMELINE.segs) {
    if (t <= g.t1) {
      if (g.stop) return { s: g.s0, walking: false, stop: g.stop };
      return { s: g.s0 + (g.s1 - g.s0) * ((t - g.t0) / (g.t1 - g.t0)), walking: true, stop: null };
    }
  }
  return { s: TOTAL, walking: false, stop: null };
};
const arrivedAt = (n) => TIMELINE.segs.find((g) => g.stop === n)?.t0 ?? Infinity;

// ── Pieces ─────────────────────────────────────────────────────────────
const Walker = ({ x, y, dir, color, captain, walking, phase }) => (
  <g transform={`translate(${x} ${y}) scale(${dir * 1.35} 1.35) translate(-15 -58)`}>
    <g className={walking ? 'walk' : 'idle'} style={{ '--ph': `${phase}s` }}>
      {captain ? (
        <g className="flag">
          <line x1={25} y1={30} x2={25} y2={-6} stroke="#1D1B2E" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M 25 -6 L 45 -1 L 25 5 Z" fill="#D4A24C" />
          {/* Counter-flip so the label still reads G1 when walking left */}
          <text x={33} y={2} textAnchor="middle" fontFamily="Manrope" fontWeight={800} fontSize={7} fill="#1D1B2E" transform={`translate(33 0) scale(${dir} 1) translate(-33 0)`}>
            G1
          </text>
        </g>
      ) : null}
      <circle cx={15} cy={9} r={8} fill={color} />
      <line x1={15} y1={17} x2={15} y2={38} stroke="#1D1B2E" strokeWidth={3.4} strokeLinecap="round" />
      <g className="arm a1">
        <line x1={15} y1={22} x2={7} y2={33} stroke="#1D1B2E" strokeWidth={3} strokeLinecap="round" />
      </g>
      <g className="arm a2">
        <line x1={15} y1={22} x2={23} y2={33} stroke="#1D1B2E" strokeWidth={3} strokeLinecap="round" />
      </g>
      <g className="leg l1">
        <line x1={15} y1={38} x2={9} y2={56} stroke="#1D1B2E" strokeWidth={3.4} strokeLinecap="round" />
      </g>
      <g className="leg l2">
        <line x1={15} y1={38} x2={21} y2={56} stroke="#1D1B2E" strokeWidth={3.4} strokeLinecap="round" />
      </g>
    </g>
  </g>
);

const InfoCard = ({ st, mode }) => {
  const tier = TIER[st.tier];
  // Lane 1 and 2 cards open below the road, lane 3 above it
  const below = st.lane < 2;
  const w = 340;
  // Lane 3 cards open above the road, where the group is standing, so they sit to the right of the leader instead
  const left = Math.max(80, Math.min(1480 - w, below ? st.x - w / 2 : st.x + 46));
  if (mode === 'mini') {
    return (
      // Clear of the pin row on that side of the road
      <div className="mini-tag" style={{ left: st.x, top: below ? st.y + 62 + STAGGER[st.n] : st.y - 92 - STAGGER[st.n] }}>
        <span style={{ color: tier.color }}>{tier.sign}</span> {st.name}
      </div>
    );
  }
  return (
    <div className="info-card" style={{ left, top: below ? st.y + 40 : st.y - 40 - 176, width: w, transformOrigin: `${Math.max(0, st.x - left)}px ${below ? '0%' : '100%'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <span className="tier-badge" style={{ background: tier.soft, color: tier.color }}>
          {tier.sign} {tier.label}
        </span>
        <span className="hi-end">
          <Gem size={13} /> High-end clientele
        </span>
      </div>
      <div className="card-name">{st.name}</div>
      <div className="card-meta">
        {st.type} · {st.size}
        {st.range ? ` · ${st.range}` : ''}
      </div>
      <div className="card-hero">
        <Sparkles size={15} color={tier.color} style={{ flexShrink: 0, marginTop: 2 }} />
        {st.feature}
      </div>
    </div>
  );
};

export default function SalonWalk() {
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(1);
  const [paused, setPaused] = useState(false);
  const base = useRef(performance.now());
  const pausedAt = useRef(0);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // Clock: loops the whole walk; Space pauses, R restarts
  useEffect(() => {
    if (paused) return undefined;
    let raf;
    const tick = (now) => {
      setT(((now - base.current) / 1000) % TIMELINE.loop);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const togglePause = useCallback(() => {
    setPaused((p) => {
      if (p) base.current = performance.now() - pausedAt.current * 1000;
      else pausedAt.current = t;
      return !p;
    });
  }, [t]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'f' || e.key === 'F' || e.key === 'F2') {
        e.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePause();
      } else if (e.key === 'r' || e.key === 'R') {
        base.current = performance.now();
        pausedAt.current = 0;
        setT(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePause]);

  const lead = leaderAt(t);
  const visited = STOPS.filter((st) => st.s <= lead.s + 1).length;
  const fade = t > TIMELINE.loop - 0.6 ? (TIMELINE.loop - t) / 0.6 : 1;

  return (
    <div className="viewport">
      <div className="stage" style={{ transform: `scale(${scale})` }}>
        {/* Header */}
        <div className="head">
          <div className="eyebrow">
            <i /> Selling &amp; Negotiation Skills · Live Project · Bangalore Area Mapping
          </div>
          <div className="title">
            Walking Indiranagar’s <em>Salon Mile</em>
          </div>
          <div className="sub">
            Group G1 · Aryan Raj (Captain), Nalysha, Gunnika, Raunak Arora · 8 Dec · Left of 100 Feet Road, HAL 2nd Stage (up to ~15th Main)
          </div>
        </div>

        {/* Map */}
        <svg width={1920} height={1080} className="map" style={{ opacity: fade }}>
          <defs>
            <linearGradient id="trail" x1="0" x2="1">
              <stop offset="0%" stopColor="#D4A24C" />
              <stop offset="100%" stopColor="#C97B6B" />
            </linearGradient>
          </defs>
          {/* City blocks + trees */}
          {[
            [150, 425, 1180, 140],
            [300, 655, 1060, 140],
            [150, 885, 1240, 60],
            [150, 250, 1180, 80],
          ].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx={22} fill="#F3ECE1" />
          ))}
          {[
            [1440, 300],
            [1470, 700],
            [96, 520],
            [110, 930],
            [1450, 930],
            [700, 270],
          ].map(([x, y], i) => (
            <g key={i} className="tree" style={{ animationDelay: `${-i * 0.9}s` }}>
              <circle cx={x} cy={y} r={20} fill="#B9D4B4" />
              <circle cx={x + 12} cy={y - 8} r={13} fill="#A8C9A2" />
            </g>
          ))}
          {/* Road, centre dashes, and the gold trail already walked */}
          <path d={ROUTE_D} fill="none" stroke="#E6DCCB" strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" />
          <path d={ROUTE_D} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="14 16" strokeLinecap="round" />
          <path d={ROUTE_D} fill="none" stroke="url(#trail)" strokeWidth={7} strokeLinecap="round" strokeDasharray={`${lead.s} ${TOTAL}`} />
          {/* Start / finish */}
          <g transform="translate(120 380)">
            <circle r={14} fill="#1D1B2E" />
            <text x={0} y={-26} textAnchor="middle" fontFamily="Manrope" fontWeight={800} fontSize={15} fill="#1D1B2E">START</text>
          </g>
          <g transform="translate(1400 840)">
            <line x1={0} y1={0} x2={0} y2={-46} stroke="#1D1B2E" strokeWidth={3} />
            <path d="M 0 -46 L 26 -38 L 0 -30 Z" fill={visited === 23 ? '#D4A24C' : '#C9BFAE'} />
          </g>
          {/* Outlet pins */}
          {STOPS.map((st) => {
            const passed = st.s <= lead.s + 1;
            const tier = TIER[st.tier];
            const py = st.above ? st.y - 44 : st.y + 44;
            const here = lead.stop === st.n;
            return (
              <g key={st.n}>
                <line x1={st.x} y1={st.y + (st.above ? -25 : 25)} x2={st.x} y2={py} stroke={passed ? tier.color : '#D6CCBB'} strokeWidth={2} />
                {here ? <circle className="pin-ring" cx={st.x} cy={py} r={16} fill="none" stroke={tier.color} strokeWidth={3} /> : null}
                <circle cx={st.x} cy={py} r={st.feature ? 16 : 13} fill={passed ? tier.color : '#FFFFFF'} stroke={passed ? tier.color : '#CFC4B2'} strokeWidth={2.5} className={passed ? 'pin-lit' : ''} />
                <text x={st.x} y={py + 5} textAnchor="middle" fontFamily="Manrope" fontWeight={800} fontSize={st.feature ? 13 : 12} fill={passed ? '#FFFFFF' : '#9C9180'}>
                  {st.n}
                </text>
              </g>
            );
          })}
          {/* (the walking group is drawn in its own layer above the salon tags) */}

        </svg>

        {/* Featured salons: a card while the group is there, a small tag afterwards */}
        {STOPS.filter((st) => st.feature).map((st) => {
          const at = arrivedAt(st.n);
          if (t < at) return null;
          return <InfoCard key={st.n} st={st} mode={lead.stop === st.n ? 'open' : 'mini'} />;
        })}

        {/* The group, trailing each other along the route; above the tags, below an open card */}
        <svg width={1920} height={1080} className="map walkers" style={{ opacity: fade }}>
          {MEMBERS.map((m, i) => {
            const p = pointAt(lead.s - i * 34);
            const dir = pointAt(lead.s).dir;
            return <Walker key={m.name} x={p.x} y={p.y} dir={i === 0 ? dir : p.dir} color={m.color} captain={m.captain} walking={lead.walking} phase={-i * 0.17} />;
          }).reverse()}
        </svg>

        {/* Side panel */}
        <div className="panel" style={{ top: 250 }}>
          <div className="panel-label">
            <MapPin size={15} /> Indiranagar
          </div>
          <div className="panel-text">
            One of Bengaluru’s most <b>upscale neighbourhoods</b>: high-end clientele, so <b>premium pricing is the norm</b>.
          </div>
        </div>
        <div className="panel" style={{ top: 452 }}>
          <div className="panel-label">Price levels we saw</div>
          <div className="big">
            {COUNTS.P}
            <span> of 23 premium</span>
          </div>
          <div className="tier-bar">
            {['P', 'M', 'B'].map((k) => (
              <span key={k} style={{ flex: COUNTS[k], background: TIER[k].color }} />
            ))}
          </div>
          <div className="tier-legend">
            {['P', 'M', 'B'].map((k) => (
              <span key={k}>
                <i style={{ background: TIER[k].color }} /> {TIER[k].sign} {TIER[k].label} · {COUNTS[k]}
              </span>
            ))}
          </div>
        </div>
        <div className="panel" style={{ top: 690 }}>
          <div className="panel-label">
            <UserCheck size={15} /> Who decides
          </div>
          <div className="big">
            23<span> of 23 · the manager</span>
          </div>
        </div>
        <div className="visited">
          Outlets mapped <b>{visited}</b> / 23
        </div>

        {/* Disclaimer */}
        <div className="disclaimer">
          <EyeOff size={18} style={{ flexShrink: 0 }} />
          <span>
            <b>Disclaimer:</b> many owners and managers preferred not to disclose their identities and did not consent to photos or videos, so outlets are shown as
            illustrations and no individuals are named. Observe-only visit: no selling, no cold calls.
          </span>
        </div>
        {paused ? <div className="paused">Paused · Space to resume</div> : null}
      </div>
    </div>
  );
}
