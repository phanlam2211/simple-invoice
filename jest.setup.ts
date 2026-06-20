import "@testing-library/jest-dom";
import { MessageChannel, MessagePort } from "node:worker_threads";

// jsdom does not provide MessageChannel, which antd's message/notification
// portals rely on. Polyfill from Node's worker_threads.
if (typeof globalThis.MessageChannel === "undefined") {
  (globalThis as unknown as { MessageChannel: unknown }).MessageChannel =
    MessageChannel;
  (globalThis as unknown as { MessagePort: unknown }).MessagePort = MessagePort;
}

// Antd reads matchMedia / ResizeObserver at render time; jsdom lacks both.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver =
  ResizeObserverMock;
