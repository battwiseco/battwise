# 025 — How your phone guesses its battery percentage

- **Publish:** 2026-12-30T18:30:00+03:00
- **Pillar:** How it works · **Format:** Reel 33.5s · **Music:** none (AI voiceover af_heart + code-made sound) · No affiliate links.

## Caption

See `caption.txt`.

## Sources (verified 2026-12-19)

- Battery University, BU-903 "How to Measure State-of-charge": https://batteryuniversity.com/article/bu-903-how-to-measure-state-of-charge (voltage-based SoC inaccurate because cell materials and temperature affect voltage, and charge/discharge disturbs it; coulomb counting measures charge in/out, losses make delivered < put in, accuracy needs periodic calibration; fuel gauges use a "learn" function from the previous discharge; smartphones "may show a 100 percent charge when the battery is only 90 percent charged"; new EV SoC readings can be off by 15%)

## Engineer review (open)

- [ ] The IN/OUT mAh counters on screen are illustrative numbers, not data (no label says so on screen). OK, or add "illustration"?
- [ ] "Fuel gauges keep learning from each discharge to correct themselves" simplifies BU's "learn" function (and doesn't mention model-based gauges / OCV correction at rest). Accurate enough?
- [ ] Left out BU's "new EV SoC readings can be off by 15%" to keep it phone-focused. Worth a follow-up EV post?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics/animation drawn in code. Voice: Kokoro-82M (Apache 2.0), sound effects synthesized in code (tools/sfx.py).
