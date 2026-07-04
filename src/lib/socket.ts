import { io, type Socket } from "socket.io-client";
import { API_URL } from "./api";

export function createSocket(accessToken: string): Socket {
  return io(API_URL, {
    auth: { token: accessToken },
    transports: ["websocket"],
    autoConnect: true,
  });
}
