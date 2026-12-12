import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Bed, C, Frame, HEAD, Hl, Scene, Sfx, Stack, Tag, h1, h2, lead, small, useIn } from "./brand";

// 020 — How wireless charging works (and where the power goes)
// Data: Battery University BU-412 "Charging without Wires" (inductive transfer 75–80% efficient, handshake, heat);
//       Apple Support 108377 "How to wirelessly charge your iPhone" (magnetic induction, center it, thick cases, may limit charging above 80% when warm)
// 30 fps, 986 frames = 32.9 s, voice + sound (tools/voice.py, tools/sfx.py)

const COMP = "020-wireless-charging";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Side view: charging pad at the bottom, phone above. */
const Diagram: React.FC<{ phone: boolean; field: number; flow: boolean; heat?: number; phoneAt?: number }> = ({ phone, field, flow, heat = 0, phoneAt = 0 }) => {
  const f = useCurrentFrame();
  const ph = phone ? interpolate(f, [phoneAt, phoneAt + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const W = 920, H = 560;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {/* field lines */}
      {[0, 1, 2].map((k) => {
        const t = ((f / 40 + k / 3) % 1);
        return (
          <ellipse key={k} cx={W / 2} cy={420} rx={120 + t * 260} ry={30 + t * 150} fill="none"
            stroke={C.teal} strokeWidth={5} opacity={field * (1 - t) * 0.8} />
        );
      })}
      {/* heat glow */}
      <ellipse cx={W / 2} cy={330} rx={360} ry={150} fill={C.warn} opacity={heat * (0.18 + 0.06 * Math.sin(f / 6))} />
      {/* pad */}
      <rect x={210} y={430} width={500} height={70} rx={35} fill="#1B3346" stroke={C.line} strokeWidth={3} />
      <text x={W / 2} y={540} textAnchor="middle" fontFamily={HEAD} fontSize={30} fill={C.muted}>charging pad</text>
      {/* pad coil */}
      {[0, 1, 2].map((k) => (
        <ellipse key={k} cx={W / 2} cy={452} rx={150 - k * 35} ry={12 - k * 3} fill="none" stroke={C.bolt} strokeWidth={6} />
      ))}
      {/* phone */}
      <g opacity={ph} transform={`translate(0 ${(1 - ph) * -60})`}>
        <rect x={170} y={300} width={580} height={70} rx={24} fill="#22465F" stroke={C.ink} strokeWidth={3} />
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx={W / 2} cy={350} rx={150 - k * 35} ry={10 - k * 3} fill="none" stroke={C.lime} strokeWidth={6} />
        ))}
        <text x={770} y={346} textAnchor="start" fontFamily={HEAD} fontSize={30} fill={C.muted}>phone</text>
        {/* battery */}
        <rect x={360} y={120} width={200} height={110} rx={18} fill="none" stroke={C.ink} strokeWidth={5} />
        <rect x={560} y={155} width={16} height={40} rx={5} fill={C.ink} />
        <rect x={372} y={132} width={176 * (flow ? interpolate((f % 120), [0, 110], [0.2, 1], clamp) : 0.2)} height={86} rx={10} fill={C.lime} />
        {flow ? [0, 1, 2].map((k) => {
          const t = ((f / 30 + k / 3) % 1);
          return <circle key={k} cx={W / 2} cy={300 - t * 60} r={10} fill={C.bolt} opacity={1 - t} />;
        }) : null}
      </g>
    </svg>
  );
};

const Hook: React.FC = () => (
  <Stack gap={40}>
    <div style={useIn(0)}><Tag>How it works</Tag></div>
    <div style={{ ...h1, fontSize: 104, ...useIn(3) }}>A basic wireless charger can lose <Hl color={C.warn}>25%</Hl> of its power as heat.</div>
    <div style={{ ...lead, color: C.muted, ...useIn(40) }}>Here's where it goes ↓</div>
  </Stack>
);

