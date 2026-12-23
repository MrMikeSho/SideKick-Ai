import { registerPlugin } from "@capacitor/core";

// The Android background service (native/android).
export const SideKick = registerPlugin("SideKick");

export const MODES = { call: "Voice call", mic: "Plain mic", recognition: "Voice recognition" };

export const load = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
export const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };
