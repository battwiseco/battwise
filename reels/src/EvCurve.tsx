import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 034 — Your EV's peak charging speed doesn't last: 170 kW peak, 64 kW by 80%.
// Source: U.S. EPA, "DC Fast Charging Information for Consumers" (A. Sobel, OTAQ, presentation, 30 May 2024)
//   https://www.epa.gov/system/files/documents/2024-06/mstrs-spr-mtg-dc-fast-chrg-consumer-info-2024-05-30.pdf
//   Slide 5: Volkswagen ID.4 Pro AWD (2023), 170 kW peak charge rate*, 77 kWh battery. DCFC charging curve 10%–80%:
//   178 kW peak, 93 kW mid-way, 64 kW at 80%; charge level over time: 14:00 at the mid point, 33:00 at 80%.
//   "consistent trends, such as frontloading faster charging speeds and tapering off as they approach full".
//   Slide 9: "Many current vehicles drop to extremely low rates of charge after about 80%".
//   Slide 6: route planning "will tend to charge between low – 80% where charging occurs the fastest".
// Curve points read from the EPA chart (15 points = 10% to 80% in 5% steps). Redrawn, not copied.
// 30 fps, 975 frames = 32.5 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "034-ev-charging-curve";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const KW = [172, 174, 178, 155, 140, 127, 118, 108, 93, 93, 86, 77, 68, 66, 64];

const Hook: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag>By the numbers · EV fast charging</Tag></div>
    <div style={{ ...h1, fontSize: 104, ...useIn(1) }}>Your EV's peak charging speed <Hl>doesn't last.</Hl></div>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 30, ...useIn(6) }}>
      <div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 0.9, letterSpacing: "-0.04em", color: C.lime }}>170</div>
        <div style={{ ...small, fontSize: 36 }}>kW advertised peak</div>
      </div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 110, color: C.muted, paddingBottom: 40 }}>→</div>
      <div style={useIn(40)}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 0.9, letterSpacing: "-0.04em", color: C.warn }}>64<Sfx name="pop" at={40} /></div>
        <div style={{ ...small, fontSize: 36 }}>kW at 80%</div>
      </div>
    </div>
  </Stack>
);

const Chart: React.FC = () => {
  const f = useCurrentFrame();
  const W = 920, H = 560, pl = 90, pr = 30, pt = 40, pb = 70;
  const x = (i: number) => pl + (i / (KW.length - 1)) * (W - pl - pr);
  const y = (kw: number) => pt + (1 - kw / 200) * (H - pt - pb);
  const p = interpolate(f, [20, 130], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const n = Math.max(2, Math.ceil(p * KW.length));
  const pts = KW.slice(0, n).map((k, i) => `${x(i)},${y(k)}`).join(" ");
  const lab = (i: number, at: number, txt: string, col: string, dy = -30, anchor: "middle" | "end" = "middle") => (
    <g opacity={interpolate(f, [at, at + 12], [0, 1], clamp)}>
      <circle cx={x(i)} cy={y(KW[i])} r={14} fill={col} />
      <text x={x(i)} y={y(KW[i]) + dy} fill={col} fontFamily="Space Grotesk" fontWeight={700} fontSize={40} textAnchor={anchor}>{txt}</text>
    </g>
  );
  return (
    <Stack gap={30}>
      <div style={useIn(0)}><Tag ghost>EPA example · one EV, 10% → 80%</Tag></div>
      <div style={{ ...h2, fontSize: 74, ...useIn(4) }}>Fast early, <Hl>then it slides.</Hl></div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={useIn(8)}>
        {[0, 50, 100, 150, 200].map((v) => (
          <g key={v}>
            <line x1={pl} x2={W - pr} y1={y(v)} y2={y(v)} stroke={C.line} strokeWidth={2} />
            <text x={pl - 16} y={y(v) + 10} fill={C.muted} fontSize={28} textAnchor="end" fontFamily="Inter">{v}</text>
          </g>
        ))}
        {[0, 8, 14].map((i) => (
          <text key={i} x={x(i)} y={H - 20} fill={C.muted} fontSize={30} textAnchor="middle" fontFamily="Inter">{10 + i * 5}%</text>
        ))}
        <polyline points={pts} fill="none" stroke={C.teal} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        {lab(2, 45, "178 kW", C.lime)}
        {lab(8, 95, "93 kW", C.teal)}
        {lab(14, 135, "64 kW", C.warn, -34, "end")}
        <Sfx name="pop" at={45} />
        <Sfx name="pop" at={95} />
        <Sfx name="pop" at={135} />
      </svg>
      <div style={{ ...small, fontSize: 30, ...useIn(140) }}>Charging power (kW) vs battery charge. Volkswagen ID.4 (2023), EPA slide data.</div>
    </Stack>
  );
};

const Time: React.FC = () => {
  const f = useCurrentFrame();
  const rows = [
    { t: "10% → 50%", m: 14, at: 20, col: C.teal },
    { t: "50% → 80%", m: 19, at: 75, col: C.warn },
  ];
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>Same session</Tag></div>
      <div style={{ ...h2, fontSize: 78, ...useIn(4) }}>The last 30% <Hl>takes longer</Hl> than the first 40%.</div>
      {rows.map((r) => {
        const p = interpolate(f, [r.at, r.at + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <div key={r.t} style={useIn(r.at - 8)}>
            <Sfx name="pop" at={r.at} />
            <div style={{ fontSize: 42, marginBottom: 12 }}>{r.t}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ height: 76, width: `${(r.m / 19) * 70 * p}%`, borderRadius: 16, background: r.col }} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 60, opacity: p }}>{Math.round(r.m * p)} min</div>
            </div>
          </div>
        );
      })}
    </Stack>
  );
};

const After: React.FC = () => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [40, 100], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>Past 80%</Tag></div>
      <div style={{ ...h2, fontSize: 84, ...useIn(4) }}>Many EVs drop to <Hl color={C.warn}>very low</Hl> charging rates.</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 260, ...useIn(20) }}>
        {[1, 0.92, 0.8, 0.62, 0.4].map((h, i) => (
          <div key={i} style={{ flex: 1, height: 240 * (i < 3 ? h : h * (1 - drop * 0.75)), borderRadius: 14, background: i < 3 ? C.teal : C.warn, opacity: 0.55 + i * 0.1 }} />
        ))}
      </div>
      <div style={{ ...lead, ...useIn(60) }}>The battery is nearly full, so it can't safely take as much current.</div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h1, fontSize: 96, ...useIn(0) }}>Send this to a friend planning their <Hl>first EV road trip.</Hl></div>
    <div style={{ ...h2, fontSize: 70, color: C.muted, ...useIn(30) }}>Charge to ~80%, and go. <span style={{ color: C.lime }}>170</span> → <span style={{ color: C.warn }}>64 kW.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(45) }}>Source: U.S. EPA, "DC Fast Charging Information for Consumers" (May 2024). Curves vary by car, battery temperature and charger.</div>
  </Stack>
);

export const EvCurve: React.FC = () => (
  <Frame>
    <Bed total={975} />
    <Scene comp={COMP} line="hook" from={0} dur={230}><Hook /></Scene>
    <Scene comp={COMP} line="curve" from={230} dur={205}><Chart /></Scene>
    <Scene comp={COMP} line="time" from={435} dur={180}><Time /></Scene>
    <Scene comp={COMP} line="after" from={615} dur={170}><After /></Scene>
    <Scene comp={COMP} line="outro" from={785} dur={190}><Outro /></Scene>
  </Frame>
);
