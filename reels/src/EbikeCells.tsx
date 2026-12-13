import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 015 — What's inside an e-bike battery (series vs parallel)
// Data: Battery University BU-302 (Li-ion 3.6 V nominal; series adds volts, parallel adds Ah; most e-bikes 36 V, some 48 V)
// Illustrative 10S4P pack with 3.4 Ah cells: 10 × 3.6 = 36 V; 4 × 3.4 = 13.6 Ah; 36 × 13.6 ≈ 490 Wh
// 30 fps, 919 frames = 30.6 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "015-ebike-battery-cells";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.out(Easing.cubic) };

/** 10 × rows grid of cells. `show(i)` 0–1 = visibility, `color(i)` = fill. */
const Cells: React.FC<{ rows?: number; show: (i: number) => number; color?: (i: number) => string; wired?: number; h?: number }> = ({ rows = 4, show, color, wired = 0, h = 120 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
    {Array.from({ length: rows }, (_, r) => (
      <div key={r} style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14 }}>
        <div style={{ position: "absolute", left: 20, top: h / 2 - 5, height: 10, width: `calc(${wired * 100}% - ${wired * 40}px)`, background: C.bolt, opacity: wired > 0 && show(r * 10 + 1) > 0.9 ? 1 : 0 }} />
        {Array.from({ length: 10 }, (_, c) => {
          const i = r * 10 + c;
          const s = show(i);
          return (
            <div key={c} style={{ position: "relative", height: h, opacity: s, transform: `scale(${0.6 + 0.4 * s})` }}>
              <div style={{ position: "absolute", top: 0, left: "30%", width: "40%", height: 12, borderRadius: 4, background: C.ink }} />
              <div style={{ position: "absolute", top: 10, left: 0, right: 0, bottom: 0, borderRadius: 14, background: color ? color(i) : C.teal }} />
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

const Big: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 210, lineHeight: 1, letterSpacing: "-0.04em", whiteSpace: "nowrap", color }}>{children}</div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stack gap={52}>
      <div style={useIn(0)}><Tag>How it works</Tag></div>
      <div style={{ ...h1, ...useIn(2) }}>This e-bike battery is really <Hl>40 small batteries.</Hl></div>
      <div style={{ border: `8px solid ${C.ink}`, borderRadius: 40, padding: 30, ...useIn(6) }}>
        <Cells h={96} show={(i) => interpolate(f, [14 + i * 1.6, 22 + i * 1.6], [0, 1], ease)} />
      </div>
      <Sfx name="pop" at={14} /><Sfx name="pop" at={46} /><Sfx name="pop" at={78} />
    </Stack>
  );
};

const Series: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [82, 145], [1, 10], clamp));
  return (
    <Stack gap={48}>
      <div style={useIn(0)}><Tag ghost>In a row = series</Tag></div>
      <div style={{ ...h2, ...useIn(3) }}>Volts <Hl>add up.</Hl></div>
      <div style={useIn(8)}>
        <Cells rows={1} h={190} wired={interpolate(f, [82, 145], [0, 1], clamp)} show={(i) => (i === 0 ? interpolate(f, [10, 20], [0, 1], ease) : interpolate(f, [76 + i * 7, 84 + i * 7], [0.12, 1], ease))} />
      </div>
      <div style={useIn(20)}><Big color={n === 10 ? C.lime : C.teal}>{(n * 3.6).toFixed(n === 10 ? 0 : 1)} V</Big></div>
      <div style={{ ...lead, ...useIn(24) }}>{n} {n === 1 ? "cell" : "cells"} × 3.6 V</div>
      <div style={{ ...small, ...useIn(150) }}>Most e-bikes run on 36 V, some on 48 V.</div>
      <Sfx name="pop" at={20} /><Sfx name="pop" at={145} />
    </Stack>
  );
};

const Parallel: React.FC = () => {
  const f = useCurrentFrame();
  const at = (r: number) => [0, 22, 38, 54][r];
  const rows = [0, 1, 2, 3].filter((r) => f >= at(r) + 6).length || 1;
  return (
    <Stack gap={44}>
      <div style={useIn(0)}><Tag ghost>Side by side = parallel</Tag></div>
      <div style={{ ...h2, ...useIn(3) }}>Amp-hours <Hl>add up.</Hl></div>
      <Cells wired={1} show={(i) => { const r = Math.floor(i / 10); return r === 0 ? 1 : interpolate(f, [at(r), at(r) + 12], [0.1, 1], ease); }} />
      <div style={useIn(6)}><Big color={rows === 4 ? C.lime : C.teal}>{(rows * 3.4).toFixed(1)} Ah</Big></div>
      <div style={{ ...lead, ...useIn(10) }}>{rows} × 3.4 Ah, still 36 V</div>
      {[1, 2, 3].map((r) => <Sfx key={r} name="pop" at={at(r)} />)}
    </Stack>
  );
};

const Energy: React.FC = () => {
  const f = useCurrentFrame();
  const wh = interpolate(f, [52, 85], [0, 490], ease);
  return (
    <Stack gap={50}>
      <div style={useIn(0)}><Tag ghost>The number that matters</Tag></div>
      <div style={{ ...h2, fontSize: 92, whiteSpace: "nowrap", ...useIn(5) }}>36 V × 13.6 Ah</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 220, lineHeight: 1, letterSpacing: "-0.04em", whiteSpace: "nowrap", color: C.lime, ...useIn(48) }}>≈{Math.round(wh)} Wh</div>
      <div style={{ ...lead, ...useIn(80) }}>The real energy in the pack. Compare this, not just volts.</div>
      <div style={{ ...small, ...useIn(90) }}>On a label: 10S4P = 10 in series, 4 in parallel.</div>
      <Sfx name="pop" at={85} />
    </Stack>
  );
};

const WEAK = 23;
const Weak: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 0.88 + 0.12 * Math.sin(f / 5);
  return (
    <Stack gap={50}>
      <div style={useIn(0)}><Tag ghost>The catch</Tag></div>
      <div style={{ ...h2, fontSize: 96, ...useIn(3) }}>Only as strong as its <Hl color={C.warn}>weakest cell.</Hl></div>
      <Cells show={(i) => (i === WEAK ? (f > 30 ? pulse : 1) : interpolate(f, [30, 50], [1, 0.4], clamp))} color={(i) => (i === WEAK && f > 30 ? C.warn : C.teal)} />
      <div style={{ ...lead, ...useIn(58) }}>That's why packs use matched cells, and a BMS watches them.</div>
      <Sfx name="stamp" at={30} volume={0.35} />
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={44}>
    <div style={{ ...h1, ...useIn(0) }}>Send this to a friend who <Hl>rides an e-bike.</Hl></div>
    <div style={{ ...small, ...useIn(15) }}>Source: Battery University, BU-302 "Series and Parallel Battery Configurations". Example pack (10S4P, 3.4 Ah cells) is illustrative, not a specific product.</div>
  </Stack>
);

export const EbikeCells: React.FC = () => (
  <Frame>
    <Bed total={919} />
    <Scene comp={COMP} line="hook" from={0} dur={129}><Hook /></Scene>
    <Scene comp={COMP} line="series" from={129} dur={211}><Series /></Scene>
    <Scene comp={COMP} line="parallel" from={340} dur={190}><Parallel /></Scene>
    <Scene comp={COMP} line="energy" from={530} dur={155}><Energy /></Scene>
    <Scene comp={COMP} line="weak" from={685} dur={124}><Weak /></Scene>
    <Scene comp={COMP} line="outro" from={809} dur={110}><Outro /></Scene>
  </Frame>
);
