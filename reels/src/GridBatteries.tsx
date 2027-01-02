import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 035 — How grid batteries work: they soak up midday solar and send it back after sunset.
// Sources:
//   U.S. EIA, Today in Energy (7 Aug 2026), "Battery storage capacity averaged 70% growth over the last three years"
//     https://www.eia.gov/todayinenergy/detail.php?id=67925  (43.6 GW operational end of 2025; +8.3 GW in H1 2026 -> nearly 52 GW;
//     54 GW more planned over the next 2.5 years; 70% average annual growth over three years; utility-scale)
//   U.S. EIA, Today in Energy (16 Jun 2026), "Solar generation in CAISO surpassed natural gas in the first five months of 2026"
//     https://www.eia.gov/todayinenergy/detail.php?id=67784  (batteries charge when solar exceeds grid needs midday and supply
//     power in the evening and early morning; battery discharge Jan–May 2026 tripled vs same period 2024; CAISO battery capacity +79% to 16 GW)
// 30 fps, 880 frames = 29.3 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "035-grid-batteries";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Day diagram: sun on an arc, a battery, and a house. `t` 0..1 = morning..night, `charge` 0..1 fill, `flow` direction. */
const Day: React.FC<{ t: number; charge: number; flow: "in" | "out" }> = ({ t, charge, flow }) => {
  const f = useCurrentFrame();
  const W = 920, H = 620;
  const ang = Math.PI * (1 - t);
  const sx = 460 + Math.cos(ang) * 340, sy = 330 - Math.sin(ang) * 260;
  const sunUp = t < 0.85;
  const dash = flow === "in" ? -f * 4 : f * 4;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <path d="M 120 330 A 340 260 0 0 1 800 330" fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="10 14" />
      <circle cx={sx} cy={sy} r={52} fill={C.bolt} opacity={sunUp ? 1 : 0.15} />
      <line x1={40} x2={880} y1={360} y2={360} stroke={C.line} strokeWidth={4} />
      {/* solar panel */}
      <g transform="translate(110,400)">
        <polygon points="0,110 60,0 240,0 180,110" fill="#1F6E9C" stroke={C.ink} strokeWidth={4} />
        <line x1={120} y1={0} x2={60} y2={110} stroke={C.ink} strokeWidth={3} opacity={0.5} />
        <line x1={30} y1={55} x2={210} y2={55} stroke={C.ink} strokeWidth={3} opacity={0.5} />
        <text x={120} y={160} fill={C.muted} fontSize={30} textAnchor="middle" fontFamily="Inter">solar</text>
      </g>
      {/* battery */}
      <g transform="translate(400,380)">
        <rect x={0} y={0} width={150} height={190} rx={18} fill="none" stroke={C.ink} strokeWidth={6} />
        <rect x={50} y={-18} width={50} height={18} rx={4} fill={C.ink} />
        <rect x={12} y={12 + 166 * (1 - charge)} width={126} height={166 * charge} rx={10} fill={charge > 0.25 ? C.lime : C.warn} />
        <text x={75} y={235} fill={C.muted} fontSize={30} textAnchor="middle" fontFamily="Inter">battery</text>
      </g>
      {/* house */}
      <g transform="translate(680,400)">
        <polygon points="0,60 80,0 160,60" fill={C.ink} />
        <rect x={15} y={60} width={130} height={110} fill={C.ink} />
        <rect x={60} y={100} width={40} height={70} fill={C.bg0} />
        <rect x={25} y={80} width={28} height={28} fill={!sunUp ? C.bolt : C.bg0} />
        <rect x={107} y={80} width={28} height={28} fill={!sunUp ? C.bolt : C.bg0} />
        <text x={80} y={215} fill={C.muted} fontSize={30} textAnchor="middle" fontFamily="Inter">homes</text>
      </g>
      {/* power flow */}
      {flow === "in" ? (
        <line x1={330} y1={470} x2={395} y2={470} stroke={C.lime} strokeWidth={10} strokeDasharray="16 14" strokeDashoffset={dash} />
      ) : (
        <line x1={555} y1={470} x2={675} y2={470} stroke={C.lime} strokeWidth={10} strokeDasharray="16 14" strokeDashoffset={dash} />
      )}
    </svg>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const n = interpolate(f, [4, 40], [0, 52], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={36}>
      <div style={useIn(0)}><Tag>How it works · grid batteries</Tag></div>
      <div style={useIn(1)}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 260, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.lime }}>{Math.round(n)} GW<Sfx name="pop" at={40} /></div>
      </div>
      <div style={{ ...h2, fontSize: 80, ...useIn(8) }}>of batteries on the US grid. <Hl>What do they do all day?</Hl></div>
      <div style={{ ...small, fontSize: 30, ...useIn(30) }}>Nearly 52 GW by mid-2026: utility-scale, nameplate capacity (U.S. EIA).</div>
    </Stack>
  );
};

const Noon: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 180], [0.3, 0.55], clamp);
  const charge = interpolate(f, [20, 170], [0.15, 0.95], clamp);
  return (
    <Stack gap={30}>
      <div style={useIn(0)}><Tag ghost>Midday</Tag></div>
      <div style={{ ...h2, fontSize: 76, ...useIn(4) }}>Too much solar? <Hl>Batteries soak it up.</Hl></div>
      <div style={useIn(8)}><Day t={t} charge={charge} flow="in" /></div>
    </Stack>
  );
};

const Evening: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 60], [0.7, 0.95], clamp);
  const charge = interpolate(f, [30, 150], [0.95, 0.2], clamp);
  return (
    <Stack gap={30}>
      <div style={useIn(0)}><Tag ghost>Evening &amp; early morning</Tag></div>
      <div style={{ ...h2, fontSize: 76, ...useIn(4) }}>Sun's down. <Hl>They send it back.</Hl></div>
      <div style={useIn(8)}><Day t={t} charge={charge} flow="out" /></div>
    </Stack>
  );
};

const California: React.FC = () => {
  const f = useCurrentFrame();
  const n = interpolate(f, [15, 60], [1, 3], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>California grid (CAISO)</Tag></div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 300, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.teal, ...useIn(6) }}>
        {n.toFixed(1)}×<Sfx name="pop" at={60} />
      </div>
      <div style={{ ...lead, ...useIn(20) }}>battery output, Jan–May 2026 vs Jan–May 2024.</div>
      <div style={{ ...h2, fontSize: 60, ...useIn(80) }}>US plan: <Hl>+54 GW more</Hl> by the end of 2028.</div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Send this to the friend who says <Hl>solar is useless at night.</Hl></div>
    <div style={{ ...h2, fontSize: 70, color: C.muted, ...useIn(25) }}><span style={{ color: C.lime }}>52 GW</span> of batteries say otherwise.</div>
    <div style={{ ...small, fontSize: 30, ...useIn(40) }}>Sources: U.S. EIA, Today in Energy (16 Jun 2026; 7 Aug 2026).</div>
  </Stack>
);

export const GridBatteries: React.FC = () => (
  <Frame>
    <Bed total={880} />
    <Scene comp={COMP} line="hook" from={0} dur={205}><Hook /></Scene>
    <Scene comp={COMP} line="noon" from={205} dur={190}><Noon /></Scene>
    <Scene comp={COMP} line="evening" from={395} dur={160}><Evening /></Scene>
    <Scene comp={COMP} line="california" from={555} dur={175}><California /></Scene>
    <Scene comp={COMP} line="outro" from={730} dur={150}><Outro /></Scene>
  </Frame>
);
