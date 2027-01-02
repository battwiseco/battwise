import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 036 — Can a power station run your space heater all night? Myth.
// Sources:
//   U.S. Office of Congressional Workplace Rights (OCWR), "Fast Facts: Portable Space Heaters"
//     https://ocwr.gov/wp-content/uploads/Fast-Facts_Portable-Space-Heaters.pdf  ("Average electric space heaters range from
//     400–1,500 watts"; high-wattage appliances; plug directly into a wall outlet, not an extension cord or power strip; never leave unattended)
//   Jackery FAQ, "How can I estimate the runtime of my portable power station?" (updated 11 Nov 2026)
//     https://www.jackery.com/blogs/jackery-faqs/how-can-i-estimate-the-runtime-of-my-portable-power-station
//     (Runtime h = Wh x 0.8 / device W; approximate; works best for steady loads such as laptops, fans, phone chargers)
//   Math: 1,000 Wh x 0.8 / 1,500 W = 0.53 h = 32 min. 1,000 Wh x 0.8 / 60 W = 13.3 h.
// 30 fps, 840 frames = 28.0 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "036-power-station-heater";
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

/** Battery gauge draining from `from` to `to` between frames a..b */
const Gauge: React.FC<{ a: number; b: number; from?: number; to?: number; color?: string }> = ({ a, b, from = 1, to = 0, color = C.lime }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [a, b], [from, to], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 760, height: 150, border: `8px solid ${C.ink}`, borderRadius: 28, padding: 10, boxSizing: "border-box" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 16, background: v < 0.2 ? C.warn : color }} />
      </div>
      <div style={{ width: 22, height: 60, background: C.ink, borderRadius: 6 }} />
    </div>
  );
};

const Hook: React.FC = () => (
  <Stack gap={44}>
    <div style={useIn(0)}><Tag>Myth or fact? · power station</Tag></div>
    <div style={{ ...h1, fontSize: 104, ...useIn(1) }}>A <Hl>1,000 Wh</Hl> power station runs a space heater <Hl>all night.</Hl></div>
    <div style={{ ...lead, color: C.muted, ...useIn(12) }}>Winter blackout plan, or myth?</div>
  </Stack>
);

const Myth: React.FC = () => (
  <Stack gap={44}>
    <Stamp at={4} />
    <div style={{ ...h2, fontSize: 88, ...useIn(30) }}>Space heaters pull up to <Hl color={C.warn}>1,500 W.</Hl></div>
    <div style={{ ...lead, ...useIn(60) }}>That's one of the hungriest things you can plug in.</div>
    <div style={{ ...small, ...useIn(80) }}>Typical range 400–1,500 W (U.S. OCWR).</div>
  </Stack>
);

const Math_: React.FC = () => {
  const f = useCurrentFrame();
  const mins = Math.round(interpolate(f, [40, 150], [0, 32], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>The math</Tag></div>
      <div style={{ ...h2, fontSize: 64, ...useIn(4) }}>1,000 Wh × 0.8 ÷ 1,500 W</div>
      <div style={useIn(20)}><Gauge a={40} b={150} /></div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 20, ...useIn(30) }}>
        <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.warn }}>≈{mins}</span>
        <span style={{ ...h2, fontSize: 80 }}>minutes</span>
        <Sfx name="pop" at={150} />
      </div>
      <div style={{ ...small, fontSize: 30, ...useIn(60) }}>× 0.8 = conversion losses, per the maker's runtime rule of thumb.</div>
    </Stack>
  );
};

const Instead: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [30, 120], [0, 13], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>Where it shines</Tag></div>
      <div style={{ ...h2, fontSize: 80, ...useIn(4) }}>Same station, <Hl>60 W laptop:</Hl></div>
      <div style={useIn(20)}><Gauge a={30} b={160} from={1} to={0.75} /></div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 20, ...useIn(30) }}>
        <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.lime }}>≈{Math.round(h)}</span>
        <span style={{ ...h2, fontSize: 80 }}>hours</span>
        <Sfx name="pop" at={120} />
      </div>
      <div style={{ ...lead, fontSize: 44, ...useIn(90) }}>Phones, lights, Wi-Fi, laptops: small, steady loads.</div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h1, fontSize: 96, ...useIn(0) }}>Send this to the friend who bought a power station <Hl>for the next storm.</Hl></div>
    <div style={{ ...h2, fontSize: 66, color: C.muted, ...useIn(25) }}>Space heater all night on 1,000 Wh? <span style={{ color: C.warn }}>Myth.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(40) }}>Sources: U.S. OCWR, "Portable Space Heaters" fact sheet; Jackery runtime FAQ (Nov 2026).</div>
  </Stack>
);

export const PowerHeater: React.FC = () => (
  <Frame>
    <Bed total={840} />
    <Scene comp={COMP} line="hook" from={0} dur={160}><Hook /></Scene>
    <Scene comp={COMP} line="myth" from={160} dur={165}><Myth /></Scene>
    <Scene comp={COMP} line="math" from={325} dur={190}><Math_ /></Scene>
    <Scene comp={COMP} line="instead" from={515} dur={170}><Instead /></Scene>
    <Scene comp={COMP} line="outro" from={685} dur={155}><Outro /></Scene>
  </Frame>
);
