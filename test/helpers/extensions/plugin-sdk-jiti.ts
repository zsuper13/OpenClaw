import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import {
  buildPluginLoaderJitiOptions,
  resolvePluginSdkScopedAliasMap,
} from "../../../src/plugins/sdk-alias.js";

export function createPluginSdkScopedJiti(moduleUrl: string) {
  const modulePath = fileURLToPath(moduleUrl);
  return createJiti(moduleUrl, {
    ...buildPluginLoaderJitiOptions(resolvePluginSdkScopedAliasMap({ modulePath })),
    // Extension runtime-api shims frequently target TypeScript sources in repo checkouts.
    tryNative: false,
  });
}
