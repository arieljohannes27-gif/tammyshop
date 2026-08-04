/** Trust primitives — shared verification rules for Year-1 P3. */

export const REQUIRED_DRIVER_DOC_TYPES = ["LICENCE", "PDP", "ID", "VEHICLE_REG"] as const;

export type RequiredDocType = (typeof REQUIRED_DRIVER_DOC_TYPES)[number];

export function missingRequiredDocTypes(presentTypes: string[]): RequiredDocType[] {
  return REQUIRED_DRIVER_DOC_TYPES.filter((t) => !presentTypes.includes(t));
}
