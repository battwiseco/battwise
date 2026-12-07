import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 009 — How fast do EV batteries really wear out?
// Data: Geotab EV battery health study, press release 13 Jan 2026 (22,700+ EVs, 21 makes/models)
// 30 fps, 1015 frames = 33.8 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "009-ev-battery-wear";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Hook: React.FC = () => (
  <Stack>
    <div style={useIn(0)}><Tag>By the numbers</Tag></div>
    <div style={{ ...h1, ...useIn(3) }}>How fast do EV batteries <Hl>really wear out?</Hl></div>
  </Stack>
);

const Data: React.FC = () => {
  const f = useCurrentFrame();
  const v = interpolate(f, [70, 120], [0, 2.3], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>Real-world data</Tag></div>
      <div style={{ ...h2, fontSize: 80, ...useIn(4) }}>22,700+ EVs. 21 makes and models.</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 260, lineHeight: 1, letterSpacing: "-0.04em", color: C.teal, ...useIn(60) }}>
        {v.toFixed(1)}%<Sfx name="pop" at={70} />
      </div>
      <div style={{ ...lead, ...useIn(90) }}>average capacity lost <b>per year.</b></div>
    </Stack>
  );
};

const Years: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stack gap={36}>
      <div style={{ ...h2, fontSize: 76, ...useIn(0) }}>Battery health, <Hl>year by year</Hl></div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 520, ...useIn(6) }}>
        {Array.from({ length: 9 }, (_, y) => {
          const at = 12 + y * 7;
          const p = interpolate(f, [at, at + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const soh = 100 - 2.3 * y;
          return (
            <div key={y} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 28, opacity: p }}>{Math.round(soh)}</div>
              <div style={{ width: "100%", height: 430 * (soh / 100) * p, borderRadius: 12, background: y === 8 ? C.lime : C.teal, opacity: y === 8 ? 1 : 0.55 + y * 0.04 }} />
              <div style={{ fontSize: 28, color: C.muted }}>{y === 0 ? "New" : `Y${y}`}</div>
            </div>
          );
        })}
      </div>
      <div style={{ ...small, ...useIn(80) }}>% of original capacity, straight-line at 2.3%/year. Real batteries don't fade perfectly evenly.</div>
    </Stack>
  );
};

const BARS = [
  { name: "Mostly DC fast charging (>100 kW)", rate: 3.0, color: C.warn, label: "up to 3.0%" },
  { name: "Mostly AC / slower charging", rate: 1.5, color: C.teal, label: "~1.5%" },
];

const Charge: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>Biggest factor</Tag></div>
      <div style={{ ...h2, fontSize: 80, ...useIn(4) }}>How you <Hl>charge it.</Hl></div>
      {BARS.map((b, i) => {
        const at = 60 + i * 70;
        const p = interpolate(f, [at, at + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <div key={b.name} style={useIn(at - 8)}>
            <Sfx name="pop" at={at} />
            <div style={{ fontSize: 38, marginBottom: 12 }}>{b.name}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ height: 70, width: `${(b.rate / 3.0) * 72 * p}%`, borderRadius: 16, background: b.color }} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 52, opacity: p }}>{b.label}</div>
            </div>
          </div>
        );
      })}
      <div style={{ ...small, ...useIn(200) }}>Capacity lost per year.</div>
    </Stack>
  );
};

const Heat: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>Smaller factor</Tag></div>
    <div style={{ ...h2, ...useIn(4) }}>Hot climate: <Hl color={C.warn}>+0.4%</Hl> a year.</div>
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Charge <Hl>slower</Hl> when you can.</div>
    <div style={{ ...lead, ...useIn(20) }}>And don't let it sit at full or empty for long.</div>
    <div style={{ ...small, ...useIn(30) }}>Source: Geotab EV battery health study (Jan 2026).</div>
  </Stack>
);

export const EvWear: React.FC = () => (
  <Frame>
    <Bed total={1015} />
    <Scene comp={COMP} line="hook" from={0} dur={105}><Hook /></Scene>
    <Scene comp={COMP} line="data" from={105} dur={210}><Data /></Scene>
    <Scene comp={COMP} line="years" from={315} dur={145}><Years /></Scene>
    <Scene comp={COMP} line="charge" from={460} dur={280}><Charge /></Scene>
    <Scene comp={COMP} line="heat" from={740} dur={105}><Heat /></Scene>
    <Scene comp={COMP} line="outro" from={845} dur={170}><Outro /></Scene>
  </Frame>
);
