import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 011 — Does a charger left in the wall waste a lot of electricity?
// Data: US DOE Level VI external power supply standard, 10 CFR 430.32(w) (no-load ≤ 0.100 W up to 49 W, ≤ 0.210 W for 49–250 W)
// 30 fps, 950 frames = 31.7 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "011-charger-plugged-in";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Stamp: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 180 } });
  return (
    <div style={{
      alignSelf: "flex-start", fontFamily: HEAD, fontWeight: 700, fontSize: 150, letterSpacing: "0.04em", color: C.warn,
      border: `12px solid ${C.warn}`, borderRadius: 32, padding: "4px 44px 14px",
      opacity: Math.min(1, s * 1.5), transform: `rotate(-5deg) scale(${interpolate(s, [0, 1], [1.8, 1])})`,
    }}>MYTH<Sfx name="stamp" at={at} /></div>
  );
};

const Hook: React.FC = () => (
  <Stack>
    <div style={useIn(0)}><Tag>Myth or fact?</Tag></div>
    <div style={{ ...h1, fontSize: 104, ...useIn(3) }}>A charger left in the wall <Hl color={C.warn}>wastes a lot</Hl> of power.</div>
    <Stamp at={142} />
  </Stack>
);

const Limit: React.FC = () => {
  const f = useCurrentFrame();
  const v = interpolate(f, [40, 90], [5, 0.1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>The legal limit (US)</Tag></div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 260, lineHeight: 1, letterSpacing: "-0.04em", color: C.teal, ...useIn(30) }}>
        {v.toFixed(1)} W<Sfx name="pop" at={90} />
      </div>
      <div style={{ ...lead, ...useIn(60) }}>max a phone charger may draw <b>with nothing connected.</b></div>
      <div style={{ ...small, ...useIn(110) }}>DOE Level VI: 0.100 W for chargers up to 49 W, 0.210 W for bigger ones like laptop bricks.</div>
    </Stack>
  );
};

const Year: React.FC = () => {
  const f = useCurrentFrame();
  const days = interpolate(f, [100, 150], [0, 4], { ...clamp });
  return (
    <Stack gap={44}>
      <div style={{ ...h2, fontSize: 80, ...useIn(0) }}>Plugged in <Hl>all year:</Hl></div>
      <div style={{ ...lead, fontSize: 56, ...useIn(15) }}>0.1 W × 8,760 h = <b style={{ color: C.lime }}>0.88 kWh</b></div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, ...useIn(95) }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, lineHeight: 1, color: C.bolt }}>≈{Math.round(days)}</div>
        <div style={{ ...lead }}>days of a<br />10 W LED bulb</div>
        <Sfx name="pop" at={100} />
      </div>
    </Stack>
  );
};

const But: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>When to unplug it</Tag></div>
    {["It's damaged: frayed cable, cracked case", "It gets hot with nothing connected", "It's a cheap, no-name charger"].map((t, i) => (
      <div key={t} style={{ ...lead, display: "flex", gap: 24, alignItems: "flex-start", ...useIn(25 + i * 35) }}>
        <span style={{ fontFamily: HEAD, fontWeight: 700, color: C.warn }}>{i + 1}</span><span>{t}</span>
        <Sfx name="pop" at={25 + i * 35} />
      </div>
    ))}
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Send this to the one who <Hl>unplugs everything.</Hl></div>
    <div style={{ ...small, ...useIn(25) }}>Source: US DOE energy conservation standards for external power supplies, 10 CFR 430.32(w).</div>
  </Stack>
);

export const ChargerIdle: React.FC = () => (
  <Frame>
    <Bed total={950} />
    <Scene comp={COMP} line="hook" from={0} dur={175}><Hook /></Scene>
    <Scene comp={COMP} line="limit" from={175} dur={225}><Limit /></Scene>
    <Scene comp={COMP} line="year" from={400} dur={225}><Year /></Scene>
    <Scene comp={COMP} line="but" from={625} dur={190}><But /></Scene>
    <Scene comp={COMP} line="outro" from={815} dur={135}><Outro /></Scene>
  </Frame>
);
