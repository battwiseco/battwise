# 020 — How wireless charging works (and where the power goes)

- **Publish:** 2026-12-23T18:30:00+03:00
- **Pillar:** How it works · **Format:** Reel 32.9s · **Music:** none (AI voiceover af_heart + code-made sound) · No affiliate links.

## Caption

See `caption.txt`.

## Sources (verified 2026-12-12)

- Battery University, BU-412 "Charging without Wires" (last updated 27 Oct 2021): https://www.batteryuniversity.com/article/bu-412-charging-without-wires/ (inductive coupling, primary/secondary coil like a transformer; charge mat only transmits power when a valid receiver is recognized, receiver sends control error signals to adjust power; inductive transfer efficiency only 75–80%; low-power 5 W systems 75–80%; lost energy turns into heat)
- Apple Support 108377, "How to wirelessly charge your iPhone": https://support.apple.com/en-us/108377 (magnetic induction; place in center; thick/metal/battery cases can slow charging; if the battery gets too warm, software might limit charging above 80%; MagSafe alignment reduces energy waste)
- Apple Support 120619, "About iPhone charge speeds": https://support.apple.com/en-us/120619 (Qi2/MagSafe for faster wireless charging)

## Engineer review (open)

- [ ] The 75–80% figure (BU-412, 2021) is for basic low-power inductive pads; newer Qi2/MagSafe may do better. Hook says "a basic wireless charger can lose 25%". Fair?
- [ ] Simplified physics: "coil makes a changing magnetic field (AC), second coil catches it, phone turns it into current". OK level of simplification?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics/animation drawn in code. Voice: Kokoro-82M (Apache 2.0), sound effects synthesized in code (tools/sfx.py).
