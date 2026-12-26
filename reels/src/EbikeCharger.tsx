import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 031 — If a charger fits your e-bike, is it safe? Myth.
// Source: U.S. CPSC news release 24-355 (5 Sep 2024), "CPSC Urges Consumers to Not Buy or Use 'Universal' Chargers with
//   Micromobility Products Due to Fire Hazard": universal chargers may fit but still be incompatible; each battery has specific
//   charging needs; incompatible charger can cause the battery to ignite; 156 reports of fire and thermal incidents involving
//   universal chargers, 1 Jan 2023 – 16 May 2024; use only the charger provided, or a replacement tested and approved for your device;
//   unplug when the charge cycle is complete; never charge while sleeping.
// 30 fps, 930 frames = 31.0 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "031-ebike-charger-myth";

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
    <div style={useIn(0)}><Tag>Myth or fact? · e-bike battery</Tag></div>
    <div style={{ ...h1, fontSize: 108, ...useIn(2) }}>If the charger fits your e-bike, <Hl>it's safe.</Hl></div>
    <div style={{ ...lead, ...useIn(10) }}>
      <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 90, color: C.warn }}>156</span>{" "}
      fire reports say otherwise.
    </div>
  </Stack>
);

const Myth: React.FC = () => (
  <Stack gap={44}>
    <Stamp at={4} />
    <div style={{ ...h2, fontSize: 90, ...useIn(30) }}>"Universal" chargers can fit and still be <Hl>wrong for your battery.</Hl></div>
    <div style={{ ...lead, ...useIn(90) }}>Each battery has its own charging needs. A mismatch can make it catch fire.</div>
    <div style={{ ...small, ...useIn(110) }}>U.S. Consumer Product Safety Commission (CPSC)</div>
  </Stack>
);

const Count: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [20, 90], [0, 156], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <Stack gap={40}>
      <div style={useIn(0)}><Tag ghost>Reports to the CPSC</Tag></div>
      <div style={useIn(10)}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 300, lineHeight: 0.9, letterSpacing: "-0.05em", color: C.warn }}>{n}<Sfx name="pop" at={90} /></div>
        <div style={{ ...lead }}>fire and overheating incidents involving "universal" chargers.</div>
      </div>
      <div style={{ ...h2, fontSize: 64, ...useIn(110) }}>Jan 2023 to May 2024. <Hl>Under 18 months.</Hl></div>
    </Stack>
  );
};

const Do: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag ghost>Do this instead</Tag></div>
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 34 }}>
      {[
        { t: "Use the charger that came with it, or one the maker approves.", at: 6 },
        { t: "Unplug when it's done charging.", at: 70 },
        { t: "Never charge while you sleep.", at: 110 },
      ].map((r, i) => (
        <li key={r.t} style={{ display: "flex", gap: 26, alignItems: "flex-start", ...useIn(r.at) }}>
          <Sfx name="pop" at={r.at} />
          <span style={{ flex: "0 0 auto", width: 76, height: 76, borderRadius: 38, background: C.lime, color: C.bg0, fontFamily: HEAD, fontWeight: 700, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
          <span style={{ ...lead, fontSize: 54 }}>{r.t}</span>
        </li>
      ))}
    </ul>
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 100, ...useIn(0) }}>Send this to the e-bike rider who <Hl>lost their charger.</Hl></div>
    <div style={{ ...h2, fontSize: 72, color: C.muted, ...useIn(25) }}>If it fits, it's safe? <span style={{ color: C.warn }}>Myth.</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(45) }}>Source: U.S. CPSC, release 24-355, "CPSC Urges Consumers to Not Buy or Use 'Universal' Chargers with Micromobility Products" (Sep 2024).</div>
  </Stack>
);

export const EbikeCharger: React.FC = () => (
  <Frame>
    <Bed total={930} />
    <Scene comp={COMP} line="hook" from={0} dur={149}><Hook /></Scene>
    <Scene comp={COMP} line="myth" from={149} dur={224}><Myth /></Scene>
    <Scene comp={COMP} line="number" from={373} dur={240}><Count /></Scene>
    <Scene comp={COMP} line="do" from={613} dur={192}><Do /></Scene>
    <Scene comp={COMP} line="outro" from={805} dur={125}><Outro /></Scene>
  </Frame>
);
