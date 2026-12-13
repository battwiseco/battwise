import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, grad, h1, h2, lead, small, useIn } from "./brand";

// 014 — How long can one home battery run your house?
// Data: US EIA (10,791 kWh per residential customer, 2022); Tesla Powerwall 3 spec (13.5 kWh, 11.5 kW continuous)
// 13.5 kWh ÷ (10,791 ÷ 8,760 h = 1.23 kW) ≈ 11 h; 13.5 ÷ 11.5 ≈ 1.2 h
// 30 fps, 820 frames = 27.3 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "014-home-battery-hours";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Battery outline filled to `level` (0–1). */
const Battery: React.FC<{ level: number; color?: string; height?: number; children?: React.ReactNode }> = ({ level, color, height = 230, children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ position: "relative", flex: 1, height, borderRadius: 44, border: `10px solid ${C.ink}`, padding: 14 }}>
      <div style={{ width: `${Math.max(0, level) * 100}%`, height: "100%", borderRadius: 24, background: color ?? grad }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 700, fontSize: 92 }}>{children}</div>
    </div>
    <div style={{ width: 24, height: height * 0.4, borderRadius: 12, background: C.ink }} />
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const level = interpolate(f, [20, 125], [1, 0.06], clamp);
  return (
    <Stack gap={56}>
      <div style={useIn(0)}><Tag>By the numbers</Tag></div>
      <div style={{ ...h1, ...useIn(2) }}>One home battery runs your house for <Hl>≈{"\u00a0"}11{"\u00a0"}hours.</Hl></div>
      <div style={useIn(8)}><Battery level={level} /></div>
      <div style={{ ...lead, color: C.muted, ...useIn(20) }}>Average US home, average use</div>
    </Stack>
  );
};

const Line: React.FC<{ at: number; label: string; value: string; color: string }> = ({ at, label, value, color }) => (
  <div style={useIn(at)}>
    <div style={{ fontSize: 42, color: C.muted }}>{label}</div>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 116, lineHeight: 1.1, whiteSpace: "nowrap", letterSpacing: "-0.03em", color }}>{value}</div>
    <Sfx name="pop" at={at} />
  </div>
);

const MathScene: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [170, 205], [0, 11 / 24], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Stack gap={44}>
      <Line at={8} label="The battery stores" value="13.5 kWh" color={C.teal} />
      <Line at={85} label="The average US home uses" value="≈ 30 kWh a day" color={C.bolt} />
      <div style={useIn(160)}>
        <div style={{ position: "relative", height: 130, borderRadius: 26, overflow: "hidden", border: `4px solid ${C.line}`, background: "rgba(234,248,243,.06)" }}>
          <div style={{ width: `${p * 100}%`, height: "100%", background: C.teal, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", color: C.bg0, fontFamily: HEAD, fontWeight: 700, fontSize: 60, whiteSpace: "nowrap" }}>≈ 11 h</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, color: C.muted, marginTop: 14 }}><span>0 h</span><span>12 h</span><span>24 h</span></div>
        <Sfx name="pop" at={200} />
      </div>
      <div style={{ ...small, ...useIn(30) }}>US EIA, 2022: 10,791 kWh a year. Example battery: Tesla Powerwall 3 spec.</div>
    </Stack>
  );
};

const Flat: React.FC = () => {
  const f = useCurrentFrame();
  const level = interpolate(f, [12, 95], [1, 0], clamp);
  return (
    <Stack gap={50}>
      <div style={useIn(0)}><Tag ghost>Everything on at once</Tag></div>
      <div style={{ ...h2, ...useIn(3) }}>Flat out at <Hl color={C.warn}>11.5 kW:</Hl></div>
      <div style={useIn(6)}><Battery level={level} color={C.warn}>{level < 0.02 ? "EMPTY" : ""}</Battery></div>
      <div style={{ ...h2, fontSize: 96, ...useIn(60) }}>Gone in just over <span style={{ color: C.warn }}>1{"\u00a0"}hour.</span></div>
    </Stack>
  );
};

const Stretch: React.FC = () => (
  <Stack gap={44}>
    <div style={useIn(0)}><Tag ghost>In a power cut</Tag></div>
    <div style={{ ...h2, ...useIn(4) }}>Run less, <Hl>last longer.</Hl></div>
    <div style={{ ...lead, color: C.muted, ...useIn(72) }}>These drain it fastest:</div>
    {["Heating", "Air conditioning", "Oven"].map((t, i) => {
      const at = 82 + i * 20;
      return (
        <div key={t} style={{ ...h2, fontSize: 76, display: "flex", gap: 30, alignItems: "center", ...useIn(at) }}>
          <span style={{ color: C.warn }}>×</span><span>{t}</span><Sfx name="pop" at={at} />
        </div>
      );
    })}
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 104, ...useIn(0) }}>Send this to a friend who's <Hl>shopping for a home battery.</Hl></div>
    <div style={{ ...small, ...useIn(20) }}>Sources: US EIA, average home electricity use (2022). Tesla, Powerwall 3 specifications. 13.5 kWh ÷ 1.23 kW average draw ≈ 11 h.</div>
  </Stack>
);

export const HomeBattery: React.FC = () => (
  <Frame>
    <Bed total={820} />
    <Scene comp={COMP} line="hook" from={0} dur={141}><Hook /></Scene>
    <Scene comp={COMP} line="math" from={141} dur={240}><MathScene /></Scene>
    <Scene comp={COMP} line="flat" from={381} dur={128}><Flat /></Scene>
    <Scene comp={COMP} line="stretch" from={509} dur={186}><Stretch /></Scene>
    <Scene comp={COMP} line="outro" from={695} dur={125}><Outro /></Scene>
  </Frame>
);
