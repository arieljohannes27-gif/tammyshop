/**
 * Non-secret PayFast readiness check (mirrors packages/payments adapter rules).
 * Usage: node --env-file=.env scripts/check-payfast.mjs
 *    or: npm run payfast:check
 */
function configured() {
  return Boolean(
    process.env.PAYFAST_MERCHANT_ID?.trim() &&
      process.env.PAYFAST_MERCHANT_KEY?.trim() &&
      process.env.PAYFAST_PASSPHRASE?.trim(),
  );
}

function allowSimulation() {
  if (process.env.NODE_ENV === "production") return false;
  if (configured()) return false;
  return process.env.PAYFAST_ALLOW_SIMULATE !== "false";
}

function appUrlHttps(url) {
  if (!url) return false;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

const sandbox = process.env.PAYFAST_SANDBOX !== "false";
const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").trim() || null;
const simulationAllowed = allowSimulation();
const checklist = {
  merchantId: Boolean(process.env.PAYFAST_MERCHANT_ID?.trim()),
  merchantKey: Boolean(process.env.PAYFAST_MERCHANT_KEY?.trim()),
  passphrase: Boolean(process.env.PAYFAST_PASSPHRASE?.trim()),
  appUrlHttps: appUrlHttps(appUrl),
  sandboxMode: sandbox,
  simulationOff: !simulationAllowed,
};
const productionSafe = configured() && checklist.appUrlHttps && checklist.simulationOff;
const liveReady = productionSafe && !sandbox;

console.log("MitchellsCAB PayFast readiness\n");
console.log(`  configured           ${configured()}`);
console.log(`  sandbox              ${sandbox}`);
console.log(`  productionSafe       ${productionSafe}`);
console.log(`  liveReady            ${liveReady}`);
console.log(`  simulationAllowed    ${simulationAllowed}`);
console.log(`  appUrl               ${appUrl || "(missing)"}`);
console.log("\nChecklist (secrets never printed):");
for (const [k, v] of Object.entries(checklist)) {
  console.log(`  ${v ? "✓" : "○"} ${k}`);
}
console.log(
  productionSafe
    ? "\nOK — productionSafe true. Set PAYFAST_SANDBOX=false when ready for liveReady."
    : "\nNOT READY — set merchant id/key/passphrase + NEXT_PUBLIC_APP_URL=https://… on Vercel.",
);
process.exit(productionSafe ? 0 : 1);
