import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 016 — Can old lithium batteries go in the trash?
// Data: US EPA (2021), lithium-ion battery fires in waste management and recycling: 240+ fires, 64 facilities, 2013–2020
// 30 fps, 871 frames = 29 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "016-battery-trash-myth";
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

/** Battery dropping into a bin */
const Bin: React.FC = () => {
  const f = useCurrentFrame();
  const y = interpolate(f, [12, 55], [-150, 150], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <svg viewBox="0 -170 400 490" width={330} height={404} style={{ alignSelf: "center" }}>
      <g transform={`translate(200 ${y}) rotate(${y / 10})`}>
        <rect x="-34" y="-56" width="68" height="112" rx="12" fill={C.teal} />
        <rect x="-14" y="-70" width="28" height="16" rx="5" fill={C.teal} />
        <polygon points="6,-32 -16,8 -2,8 -8,34 18,-8 2,-8" fill={C.bolt} />
      </g>
      <path d="M70 60 H330 L306 305 Q304 315 294 315 H106 Q96 315 94 305 Z" fill="#12384F" stroke={C.ink} strokeWidth="10" strokeLinejoin="round" />
      <path d="M50 60 H350" stroke={C.ink} strokeWidth="16" strokeLinecap="round" />
      {[150, 200, 250].map((x) => <path key={x} d={`M${x} 110 V270`} stroke={C.muted} strokeWidth="9" strokeLinecap="round" />)}
    </svg>
  );
};

const Hook: React.FC = () => (
  <Stack gap={36}>
    <div style={useIn(0)}><Tag>Myth or fact?</Tag></div>
    <div style={{ ...h1, fontSize: 108, ...useIn(2) }}>Old phone batteries can go <Hl color={C.warn}>in the trash.</Hl></div>
    <Bin />
    <Stamp at={108} />
  </Stack>
);

const Fires: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [20, 80], [0, 240], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Stack gap={36}>
      <div style={useIn(0)}><Tag ghost>US EPA, 2013–2020</Tag></div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 320, lineHeight: 1, letterSpacing: "-0.04em", color: C.warn, ...useIn(8) }}>{n}{n >= 240 ? "+" : ""}<Sfx name="pop" at={80} /></div>
      <div style={{ ...h2, fontSize: 80, ...useIn(50) }}>fires at waste facilities, caused by <Hl>lithium-ion batteries</Hl></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(16, 1fr)", gap: 14, ...useIn(90) }}>
        {Array.from({ length: 64 }, (_, i) => (
          <div key={i} style={{ height: 40, borderRadius: 8, background: C.warn, opacity: interpolate(f, [95 + i, 103 + i], [0.12, 0.95], clamp) }} />
        ))}
      </div>
      <div style={{ ...lead, ...useIn(95) }}><b>64</b> facilities affected</div>
    </Stack>
  );
};

const Gadgets: React.FC = () => (
  <Stack gap={48}>
    <div style={{ ...h2, ...useIn(0) }}>Mostly from <Hl>small gadgets:</Hl></div>
    {["Phones", "Tablets", "Laptops"].map((t, i) => {
      const at = 48 + i * 20;
      return (
        <div key={t} style={{ ...h2, fontSize: 100, display: "flex", gap: 34, alignItems: "center", ...useIn(at) }}>
          <span style={{ width: 26, height: 72, borderRadius: 13, background: C.warn }} />{t}<Sfx name="pop" at={at} />
        </div>
      );
    })}
    <div style={{ ...small, ...useIn(60) }}>Also hoverboards and e-cigarettes (US EPA).</div>
  </Stack>
);

const Steps: React.FC = () => (
  <Stack gap={54}>
    <div style={useIn(0)}><Tag ghost>Do this instead</Tag></div>
    {([["Tape", "the terminals", 14], ["Bag", "each battery separately", 62], ["Drop off", "at an electronics recycler", 118]] as [string, string, number][]).map(([a, b, at], i) => (
      <div key={a} style={{ display: "flex", gap: 36, alignItems: "center", ...useIn(at) }}>
        <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 130, lineHeight: 1, width: 90, color: C.bolt }}>{i + 1}</span>
        <div><div style={{ ...h2, fontSize: 100 }}><Hl>{a}</Hl></div><div style={{ ...lead, fontSize: 52 }}>{b}</div></div>
        <Sfx name="pop" at={at} />
      </div>
    ))}
    <div style={{ ...small, ...useIn(140) }}>Or a household hazardous waste drop-off. Not the recycling bin either.</div>
  </Stack>
);

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, fontSize: 104, ...useIn(0) }}>Send this to the friend with a <Hl>drawer full of old phones.</Hl></div>
    <div style={{ ...small, ...useIn(20) }}>Source: US EPA, used lithium-ion battery guidance and "An Analysis of Lithium-ion Battery Fires in Waste Management and Recycling" (2021).</div>
  </Stack>
);

export const BatteryTrash: React.FC = () => (
  <Frame>
    <Bed total={871} />
    <Scene comp={COMP} line="hook" from={0} dur={145}><Hook /></Scene>
    <Scene comp={COMP} line="fires" from={145} dur={249}><Fires /></Scene>
    <Scene comp={COMP} line="gadgets" from={394} dur={140}><Gadgets /></Scene>
    <Scene comp={COMP} line="steps" from={534} dur={211}><Steps /></Scene>
    <Scene comp={COMP} line="outro" from={745} dur={126}><Outro /></Scene>
  </Frame>
);
