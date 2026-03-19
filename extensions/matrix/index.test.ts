import path from "node:path";
import { createJiti } from "jiti";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildPluginLoaderJitiOptions,
  resolvePluginSdkScopedAliasMap,
} from "../../src/plugins/sdk-alias.ts";

const setMatrixRuntimeMock = vi.hoisted(() => vi.fn());
const registerChannelMock = vi.hoisted(() => vi.fn());

vi.mock("./src/runtime.js", () => ({
  setMatrixRuntime: setMatrixRuntimeMock,
}));

const { default: matrixPlugin } = await import("./index.js");

function isMissingMatrixPluginSdkDist(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const maybeCode = "code" in error ? (error as { code?: unknown }).code : undefined;
  const maybeMessage =
    "message" in error ? String((error as { message?: unknown }).message ?? "") : "";
  const normalizedMessage = maybeMessage.replaceAll("\\", "/");
  return (
    maybeCode === "MODULE_NOT_FOUND" &&
    normalizedMessage.includes("dist/plugin-sdk/matrix.js")
  );
}

function loadRuntimeApiViaJiti(runtimeApiPath: string) {
  const jiti = createJiti(import.meta.url, {
    interopDefault: true,
    tryNative: false,
    extensions: [".ts", ".tsx", ".mts", ".cts", ".js", ".mjs", ".cjs", ".json"],
  });
  try {
    return jiti(runtimeApiPath);
  } catch (error) {
    if (!isMissingMatrixPluginSdkDist(error)) {
      throw error;
    }
    const fallbackJiti = createJiti(import.meta.url, {
      interopDefault: true,
      tryNative: false,
      extensions: [".ts", ".tsx", ".mts", ".cts", ".js", ".mjs", ".cjs", ".json"],
      alias: {
        "openclaw/plugin-sdk/matrix": path.join(
          process.cwd(),
          "extensions",
          "matrix",
          "test-support",
          "plugin-sdk-matrix-empty.ts",
        ),
      },
    });
    return fallbackJiti(runtimeApiPath);
  }
}

describe("matrix plugin registration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads the matrix runtime api through Jiti", () => {
    const runtimeApiPath = path.join(process.cwd(), "extensions", "matrix", "runtime-api.ts");
    const jiti = createJiti(import.meta.url, {
      ...buildPluginLoaderJitiOptions(
        resolvePluginSdkScopedAliasMap({ modulePath: runtimeApiPath }),
      ),
      tryNative: false,
    });

    expect(loadRuntimeApiViaJiti(runtimeApiPath)).toMatchObject({
      findMatrixAccountEntry: expect.any(Function),
      resolveMatrixChannelConfig: expect.any(Function),
    });
  });

  it("registers the channel without bootstrapping crypto runtime", () => {
    const runtime = {} as never;
    matrixPlugin.register({
      runtime,
      logger: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
        debug: vi.fn(),
      },
      registerChannel: registerChannelMock,
    } as never);

    expect(setMatrixRuntimeMock).toHaveBeenCalledWith(runtime);
    expect(registerChannelMock).toHaveBeenCalledWith({ plugin: expect.any(Object) });
  });
});
