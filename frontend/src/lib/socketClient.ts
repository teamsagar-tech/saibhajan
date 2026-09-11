import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

interface SocketOptions {
  withCredentials?: boolean;
  transports?: string[];
  autoConnect?: boolean;
  [key: string]: unknown;
}

export function initSocketClient(options: SocketOptions = {}): Socket {
  if (socket) return socket;
  const backend = import.meta.env.VITE_BACKEND_URL;
  socket = io(backend, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    autoConnect: true,
    ...options,
  });

  socket.on("connect", () => {});
  socket.on("disconnect", () => {});

  return socket;
}

export function getSocket(): Socket {
  if (!socket) initSocketClient();
  return socket!;
}

export function joinSession(
  sessionId: string,
  lastSeenId: string | null = null
): void {
  const s = getSocket();
  s.emit("joinSession", { sessionId, lastSeenId });
}

export function leaveSession(sessionId: string): void {
  if (!socket) return;
  socket.emit("leaveSession", { sessionId });
}

export function onEvent<T = unknown>(
  event: string,
  handler: (data: T) => void
): void {
  const s = getSocket();
  s.on(event, handler);
}

export function offEvent<T = unknown>(
  event: string,
  handler: (data: T) => void
): void {
  if (!socket) return;
  socket.off(event, handler);
}

export function disconnectSocket(): void {
  if (!socket) return;
  try {
    socket.disconnect();
  } catch {
    /* empty */
  }
  socket = null;
}
