import fs from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { isPathInsideWithRealpath } from "./scan-paths.js";

const originalRealpathSync = fs.realpathSync;

afterEach(() => {
  Object.defineProperty(fs, "realpathSync", {
    value: originalRealpathSync,
    configurable: true,
    writable: true,
  });
});

describe("scan paths", () => {
  it("prefers native realpath when it keeps canonical roots aligned", () => {
    const mockRealpathSync = Object.assign(
      (filePath: fs.PathLike) => {
        const target = String(filePath).replace(/\\/g, "/");
        if (target.endsWith("/hooks")) {
          return "/tmp/plugin-root/hooks";
        }
        return "/worktrees/plugin-root";
      },
      {
        native: (filePath: fs.PathLike) => {
          const target = String(filePath).replace(/\\/g, "/");
          if (target.endsWith("/hooks")) {
            return "/private/tmp/plugin-root/hooks";
          }
          return "/private/tmp/plugin-root";
        },
      },
    ) as typeof fs.realpathSync;

    Object.defineProperty(fs, "realpathSync", {
      value: mockRealpathSync,
      configurable: true,
      writable: true,
    });

    expect(
      isPathInsideWithRealpath("/tmp/plugin-root", "/tmp/plugin-root/hooks", {
        requireRealpath: true,
      }),
    ).toBe(true);
  });
});
