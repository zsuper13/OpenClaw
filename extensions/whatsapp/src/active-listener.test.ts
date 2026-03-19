import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearActiveWebListener,
  clearWebListenerRecovery,
  getActiveWebListener,
  requestWebListenerRecovery,
  setActiveWebListener,
  setWebListenerRecovery,
  type ActiveWebListener,
} from "./active-listener.js";

describe("active web listener registry", () => {
  const listenerA: ActiveWebListener = {
    sendMessage: vi.fn(async () => ({ messageId: "a" })),
    sendPoll: vi.fn(async () => ({ messageId: "a" })),
    sendReaction: vi.fn(async () => {}),
    sendComposingTo: vi.fn(async () => {}),
  };
  const listenerB: ActiveWebListener = {
    sendMessage: vi.fn(async () => ({ messageId: "b" })),
    sendPoll: vi.fn(async () => ({ messageId: "b" })),
    sendReaction: vi.fn(async () => {}),
    sendComposingTo: vi.fn(async () => {}),
  };

  afterEach(() => {
    setActiveWebListener(null);
    setActiveWebListener("work", null);
    setWebListenerRecovery(null, null);
    setWebListenerRecovery("work", null);
  });

  it("does not let a stale listener clear a newer listener", () => {
    setActiveWebListener("work", listenerA);
    setActiveWebListener("work", listenerB);

    expect(clearActiveWebListener("work", listenerA)).toBe(false);
    expect(getActiveWebListener("work")).toBe(listenerB);

    expect(clearActiveWebListener("work", listenerB)).toBe(true);
    expect(getActiveWebListener("work")).toBeNull();
  });

  it("does not let a stale recovery hook clear a newer recovery hook", async () => {
    const recoveryA = vi.fn(async () => true);
    const recoveryB = vi.fn(async () => true);

    setWebListenerRecovery("work", recoveryA);
    setWebListenerRecovery("work", recoveryB);

    expect(clearWebListenerRecovery("work", recoveryA)).toBe(false);
    await requestWebListenerRecovery("work", "probe");
    expect(recoveryA).not.toHaveBeenCalled();
    expect(recoveryB).toHaveBeenCalledWith({ accountId: "work", reason: "probe" });

    expect(clearWebListenerRecovery("work", recoveryB)).toBe(true);
    expect(await requestWebListenerRecovery("work", "probe-2")).toBe(false);
  });
});
