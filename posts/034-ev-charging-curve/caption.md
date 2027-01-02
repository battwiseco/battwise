# 034 — Your EV's peak charging speed doesn't last: 170 kW peak, 64 kW by 80%

- **Publish:** 2027-01-12T18:30:00+03:00
- **Pillar:** By the numbers · **Format:** Reel 32.5s · **Music:** none (AI voiceover af_heart + code-made sound) · No affiliate links.
- **Cover frame:** 60 (hook with 170 → 64 kW).

## Caption

See `caption.txt`.

## Sources (verified 2027-01-02)

- U.S. EPA (Aaron Sobel, Office of Transportation & Air Quality), "DC Fast Charging Information for Consumers", presentation, 30 May 2024: https://www.epa.gov/system/files/documents/2024-06/mstrs-spr-mtg-dc-fast-chrg-consumer-info-2024-05-30.pdf
  - Slide 5: Volkswagen ID.4 Pro AWD (2023), "170 kW Peak Charge Rate*", 77 kWh battery; DCFC charging curve 10%–80% labelled 178 kW (peak), 93 kW (mid), 64 kW (end); charge level over time labelled 03:00, 14:00, 33:00. "consistent trends, such as frontloading faster charging speeds and tapering off as they approach full". EPA credits the data to Aat de Kwaasteniet, Bjorn Nyland, Fastned Charging.
  - Slide 9: "Many current vehicles drop to extremely low rates of charge after about 80%".
  - Slide 6: route planning "will tend to charge between low – 80% where charging occurs the fastest".
  - Slide 10: pre-conditioning in hot or cold weather can allow for ideal charging speeds (caption: cold battery charges slower).
- Battery University, BU-409 "Charging Lithium-ion": https://batteryuniversity.com/article/bu-409-charging-lithium-ion (constant current then saturation stage where current drops; high current fills to ~70% quickly, saturation takes longer) — supports "near full, the battery can't safely take as much current".

## Engineer review (open)

- [ ] The chart x-axis has 15 unlabelled points; I read them as 10% to 80% in 5% steps (EPA title: "10%-80%"), so 93 kW / 14:00 = 50%. On screen: "10→50% 14 min, 50→80% 19 min". OK?
- [ ] The "past 80%" bar graphic is illustrative (no numbers). OK?
- [ ] One car's curve (2023 ID.4, older software). Newer cars/software may differ; caption says curves vary. Enough?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics/animation drawn in code. Voice: Kokoro-82M (Apache 2.0), sound effects synthesized in code (tools/sfx.py). Brand names as text only.
