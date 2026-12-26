import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 030 — How a solid-state battery works (and the catch).
// Source: Battery University, BU-212 "Future Batteries" https://batteryuniversity.com/article/bu-212-future-batteries
//   "Solid-state technology replaces graphite with pure lithium and substitutes the liquid electrolyte soaked in a porous
//    separator with a solid polymer or a ceramic separator."
//   "Solid-state batteries promise to store twice the energy compared to regular Li-ion"
//   "Solid-state batteries tend to have high internal impedance, have poor low-temperature performance and are subject to dendrite growth."
//   "no clear market dominance and winning technology can be observed yet"
// 30 fps, 888 frames = 29.6 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "030-solid-state-battery";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Simple cell diagram: anode | electrolyte/separator | cathode, with lithium ions drifting across. */
const Cell: React.FC<{ solid: number; ions?: boolean; dendrite?: number }> = ({ solid, ions = true, dendrite = 0 }) => {
  const f = useCurrentFrame();
  const anodeCol = solid > 0.5 ? "#C9D6DF" : "#3A4650";
  const W = 920, H = 520;
  const midX = 330, midW = 260;
  const dots = Array.from({ length: 9 }, (_, i) => {
    const t = ((f * 0.9 + i * 37) % 240) / 240; // 0..1 across the electrolyte
    const x = 250 + t * 430;
    const y = 80 + ((i * 53) % 360);
    return <circle key={i} cx={x} cy={y} r={14} fill={C.lime} opacity={ions ? 0.9 : 0} />;
  });
  // dendrite spikes growing from the anode into the separator
  const spikes = [140, 260, 380].map((y, i) => {
    const len = dendrite * (90 + i * 30);
    return <polyline key={y} points={`${midX},${y} ${midX + len * 0.4},${y - 14} ${midX + len * 0.7},${y + 10} ${midX + len},${y - 6}`}
      fill="none" stroke={C.warn} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />;
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {/* anode */}
      <rect x={70} y={20} width={260} height={480} rx={24} fill={anodeCol} />
      {/* electrolyte / separator: liquid (blue, wavy fill) -> solid (teal, hatched) */}
      <rect x={midX} y={20} width={midW} height={480} fill="#1F6E9C" opacity={1 - solid} />
      <rect x={midX} y={20} width={midW} height={480} fill={C.teal} opacity={solid * 0.85} />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={midX} y1={40 + i * 60} x2={midX + midW} y2={40 + i * 60 + 40} stroke={C.bg0} strokeWidth={6} opacity={solid * 0.5} />
      ))}
      {/* cathode */}
      <rect x={590} y={20} width={260} height={480} rx={24} fill={C.bolt} opacity={0.9} />
      {dots}
      {spikes}
    </svg>
  );
};

const Labels: React.FC<{ a: string; m: string; c: string; at?: number; mColor?: string; aColor?: string }> = ({ a, m, c, at = 0, mColor, aColor }) => (
  <div style={{ display: "flex", width: 920, justifyContent: "space-between", textAlign: "center", fontFamily: HEAD, fontWeight: 700, fontSize: 36, ...useIn(at) }}>
    <div style={{ width: 260, marginLeft: 70, color: aColor }}>{a}</div>
    <div style={{ width: 260, color: mColor }}>{m}</div>
    <div style={{ width: 260 }}>{c}</div>
  </div>
);

const Hook: React.FC = () => (
  <Stack gap={36}>
    <div style={useIn(0)}><Tag>How it works · solid-state battery</Tag></div>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 340, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.lime, ...useIn(4) }}>2×<Sfx name="pop" at={6} /></div>
    <div style={{ ...h1, fontSize: 96, ...useIn(10) }}>the energy of regular <Hl>lithium-ion?</Hl></div>
    <div style={{ ...lead, color: C.muted, ...useIn(40) }}>That's the promise. Here's how.</div>
  </Stack>
);

const Today: React.FC = () => (
  <Stack gap={34}>
    <div style={useIn(0)}><Tag ghost>Today's lithium-ion cell</Tag></div>
    <div style={useIn(6)}><Cell solid={0} /></div>
    <Labels a="Graphite" m="Liquid electrolyte" c="Cathode" at={20} />
    <div style={{ ...small, ...useIn(60) }}>Lithium ions (green) move through the liquid soaked into a thin porous separator.</div>
  </Stack>
);

const Swap: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [40, 90], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <Stack gap={34}>
      <div style={useIn(0)}><Tag ghost>Solid-state swaps two parts</Tag></div>
      <div style={useIn(4)}><Cell solid={s} /><Sfx name="pop" at={60} /></div>
      <Labels a={s > 0.5 ? "Lithium metal" : "Graphite"} m={s > 0.5 ? "Solid ceramic / polymer" : "Liquid electrolyte"} c="Cathode"
        aColor={s > 0.5 ? C.lime : undefined} mColor={s > 0.5 ? C.lime : undefined} />
      <div style={{ ...h2, fontSize: 70, ...useIn(100) }}>The promise: <Hl>twice the energy.</Hl></div>
    </Stack>
  );
};

const Catch: React.FC = () => {
  const f = useCurrentFrame();
  const d = interpolate(f, [30, 110], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={34}>
      <div style={useIn(0)}><Tag ghost>The catch</Tag></div>
      <div style={useIn(4)}><Cell solid={1} dendrite={d} /><Sfx name="pop" at={40} /></div>
      <div style={{ ...h2, fontSize: 72, ...useIn(20) }}><span style={{ color: C.warn }}>Dendrites:</span> metal spikes can still grow.</div>
      <div style={{ ...lead, ...useIn(110) }}>They also tend to struggle in the cold. No clear winning design yet.</div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h1, fontSize: 92, ...useIn(0) }}>Send this to the friend waiting for <Hl>solid-state</Hl> before buying an EV.</div>
    <div style={{ ...h2, fontSize: 72, color: C.muted, ...useIn(30) }}>The promise: <span style={{ color: C.lime }}>2× the energy.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(50) }}>Source: Battery University, BU-212 "Future Batteries".</div>
  </Stack>
);

export const SolidState: React.FC = () => (
  <Frame>
    <Bed total={888} />
    <Scene comp={COMP} line="hook" from={0} dur={143}><Hook /></Scene>
    <Scene comp={COMP} line="today" from={143} dur={181}><Today /></Scene>
    <Scene comp={COMP} line="swap" from={324} dur={205}><Swap /></Scene>
    <Scene comp={COMP} line="catch" from={529} dur={201}><Catch /></Scene>
    <Scene comp={COMP} line="outro" from={730} dur={158}><Outro /></Scene>
  </Frame>
);
