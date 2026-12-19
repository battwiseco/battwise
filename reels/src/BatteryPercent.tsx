import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 025 — How does your phone know its battery percentage? (how it works)
// Data: Battery University BU-903 "How to Measure State-of-charge"
//   - smartphones "may show a 100 percent charge when the battery is only 90 percent charged"
//   - voltage method: cell materials and temperature affect voltage; charge/discharge (load) disturbs the reading
//   - coulomb counting: measures charge in and out; losses and self-discharge make it drift, needs calibration
//   - modern fuel gauges use a "learn" function based on the previous discharge
// 30 fps, 1005 frames = 33.5 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "025-battery-percentage";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Phone-style battery icon with a fill level (0–1) and a big label. */
const Cell: React.FC<{ level: number; label: string; color?: string }> = ({ level, label, color = C.teal }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
    <div style={{ position: "relative", width: 420, height: 200, border: `10px solid ${C.ink}`, borderRadius: 40, padding: 14 }}>
      <div style={{ height: "100%", width: `${Math.max(0, Math.min(1, level)) * 100}%`, borderRadius: 22, background: color }} />
      <div style={{ position: "absolute", right: -34, top: 60, width: 22, height: 60, borderRadius: 8, background: C.ink }} />
    </div>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 120, letterSpacing: "-0.04em" }}>{label}</div>
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  // shows "100%", then the bar drops to the real 90% and the label flips
  const drop = interpolate(f, [55, 85], [1, 0.9], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const real = f >= 70;
  return (
    <Stack gap={50}>
      <div style={useIn(0)}><Tag>How it works</Tag></div>
      <div style={{ ...h1, fontSize: 110, ...useIn(2) }}>Your phone's <Hl>100%</Hl> might really be <span style={{ color: C.warn }}>90%.</span></div>
      <div style={useIn(10)}>
        <Cell level={drop} label={real ? "90%" : "100%"} color={real ? C.warn : C.teal} />
        <Sfx name="pop" at={70} />
      </div>
      <div style={{ ...lead, color: C.muted, ...useIn(90) }}>Here's how it guesses.</div>
    </Stack>
  );
};

const Volt: React.FC = () => {
  const f = useCurrentFrame();
  // needle: settles near "full", then wobbles under load and sinks in the cold
  const base = interpolate(f, [20, 70], [-60, 50], { ...clamp, easing: Easing.out(Easing.cubic) });
  const wobble = f > 120 ? Math.sin(f / 3) * 14 : 0;
  const cold = interpolate(f, [170, 210], [0, -35], clamp);
  const angle = base + wobble + cold;
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>Method 1 · Voltage</Tag></div>
      <div style={{ ...h2, ...useIn(4) }}>Full cell = <Hl>higher voltage.</Hl></div>
      <div style={{ position: "relative", width: 640, height: 340, alignSelf: "center", ...useIn(12) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "320px 320px 0 0", border: `14px solid ${C.line}`, borderBottom: "none" }} />
        <div style={{ position: "absolute", left: 10, bottom: 0, fontSize: 36, color: C.muted }}>Empty</div>
        <div style={{ position: "absolute", right: 10, bottom: 0, fontSize: 36, color: C.muted }}>Full</div>
        <div style={{ position: "absolute", left: 316, bottom: 0, width: 10, height: 290, background: C.bolt, borderRadius: 6, transformOrigin: "50% 100%", transform: `rotate(${angle}deg)` }} />
        <div style={{ position: "absolute", left: 296, bottom: -20, width: 50, height: 50, borderRadius: "50%", background: C.bolt }} />
      </div>
      <div style={{ display: "flex", gap: 24, ...useIn(120) }}>
        <span style={{ ...lead, fontSize: 46, color: C.warn }}>Load shifts it.</span>
        <span style={{ ...lead, fontSize: 46, color: C.warn, ...useIn(170) }}>Cold shifts it.</span>
        <Sfx name="pop" at={120} /><Sfx name="pop" at={170} />
      </div>
    </Stack>
  );
};

const Count: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [20, 150], [0, 2950], clamp));
  const err = interpolate(f, [100, 190], [0, 1], clamp);
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>Method 2 · Counting</Tag></div>
      <div style={{ ...h2, ...useIn(4) }}>A chip counts charge <Hl>in and out.</Hl></div>
      <div style={{ display: "flex", gap: 30, ...useIn(14) }}>
        {[
          { t: "IN", c: C.teal, v: n },
          { t: "OUT", c: C.bolt, v: Math.floor(n * 0.62) },
        ].map((b) => (
          <div key={b.t} style={{ flex: 1, border: `4px solid ${b.c}`, borderRadius: 32, padding: "28px 30px" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: b.c, letterSpacing: "0.1em" }}>{b.t}</div>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 96, letterSpacing: "-0.03em" }}>{b.v.toLocaleString("en-US")}</div>
            <div style={{ ...small }}>mAh</div>
          </div>
        ))}
      </div>
      <div style={{ ...lead, color: C.warn, opacity: err }}>Tiny errors add up over time.<Sfx name="pop" at={110} /></div>
    </Stack>
  );
};

const Learn: React.FC = () => {
  const f = useCurrentFrame();
  const fix = interpolate(f, [60, 110], [0.9, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={50}>
      <div style={useIn(0)}><Tag ghost>The fix</Tag></div>
      <div style={{ ...h2, ...useIn(4) }}>It <Hl>learns</Hl> from every discharge.</div>
      <div style={useIn(20)}>
        <Cell level={fix} label={`${Math.round(fix * 100)}%`} color={fix > 0.97 ? C.teal : C.bolt} />
      </div>
      <div style={{ ...lead, ...useIn(110) }}>That's why your percentage can suddenly <b>jump.</b><Sfx name="pop" at={112} /></div>
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 96, ...useIn(0) }}>Send this to whoever trusts their <Hl>battery %</Hl> too much.</div>
    <div style={{ ...h2, fontSize: 70, color: C.muted, ...useIn(30) }}>Is your 100% <span style={{ color: C.warn }}>really 100?</span></div>
    <div style={{ ...small, fontSize: 30, ...useIn(50) }}>Source: Battery University, BU-903 "How to Measure State-of-charge".</div>
  </Stack>
);

export const BatteryPercent: React.FC = () => (
  <Frame>
    <Bed total={1005} />
    <Scene comp={COMP} line="hook" from={0} dur={162}><Hook /></Scene>
    <Scene comp={COMP} line="volt" from={162} dur={255}><Volt /></Scene>
    <Scene comp={COMP} line="count" from={417} dur={223}><Count /></Scene>
    <Scene comp={COMP} line="learn" from={640} dur={207}><Learn /></Scene>
    <Scene comp={COMP} line="outro" from={847} dur={158}><Outro /></Scene>
  </Frame>
);
