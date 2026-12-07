import React from "react";
import { Composition, registerRoot } from "remotion";
import { EvCold } from "./EvCold";
import { DrainMyth } from "./DrainMyth";
import { ChargeCycles } from "./ChargeCycles";
import { FreezingCharge } from "./FreezingCharge";
import { EvWear } from "./EvWear";
import { ChargerIdle } from "./ChargerIdle";

const Root: React.FC = () => (
  <>
    <Composition id="002-ev-cold" component={EvCold} durationInFrames={825} fps={30} width={1080} height={1920} />
    <Composition id="004-drain-myth" component={DrainMyth} durationInFrames={785} fps={30} width={1080} height={1920} />
    <Composition id="006-charge-cycles" component={ChargeCycles} durationInFrames={990} fps={30} width={1080} height={1920} />
    <Composition id="008-freezing-charge" component={FreezingCharge} durationInFrames={810} fps={30} width={1080} height={1920} />
    <Composition id="009-ev-battery-wear" component={EvWear} durationInFrames={1015} fps={30} width={1080} height={1920} />
    <Composition id="011-charger-plugged-in" component={ChargerIdle} durationInFrames={950} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
