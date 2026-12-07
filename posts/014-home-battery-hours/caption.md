# 014 — How long can one home battery run your house?

- **Publish:** 2026-12-15T18:30:00+03:00
- **Pillar:** By the numbers · **Format:** Carousel 7 · **Music:** none · No affiliate links.

## Caption

See `caption.txt`.

## Sources (verified 2026-12-07)

- U.S. EIA FAQ, "How much electricity does an American home use?": https://www.eia.gov/tools/faqs/faq.php?id=97&t=3 (2022: 10,791 kWh/yr per residential customer, ~899 kWh/month; Louisiana 14,774, Hawaii 6,178; note: purchases, not total consumption for homes with solar)
- Tesla, Powerwall: https://www.tesla.com/powerwall (Powerwall 3 spec: energy capacity 13.5 kWh, 11.5 kW continuous on-grid and backup power)
- Arithmetic: 10,791 ÷ 365 = 29.6 kWh/day; 10,791 ÷ 8,760 = 1.23 kW; 13.5 ÷ 1.23 = 11.0 h; 13.5 ÷ 11.5 = 1.17 h.

## Engineer review (open)

- [ ] Format change: planned as a reel, shipped as a carousel because the Kokoro voice model could not be downloaded in this run (Hugging Face blocked by the network policy). No silent reel shipped.
- [ ] Tesla's 13.5 kWh is "energy capacity" from the spec page (footnote points to the tech spec sheet). I don't call it "usable". OK, or should I add a usable/end-of-life caveat?
- [ ] One brand named as a common example. Prefer a generic "13.5 kWh home battery" without the brand?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics drawn in code. Brand names as text only.
