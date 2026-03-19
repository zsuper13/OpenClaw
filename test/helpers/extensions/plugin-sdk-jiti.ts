import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import {
  buildPluginLoaderJitiOptions,
  resolvePluginSdkAliasFile,
} from "../../../src/plugins/sdk-alias.js";

export function createMatrixRuntimeApiJiti(moduleUrl: string) {
  const modulePath = fileURLToPath(moduleUrl);
  const accountIdAlias = resolvePluginSdkAliasFile({
    srcFile: "account-id.ts",
    distFile: "account-id.js",
    modulePath,
  });
  if (!accountIdAlias) {
    throw new Error("Failed to resolve openclaw/plugin-sdk/account-id for matrix runtime-api test");
  }
  const matrixShimPath = fileURLToPath(
    new URL("./plugin-sdk-matrix.runtime-api-shim.ts", import.meta.url),
  );
  return createJiti(moduleUrl, {
    ...buildPluginLoaderJitiOptions({
      "openclaw/plugin-sdk/account-id": accountIdAlias,
      "openclaw/plugin-sdk/matrix": matrixShimPath,
    }),
    // Keep runtime-api loads on the transpiled Jiti path so repo checkouts do
    // not depend on built dist/plugin-sdk artifacts being present.
    tryNative: false,
  });
}
