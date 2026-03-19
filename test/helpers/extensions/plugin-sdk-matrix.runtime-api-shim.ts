// Minimal shim for matrix runtime-api loading tests. Re-export only the names
// asserted by extensions/matrix/index.test.ts so the test does not need the
// full plugin-sdk/matrix module graph.
export {
  requiresExplicitMatrixDefaultAccount,
  resolveMatrixDefaultOrOnlyAccountId,
} from "../../../extensions/matrix/src/account-selection.js";
