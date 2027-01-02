import React from "react";
import { Composition, registerRoot } from "remotion";
import { EvCold } from "./EvCold";
import { DrainMyth } from "./DrainMyth";
import { ChargeCycles } from "./ChargeCycles";
import { FreezingCharge } from "./FreezingCharge";
import { EvWear } from "./EvWear";
import { ChargerIdle } from "./ChargerIdle";
import { HomeBattery } from "./HomeBattery";
import { EbikeCells } from "./EbikeCells";
import { BatteryTrash } from "./BatteryTrash";
import { EvCost } from "./EvCost";
import { WirelessCharge } from "./WirelessCharge";
import { EbikeStore } from "./EbikeStore";
import { EbikeCost } from "./EbikeCost";
import { BatteryPercent } from "./BatteryPercent";
import { PowerBankFlight } from "./PowerBankFlight";
import { EvOutlet } from "./EvOutlet";
import { SolidState } from "./SolidState";
import { EbikeCharger } from "./EbikeCharger";
import { EvCurve } from "./EvCurve";
import { GridBatteries } from "./GridBatteries";
import { PowerHeater } from "./PowerHeater";

const Root: React.FC = () => (
  <>
    <Composition id="002-ev-cold" component={EvCold} durationInFrames={825} fps={30} width={1080} height={1920} />
    <Composition id="004-drain-myth" component={DrainMyth} durationInFrames={785} fps={30} width={1080} height={1920} />
    <Composition id="006-charge-cycles" component={ChargeCycles} durationInFrames={990} fps={30} width={1080} height={1920} />
    <Composition id="008-freezing-charge" component={FreezingCharge} durationInFrames={810} fps={30} width={1080} height={1920} />
    <Composition id="009-ev-battery-wear" component={EvWear} durationInFrames={1015} fps={30} width={1080} height={1920} />
    <Composition id="011-charger-plugged-in" component={ChargerIdle} durationInFrames={950} fps={30} width={1080} height={1920} />
    <Composition id="014-home-battery-hours" component={HomeBattery} durationInFrames={820} fps={30} width={1080} height={1920} />
    <Composition id="015-ebike-battery-cells" component={EbikeCells} durationInFrames={919} fps={30} width={1080} height={1920} />
    <Composition id="016-battery-trash-myth" component={BatteryTrash} durationInFrames={871} fps={30} width={1080} height={1920} />
    <Composition id="019-ev-battery-cost" component={EvCost} durationInFrames={1045} fps={30} width={1080} height={1920} />
    <Composition id="020-wireless-charging" component={WirelessCharge} durationInFrames={986} fps={30} width={1080} height={1920} />
    <Composition id="021-ebike-winter-storage" component={EbikeStore} durationInFrames={1018} fps={30} width={1080} height={1920} />
    <Composition id="024-ebike-charge-cost" component={EbikeCost} durationInFrames={795} fps={30} width={1080} height={1920} />
    <Composition id="025-battery-percentage" component={BatteryPercent} durationInFrames={1005} fps={30} width={1080} height={1920} />
    <Composition id="026-power-bank-checked-bag" component={PowerBankFlight} durationInFrames={1021} fps={30} width={1080} height={1920} />
    <Composition id="029-ev-wall-outlet" component={EvOutlet} durationInFrames={895} fps={30} width={1080} height={1920} />
    <Composition id="030-solid-state-battery" component={SolidState} durationInFrames={888} fps={30} width={1080} height={1920} />
    <Composition id="031-ebike-charger-myth" component={EbikeCharger} durationInFrames={930} fps={30} width={1080} height={1920} />
    <Composition id="034-ev-charging-curve" component={EvCurve} durationInFrames={975} fps={30} width={1080} height={1920} />
    <Composition id="035-grid-batteries" component={GridBatteries} durationInFrames={880} fps={30} width={1080} height={1920} />
    <Composition id="036-power-station-heater" component={PowerHeater} durationInFrames={840} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
