import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 026 — Can you pack a power bank in your checked bag? Myth.
// Data: FAA PackSafe "Lithium Batteries" (spare lithium batteries incl. power banks: carry-on only; remove from gate-checked bags;
//       ≤100 Wh per battery; 101–160 Wh with airline approval; flight crews trained for lithium battery fires in the cabin;
//       many airlines stricter); FAA blog "On the Case: Preventing Lithium Battery Hazards" (record 89 verified incidents
//       involving smoke, fire or extreme heat on passenger and cargo aircraft in 2024)
// 30 fps, 1021 frames = 34.0 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "026-power-bank-checked-bag";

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
  <Stack gap={44}>
    <div style={useIn(0)}><Tag>Myth or fact?</Tag></div>
    <div style={{ ...h1, fontSize: 112, ...useIn(2) }}>Power bank in your <Hl>checked bag?</Hl></div>
    <div style={{ ...lead, ...useIn(10) }}>
      <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 90, color: C.warn }}>89</span>{" "}
      battery smoke &amp; fire incidents on planes in one year (FAA).
    </div>
  </Stack>
);

const Rule: React.FC = () => (
  <Stack gap={44}>
    <Stamp at={4} />
    <div style={{ ...h2, fontSize: 92, ...useIn(30) }}>Power banks go in your <Hl>carry-on only.</Hl></div>
    <div style={{ ...lead, ...useIn(60) }}>Same for spare lithium batteries.</div>
    <div style={{ ...lead, color: C.bolt, ...useIn(150) }}>Bag checked at the gate? <b>Take them out first.</b><Sfx name="pop" at={150} /></div>
  </Stack>
);

const Why: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [130, 190], [0, 89], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>Why the cabin</Tag></div>
      <div style={{ ...h2, ...useIn(4) }}>In the cabin, <Hl>trained crew</Hl> can deal with a battery fire.</div>
      <div style={useIn(125)}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 260, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.warn }}>{n}<Sfx name="pop" at={190} /></div>
        <div style={{ ...lead }}>verified smoke, fire or extreme-heat incidents on planes in 2024. A record.</div>
      </div>
      <div style={{ ...small, ...useIn(200) }}>FAA count, passenger and cargo aircraft.</div>
    </Stack>
  );
};

const Limit: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>The size limit (FAA)</Tag></div>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, lineHeight: 1, letterSpacing: "-0.04em", color: C.lime, ...useIn(8) }}>≤100 Wh<Sfx name="pop" at={10} /></div>
    <div style={{ ...lead, ...useIn(30) }}>per battery is allowed. <b>101–160 Wh</b> needs airline approval.</div>
    <div style={{ ...lead, color: C.bolt, ...useIn(80) }}>Many airlines add their own limits. Check yours.</div>
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Send this to the friend <Hl>flying home</Hl> after the holidays.</div>
    <div style={{ ...h2, fontSize: 72, color: C.muted, ...useIn(25) }}>Power bank in the checked bag? <span style={{ color: C.warn }}>No.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(45) }}>Sources: FAA PackSafe, "Lithium Batteries" · FAA, "On the Case: Preventing Lithium Battery Hazards".</div>
  </Stack>
);

export const PowerBankFlight: React.FC = () => (
  <Frame>
    <Bed total={1021} />
    <Scene comp={COMP} line="hook" from={0} dur={138}><Hook /></Scene>
    <Scene comp={COMP} line="rule" from={138} dur={280}><Rule /></Scene>
    <Scene comp={COMP} line="why" from={418} dur={299}><Why /></Scene>
    <Scene comp={COMP} line="limit" from={717} dur={167}><Limit /></Scene>
    <Scene comp={COMP} line="outro" from={884} dur={137}><Outro /></Scene>
  </Frame>
);
