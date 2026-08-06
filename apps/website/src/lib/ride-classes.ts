/** R1 — live ride class catalogue for APIs / UI. */
import { isFeatureEnabled } from "@mitchellscab/config";
import {
  RIDE_CLASS_OPTIONS,
  type RideClass,
  type RideClassOption,
} from "@mitchellscab/types";

export function listLiveRideClasses(): RideClassOption[] {
  return RIDE_CLASS_OPTIONS.filter((o) => {
    if (o.requiresLuxuryFlag) return isFeatureEnabled("RIDE_LUXURY");
    return true;
  });
}

export function assertRideClassAllowed(rideClass: RideClass) {
  const live = listLiveRideClasses().some((o) => o.id === rideClass);
  if (!live) throw new Error("RIDE_CLASS_UNAVAILABLE");
}

export { RIDE_CLASS_OPTIONS, type RideClass, type RideClassOption };
