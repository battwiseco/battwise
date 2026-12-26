import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 029 — A normal wall outlet adds about 5 miles of EV range per hour.
// Data: U.S. DOE Alternative Fuels Data Center, "Electric Vehicle Charging Stations"
//       https://afdc.energy.gov/fuels/electricity-stations
//       AC Level 1 (120 V): ~5 miles of range per 1 hour of charging (assumes 1.9 kW); can easily provide charging for most drivers' needs
//       AC Level 2 (240 V / 208 V): ~25 miles of range per 1 hour of charging (2.9–19.2 kW)
//       DC fast: ~100 to 200+ miles of range per 30 minutes of charging (up to 500 kW; varies by vehicle and state of charge)
// Arithmetic: 10 h × ~5 mi/h ≈ 50 miles. Per 30 min: L1 ≈ 2.5 mi, L2 ≈ 12.5 mi, DC 100–200+ mi.
// 30 fps, 895 frames = 29.8 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "029-ev-wall-outlet";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Big: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = C.lime, size = 300 }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 0.9, letterSpacing: "-0.05em", color }}>{children}</div>
);

const Hook: React.FC = () => (
  <Stack gap={36}>
    <div style={useIn(0)}><Tag>EV charging · by the numbers</Tag></div>
    <div style={{ ...h1, fontSize: 100, ...useIn(2) }}>A normal wall outlet adds</div>
    <div style={useIn(8)}><Big>5 miles<Sfx name="pop" at={10} /></Big></div>
    <div style={{ ...h2, fontSize: 80, ...useIn(16) }}>of EV range <Hl>per hour.</Hl></div>
    <div style={{ ...small, ...useIn(40) }}>About 8 km. US 120 V outlet (Level 1).</div>
  </Stack>
);

// Range added in 30 minutes of charging (AFDC): L1 ≈ 2.5 mi, L2 ≈ 12.5 mi, DC fast 100–200+ mi (bar drawn at 150 with range label)
const ROWS = [
  { label: "Level 1 · wall outlet, 120 V", v: 2.5, txt: "≈ 2.5 mi", color: C.warn, at: 20 },
  { label: "Level 2 · home charger, 240 V", v: 12.5, txt: "≈ 12.5 mi", color: C.bolt, at: 95 },
  { label: "DC fast charger", v: 150, txt: "100–200+ mi", color: C.teal, at: 200 },
];

const Levels: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stack gap={46}>
      <div style={useIn(0)}><Tag ghost>Range added in 30 minutes</Tag></div>
      {ROWS.map((r) => {
        const p = interpolate(f, [r.at, r.at + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <div key={r.label} style={useIn(r.at - 8)}>
            <Sfx name="pop" at={r.at} />
            <div style={{ fontSize: 40, marginBottom: 14 }}>{r.label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ height: 80, width: `${Math.max(1.5, (r.v / 150) * 60) * p}%`, borderRadius: 16, background: r.color }} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 60, opacity: p, whiteSpace: "nowrap" }}>{r.txt}</div>
            </div>
          </div>
        );
      })}
      <div style={{ ...small, ...useIn(260) }}>US DOE estimates. Real speed varies by car, charger and battery level.</div>
    </Stack>
  );
};

const Night: React.FC = () => {
  const f = useCurrentFrame();
  const h = Math.round(interpolate(f, [20, 110], [0, 10], clamp));
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>Overnight on a wall outlet</Tag></div>
      <div style={{ ...h2, ...useIn(4) }}>{h} hours plugged in</div>
      <div style={useIn(100)}><Big size={260}>≈ 50 mi<Sfx name="pop" at={112} /></Big></div>
      <div style={{ ...lead, ...useIn(130) }}>About 80 km. Enough for <Hl>most drivers' needs,</Hl> says the US DOE.</div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h1, fontSize: 92, ...useIn(0) }}>Send this to the friend who thinks an EV needs a <Hl>fast charger at home.</Hl></div>
    <div style={{ ...h2, fontSize: 70, color: C.muted, ...useIn(30) }}>A normal outlet: <span style={{ color: C.lime }}>about 5 miles per hour.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(50) }}>Source: U.S. DOE, Alternative Fuels Data Center, "Electric Vehicle Charging Stations".</div>
  </Stack>
);

export const EvOutlet: React.FC = () => (
  <Frame>
    <Bed total={895} />
    <Scene comp={COMP} line="hook" from={0} dur={163}><Hook /></Scene>
    <Scene comp={COMP} line="levels" from={163} dur={336}><Levels /></Scene>
    <Scene comp={COMP} line="night" from={499} dur={237}><Night /></Scene>
    <Scene comp={COMP} line="outro" from={736} dur={159}><Outro /></Scene>
  </Frame>
);
