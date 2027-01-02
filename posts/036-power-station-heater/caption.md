# 036 — Can a power station run your space heater all night? Myth

- **Publish:** 2027-01-14T18:30:00+03:00
- **Pillar:** Myth or fact · **Format:** Reel 28.0s · **Music:** none (AI voiceover af_heart + code-made sound) · No affiliate links.
- **Cover frame:** 60 (hook).

## Caption

See `caption.txt`.

## Sources (verified 2027-01-02)

- U.S. Office of Congressional Workplace Rights (OCWR), "Fast Facts: Portable Space Heaters": https://ocwr.gov/wp-content/uploads/Fast-Facts_Portable-Space-Heaters.pdf ("Average electric space heaters range from 400–1,500 watts"; "high-wattage appliances"; plug directly into a grounded wall outlet, not an extension cord or power strip; never leave unattended; cites CPSC Publication 098)
- Jackery FAQ, "How can I estimate the runtime of my portable power station?" (updated 11 Nov 2026): https://www.jackery.com/blogs/jackery-faqs/how-can-i-estimate-the-runtime-of-my-portable-power-station (Runtime (h) = Battery Capacity (Wh) × 0.8 / Device Power (W); approximate; works best for stable loads such as laptops, fans, phone or tablet chargers)
- Math: 1,000 × 0.8 / 1,500 = 0.53 h ≈ 32 min; 1,000 × 0.8 / 60 = 13.3 h ≈ 13 h.

## Engineer review (open)

- [ ] Safety: OCWR/CPSC say to plug space heaters directly into a wall outlet, never an extension cord or power strip. Left out whether plugging a heater into a power station's AC outlet is OK (and many 1,000 Wh stations can't even supply 1,500 W continuous). Add a line, or keep it out?
- [ ] A heater on its thermostat cycles, so real runtime can be longer than 32 min. The reel says "at that draw". OK?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics/animation drawn in code. Voice: Kokoro-82M (Apache 2.0), sound effects synthesized in code (tools/sfx.py). Brand names as text only.
