import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 024 — What does a full e-bike charge cost? About 9 cents.
// Data: Bosch eBike Systems PowerTube specs (PowerTube 500 = 500 Wh, PowerTube 800 = 800 Wh);
//       U.S. EIA Electric Power Monthly Table 5.6.A (US residential average, Sept 2026: 18.17 cents/kWh)
// Arithmetic: 0.5 kWh × 18.17 ¢ = 9.1 ¢; 0.8 kWh × 18.17 ¢ = 14.5 ¢ (battery energy only, charger losses not included)
// 30 fps, 795 frames = 26.5 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "024-ebike-charge-cost";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Big: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = C.lime, size = 300 }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 0.9, letterSpacing: "-0.05em", color }}>{children}</div>
);

const Hook: React.FC = () => (
  <Stack gap={36}>
    <div style={useIn(0)}><Tag>E-bike battery · by the numbers</Tag></div>
    <div style={{ ...h1, fontSize: 104, ...useIn(2) }}>A full e-bike charge costs</div>
    <div style={useIn(8)}><Big>9¢<Sfx name="pop" at={10} /></Big></div>
    <div style={{ ...lead, color: C.muted, ...useIn(40) }}>Here's the math.</div>
  </Stack>
);

const Math1: React.FC = () => {
  const rows = [
    { t: "500 Wh", s: "battery (e.g. Bosch PowerTube 500)", at: 10 },
    { t: "= 0.5 kWh", s: "half a kilowatt-hour", at: 70 },
    { t: "× 18.2¢", s: "US average price per kWh (EIA, Sept 2026)", at: 130 },
    { t: "≈ 9¢", s: "for a full charge", at: 205, hl: true },
  ];
  return (
    <Stack gap={34}>
      <div style={useIn(0)}><Tag ghost>The math</Tag></div>
      {rows.map((r) => (
        <div key={r.t} style={useIn(r.at)}>
          <Sfx name="pop" at={r.at} />
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: r.hl ? 150 : 110, lineHeight: 1, letterSpacing: "-0.03em" }}>
            {r.hl ? <Hl>{r.t}</Hl> : r.t}
          </div>
          <div style={{ ...small, fontSize: 36 }}>{r.s}</div>
        </div>
      ))}
    </Stack>
  );
};

const BARS = [
  { label: "500 Wh battery", c: 9.1, color: C.teal },
  { label: "800 Wh battery", c: 14.5, color: C.bolt },
];

const BigBattery: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>One full charge, US average price</Tag></div>
      <div style={{ ...h2, ...useIn(4) }}>Even a big battery is <Hl>about 15¢.</Hl></div>
      {BARS.map((b, i) => {
        const at = 30 + i * 60;
        const p = interpolate(f, [at, at + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <div key={b.label} style={useIn(at - 8)}>
            <Sfx name="pop" at={at} />
            <div style={{ fontSize: 40, marginBottom: 12 }}>{b.label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ height: 80, width: `${(b.c / 14.5) * 66 * p}%`, borderRadius: 16, background: b.color }} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, opacity: p }}>{(b.c * p).toFixed(1)}¢</div>
            </div>
          </div>
        );
      })}
      <div style={{ ...small, ...useIn(140) }}>Energy stored in the battery. The charger loses a little extra on top. Your local price may differ.</div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h1, fontSize: 96, ...useIn(0) }}>Send this to the friend who fears the <Hl>power bill.</Hl></div>
    <div style={{ ...h2, fontSize: 72, color: C.muted, ...useIn(30) }}>A full charge: <span style={{ color: C.lime }}>about 9¢.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(50) }}>Sources: Bosch eBike Systems, PowerTube specs · U.S. EIA, Electric Power Monthly, Table 5.6.A.</div>
  </Stack>
);

export const EbikeCost: React.FC = () => (
  <Frame>
    <Bed total={795} />
    <Scene comp={COMP} line="hook" from={0} dur={144}><Hook /></Scene>
    <Scene comp={COMP} line="math" from={144} dur={279}><Math1 /></Scene>
    <Scene comp={COMP} line="big" from={423} dur={223}><BigBattery /></Scene>
    <Scene comp={COMP} line="outro" from={646} dur={149}><Outro /></Scene>
  </Frame>
);
