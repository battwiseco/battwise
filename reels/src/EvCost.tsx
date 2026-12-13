import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 019 — By 2023, EV battery packs cost 90% less than in 2008
// Data: US DOE Vehicle Technologies Office, Fact of the Week #1354 (5 Aug 2024) + dataset FOTW_1354_web.xlsx
// (2023 constant dollars, $/kWh of usable energy, production at scale ≥100,000 packs/year)
// 30 fps, 1045 frames = 34.8 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "019-ev-battery-cost";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// DOE estimate, 2023 $ per kWh (usable energy), rounded
const DATA: [number, number][] = [
  [2008, 1415], [2010, 1053], [2012, 589], [2014, 372], [2016, 311], [2018, 239], [2020, 199], [2022, 159], [2023, 139],
];

const Hook: React.FC = () => (
  <Stack>
    <div style={useIn(0)}><Tag>By the numbers</Tag></div>
    <div style={{ ...h1, fontSize: 112, ...useIn(3) }}>By 2023, EV batteries cost <Hl>90% less</Hl> than in 2008.</div>
    <div style={{ ...lead, color: C.muted, ...useIn(40) }}>US Department of Energy estimate</div>
  </Stack>
);

const Chart: React.FC = () => {
  const f = useCurrentFrame();
  const now = interpolate(f, [200, 240], [1415, 139], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={34}>
      <div style={useIn(0)}><Tag ghost>Battery pack cost, $ per kWh</Tag></div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 600, ...useIn(4) }}>
        {DATA.map(([y, v], i) => {
          const at = 20 + i * 18;
          const p = interpolate(f, [at, at + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const last = i === DATA.length - 1;
          return (
            <div key={y} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Sfx name="pop" at={at} volume={0.25} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 30, opacity: p, color: last ? C.lime : C.ink }}>{v.toLocaleString("en-US")}</div>
              <div style={{ width: "100%", height: 480 * (v / 1415) * p, minHeight: p > 0 ? 6 : 0, borderRadius: 12, background: last ? C.lime : i === 0 ? C.warn : C.teal, opacity: last || i === 0 ? 1 : 0.7 }} />
              <div style={{ fontSize: 28, color: C.muted }}>{`'${String(y).slice(2)}`}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24, ...useIn(195) }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: "-0.04em", color: C.lime }}>${Math.round(now)}</div>
        <div style={{ ...lead }}>per kWh<br />in 2023</div>
      </div>
      <div style={{ ...small, ...useIn(60) }}>2023 dollars, usable energy, at 100,000+ packs a year.</div>
    </Stack>
  );
};

const Pack: React.FC = () => {
  const f = useCurrentFrame();
  const then = interpolate(f, [20, 70], [0, 85], { ...clamp, easing: Easing.out(Easing.cubic) });
  const now = interpolate(f, [110, 150], [0, 8.3], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={40}>
      <div style={{ ...h2, fontSize: 80, ...useIn(0) }}>One <Hl>60 kWh</Hl> pack:</div>
      <div style={{ ...useIn(14) }}>
        <div style={{ fontSize: 40, color: C.muted }}>2008</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 170, lineHeight: 1, color: C.warn }}>≈${Math.round(then)}k<Sfx name="pop" at={70} /></div>
      </div>
      <div style={{ ...useIn(104) }}>
        <div style={{ fontSize: 40, color: C.muted }}>2023</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 170, lineHeight: 1, color: C.lime }}>≈${now.toFixed(1)}k<Sfx name="pop" at={150} /></div>
      </div>
      <div style={{ ...small, ...useIn(160) }}>60 kWh × DOE's cost per kWh. Pack cost only, not a car price.</div>
    </Stack>
  );
};

const Why: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>Why it fell</Tag></div>
    {["Better chemistry", "Better factories", "Far more batteries made"].map((t, i) => (
      <div key={t} style={{ ...h2, fontSize: 84, display: "flex", gap: 30, alignItems: "center", ...useIn(12 + i * 28) }}>
        <span style={{ color: C.bolt }}>{i + 1}</span><span>{t}</span>
        <Sfx name="pop" at={12 + i * 28} />
      </div>
    ))}
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Send this to the friend who says EV batteries <Hl>cost a fortune.</Hl></div>
    <div style={{ ...small, ...useIn(25) }}>Source: US DOE Vehicle Technologies Office, Fact of the Week #1354 (2024).</div>
  </Stack>
);

export const EvCost: React.FC = () => (
  <Frame>
    <Bed total={1045} />
    <Scene comp={COMP} line="hook" from={0} dur={188}><Hook /></Scene>
    <Scene comp={COMP} line="data" from={188} dur={316}><Chart /></Scene>
    <Scene comp={COMP} line="pack" from={504} dur={240}><Pack /></Scene>
    <Scene comp={COMP} line="why" from={744} dur={151}><Why /></Scene>
    <Scene comp={COMP} line="outro" from={895} dur={150}><Outro /></Scene>
  </Frame>
);
