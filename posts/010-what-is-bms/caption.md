# 010 — What a BMS (battery management system) does

- **Publish:** 2026-12-09T18:30:00+03:00
- **Pillar:** How it works · **Format:** Carousel 7 · **Music:** none

## Caption

See `caption.txt`.

## Sources (verified 2026-12-07)

- Battery University BU-908, Battery Management System (BMS): https://batteryuniversity.com/article/bu-908-battery-management-system-bms (purpose: safety/longevity, SoC & SoH, caution flags e.g. high temperature, cell imbalance, calibration; disconnects battery if set limits exceeded or failure; coulomb counting; estimates muddle over time, clean reference at full charge/discharge; stored / empty / inactive (lost) parts; EV: new battery may only charge to ~80% and discharge to 30%, band widens as capacity fades)
- Battery University BU-410, Charging at High and Low Temperatures: https://batteryuniversity.com/article/bu-410-charging-at-high-and-low-temperatures (charging limits at cold/hot temperatures — slide 3 example)

## Engineer review (open)

- [ ] Slide 3: "a device can shut down early in the cold or refuse to charge when it's too hot — it's protecting the cells." Cold shutdown is often voltage sag hitting the cut-off. OK as phrased?
- [ ] Slide 4: "A full charge or full discharge gives it a clean reference point." Does this clash with post 004 (don't drain to 0%)? I avoided recommending full discharges.
- [ ] Slide 6: BU-908 (2021) says a new EV pack may use only ~80%→30%. I generalised to "some EVs keep a hidden buffer" without numbers. Fair for current EVs?

## Licenses

- Fonts: Space Grotesk, Inter (SIL OFL 1.1). All graphics drawn in code.