const Coil: React.FC = () => {
  const f = useCurrentFrame();
  const field = interpolate(f, [30, 60], [0, 1], clamp);
  return (
    <Stack gap={30}>
      <div style={useIn(0)}><Tag ghost>Step 1 · The pad</Tag></div>
      <div style={{ ...h2, fontSize: 76, ...useIn(4) }}>A coil makes a <Hl>changing magnetic field.</Hl></div>
      <div style={useIn(10)}><Diagram phone={false} field={field} flow={false} /></div>
      <Sfx name="pop" at={30} />
    </Stack>
  );
};

const Phone: React.FC = () => (
  <Stack gap={30}>
    <div style={useIn(0)}><Tag ghost>Step 2 · The phone</Tag></div>
    <div style={{ ...h2, fontSize: 76, ...useIn(4) }}>A second coil <Hl>catches it</Hl> and charges the battery.</div>
    <div style={useIn(0)}><Diagram phone field={1} flow phoneAt={15} /></div>
    <Sfx name="pop" at={35} />
  </Stack>
);

const Talk: React.FC = () => (
  <Stack gap={36}>
    <div style={useIn(0)}><Tag ghost>Step 3 · The handshake</Tag></div>
    <div style={{ ...h2, fontSize: 80, ...useIn(4) }}>No phone, <Hl>no power.</Hl></div>
    {[
      { who: "Phone", t: "I'm a Qi device.", c: C.lime, at: 25, right: false },
      { who: "Pad", t: "OK, sending power.", c: C.bolt, at: 55, right: true },
      { who: "Phone", t: "A bit less… a bit more…", c: C.lime, at: 85, right: false },
    ].map((b) => (
      <div key={b.t} style={{ alignSelf: b.right ? "flex-end" : "flex-start", maxWidth: "80%", ...useIn(b.at) }}>
        <Sfx name="pop" at={b.at} />
        <div style={{ fontSize: 30, color: C.muted, marginBottom: 8, textAlign: b.right ? "right" : "left" }}>{b.who}</div>
        <div style={{ ...lead, padding: "22px 34px", borderRadius: 32, border: `3px solid ${b.c}`, background: "rgba(234,248,243,0.06)" }}>{b.t}</div>
      </div>
    ))}
  </Stack>
);

const Heat: React.FC = () => {
  const f = useCurrentFrame();
  const heat = interpolate(f, [20, 50], [0, 1], clamp);
  return (
    <Stack gap={30}>
      <div style={useIn(0)}><Tag ghost>Where the 25% goes</Tag></div>
      <div style={{ display: "flex", gap: 40, alignItems: "baseline", ...useIn(4) }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 130, lineHeight: 1, color: C.lime }}>75–80%</div>
        <div style={{ ...lead }}>gets across</div>
      </div>
      <div style={useIn(10)}><Diagram phone field={1} flow heat={heat} /></div>
      <div style={{ ...lead, ...useIn(75) }}>The rest is <b style={{ color: C.warn }}>heat.</b> A warm iPhone may hold charging at <b>80%.</b></div>
      <Sfx name="pop" at={20} />
    </Stack>
  );
};

const Outro: React.FC = () => (
  <Stack gap={40}>
    <div style={{ ...h2, fontSize: 84, ...useIn(0) }}><Hl>Center</Hl> your phone. <Hl>Skip</Hl> the thick case.</div>
    <div style={{ ...h2, fontSize: 64, color: C.muted, ...useIn(60) }}>Send this to whoever leaves it half off the pad.</div>
    <div style={{ ...small, ...useIn(30) }}>Sources: Battery University BU-412 (efficiency of basic inductive pads) · Apple Support "How to wirelessly charge your iPhone".</div>
  </Stack>
);

export const WirelessCharge: React.FC = () => (
  <Frame>
    <Bed total={986} />
    <Scene comp={COMP} line="hook" from={0} dur={156}><Hook /></Scene>
    <Scene comp={COMP} line="coil" from={156} dur={132}><Coil /></Scene>
    <Scene comp={COMP} line="phone" from={288} dur={176}><Phone /></Scene>
    <Scene comp={COMP} line="talk" from={464} dur={144}><Talk /></Scene>
    <Scene comp={COMP} line="heat" from={608} dur={189}><Heat /></Scene>
    <Scene comp={COMP} line="outro" from={797} dur={189}><Outro /></Scene>
  </Frame>
);
