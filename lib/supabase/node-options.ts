import ws from "ws";

/**
 * supabase-js sets up a realtime client on creation and needs a WebSocket
 * implementation. Node 22+ has one built in; on Node 20 we hand it `ws`.
 */
export const nodeClientOptions =
  typeof globalThis.WebSocket === "undefined" ? { realtime: { transport: ws as unknown as typeof WebSocket } } : {};
