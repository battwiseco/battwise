# 029 — A normal wall outlet adds about 5 miles of EV range per hour

- **Publish:** 2027-01-05T18:30:00+03:00
- **Pillar:** By the numbers · **Format:** Reel 29.8s · **Music:** none (AI voiceover af_heart + code-made sound) · No affiliate links.

## Caption

See `caption.txt`.

## Sources (verified 2026-12-26)

- U.S. DOE, Alternative Fuels Data Center, "Electric Vehicle Charging Stations": https://afdc.energy.gov/fuels/electricity-stations (AC Level 1, 120 V: approximately 5 miles of range per 1 hour of charging, assuming 1.9 kW; "can easily provide charging for most drivers' needs"; AC Level 2, 240/208 V: approximately 25 miles per hour, units 2.9–19.2 kW; DC fast: approximately 100 to 200+ miles per 30 minutes, up to 500 kW, varies by vehicle and state of charge; charging time from <20 min (DC fast) to 20+ hours (Level 1))
- Arithmetic: 10 h × ~5 mi/h ≈ 50 mi; per 30 minutes L1 ≈ 2.5 mi, L2 ≈ 12.5 mi. km conversions rounded (5 mi ≈ 8 km, 25 mi ≈ 40 km, 50 mi ≈ 80 km).

## Engineer review (open)

- [ ] All numbers are for US 120 V outlets. A European 230 V household socket (often limited to ~2.3 kW for "granny" cables) charges somewhat faster. Labelled "US 120 V" on screen; add an EU line to the caption?
- [ ] DC fast bar is drawn at 150 mi (middle of AFDC's "100 to 200+") with the range written next to it. OK?
- [ ] "Enough for most drivers" paraphrases AFDC's "can easily provide charging for most drivers' needs". OK?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics/animation drawn in code. Voice: Kokoro-82M (Apache 2.0), sound effects synthesized in code (tools/sfx.py).
