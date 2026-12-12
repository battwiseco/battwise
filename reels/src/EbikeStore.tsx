import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 021 — Should you store your e-bike battery fully charged over winter? Myth.
// Data: Battery University BU-808 Table 3 (estimated recoverable capacity after 1 year of storage: 25 °C → 96% at 40% charge, 80% at 100% charge);
//       Bosch eBike Systems, "12 questions about your eBike battery" (store at 30–60%, 0–20 °C dry, remove from bike, ventilated room with smoke detector)
// 30 fps, 1018 frames = 33.9 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "021-ebike-winter-storage";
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
    <div style={{ ...h1, fontSize: 104, ...useIn(3) }}>Store your e-bike battery at <Hl color={C.warn}>100%</Hl> over winter.</div>
    <Stamp at={140} />
  </Stack>
);

const BARS = [
  { label: "Stored at 40%", v: 96, color: C.teal },
  { label: "Stored at 100%", v: 80, color: C.warn },
];

const Data: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>After 1 year at 25 °C (77 °F)</Tag></div>
      <div style={{ ...h2, fontSize: 80, ...useIn(4) }}>Sitting full <Hl>ages it faster.</Hl></div>
      {BARS.map((b, i) => {
        const at = 120 + i * 90;
        const p = interpolate(f, [at, at + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <div key={b.label} style={useIn(at - 8)}>
            <Sfx name="pop" at={at} />
            <div style={{ fontSize: 40, marginBottom: 12 }}>{b.label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ height: 80, width: `${b.v * 0.68 * p}%`, borderRadius: 16, background: b.color }} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, opacity: p }}>{Math.round(b.v * p)}%</div>
            </div>
          </div>
        );
      })}
      <div style={{ ...small, ...useIn(220) }}>Capacity left. Battery University estimates for common Li-ion; not every battery behaves the same.</div>
    </Stack>
  );
};

const Bosch: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>What Bosch recommends</Tag></div>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, lineHeight: 1, letterSpacing: "-0.04em", color: C.lime, ...useIn(10) }}>30–60%<Sfx name="pop" at={14} /></div>
    <div style={{ ...lead, ...useIn(60) }}>charge, stored at <b>0–20 °C</b> (32–68 °F) in a dry place.</div>
  </Stack>
);

const Where: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>Where to keep it</Tag></div>
    {["Take it off the bike", "Keep it dry", "Ventilated room with a smoke detector"].map((t, i) => (
      <div key={t} style={{ ...lead, fontSize: 56, display: "flex", gap: 24, alignItems: "flex-start", ...useIn(10 + i * 28) }}>
        <span style={{ fontFamily: HEAD, fontWeight: 700, color: C.bolt }}>{i + 1}</span><span>{t}</span>
        <Sfx name="pop" at={10 + i * 28} />
      </div>
    ))}
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Send this to an e-bike rider <Hl>before winter.</Hl></div>
    <div style={{ ...small, ...useIn(25) }}>Sources: Battery University BU-808 · Bosch eBike Systems, "12 questions about your eBike battery".</div>
  </Stack>
);

export const EbikeStore: React.FC = () => (
  <Frame>
    <Bed total={1018} />
    <Scene comp={COMP} line="hook" from={0} dur={170}><Hook /></Scene>
    <Scene comp={COMP} line="data" from={170} dur={357}><Data /></Scene>
    <Scene comp={COMP} line="bosch" from={527} dur={195}><Bosch /></Scene>
    <Scene comp={COMP} line="where" from={722} dur={155}><Where /></Scene>
    <Scene comp={COMP} line="outro" from={877} dur={141}><Outro /></Scene>
  </Frame>
);
