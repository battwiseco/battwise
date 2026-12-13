# 015 — What's inside an e-bike battery (series vs parallel)

- **Publish:** 2026-12-16T18:30:00+03:00
- **Pillar:** How it works · **Format:** Reel 30.6s · **Music:** none (AI voiceover af_heart + code-made sound) · No affiliate links.

## Caption

See `caption.txt`.

## Sources (verified 2026-12-07)

- Battery University BU-302, "Series and Parallel Battery Configurations": https://batteryuniversity.com/article/bu-302-series-and-parallel-battery-configurations (Li-ion 3.6 V nominal, LFP 3.2 V; series adds voltage, parallel adds Ah; most e-bikes 36 V, some 48 V; 3.6 V × 3,400 mAh = 12.24 Wh; "s" first then "p" notation; weakest link in series; matched cells; packs commonly replaced as a unit; laptop 4s2p example)
- Arithmetic: 10 × 3.6 = 36 V; 4 × 3.4 = 13.6 Ah; 36 × 13.6 = 489.6 Wh = 40 × 12.24 Wh.

## Engineer review (open)

- [ ] Example pack 10S4P with 3.4 Ah cells is illustrative, not a specific product. OK?
- [ ] Caption: "a worn pack is usually replaced as a whole" (BU-302). I deliberately give no repair/DIY instructions. Want an explicit "don't open or rebuild packs yourself" safety line?
- [ ] "BMS watches every group": generalisation (links to post 010). OK?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics/animation drawn in code. Voice: Kokoro-82M (Apache 2.0), sound effects synthesized in code (tools/sfx.py). Brand names as text only.
