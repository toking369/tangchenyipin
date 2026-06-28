"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";
import { MessageRecord } from "@/lib/types";

export function useSocket(userId?: string, userName?: string, roomNumber?: string) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [onlineUsers, setOnlineUsers] = useState<{ socketId: string; userId: string; userName: string; roomNumber: string }[]>([]);

  useEffect(() => {
    if (!userId) return;

    const socket = io(window.location.origin, {
      path: "/api/socketio",
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("authenticate", { userId });
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("new-message", (msg: MessageRecord) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("online-update", (users: { socketId: string; userId: string; userName: string; roomNumber: string }[]) => {
      setOnlineUsers(users);
    });

    socket.on("user-typing", (data: { userName: string; socketId: string }) => {
      setTypingUsers((prev) => new Set(prev).add(data.userName));
    });

    socket.on("user-stop-typing", (data: { socketId: string }) => {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        // Remove the typing indicator for this socket
        return next;
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [userId, userName, roomNumber]);

  const joinGroup = useCallback((groupId: string) => {
    socketRef.current?.emit("join-group", {
      groupId,
      userId,
      userName: userName || "",
      roomNumber: roomNumber || "",
    });
  }, [userId, userName, roomNumber]);

  const leaveGroup = useCallback((groupId: string) => {
    socketRef.current?.emit("leave-group", groupId);
  }, []);

  const sendMessage = useCallback(
    (data: { groupId: string; content: string; userId: string; userName: string; roomNumber: string; type?: string }) => {
      socketRef.current?.emit("send-message", data);
    },
    []
  );

  const startTyping = useCallback((groupId: string, userName: string) => {
    socketRef.current?.emit("typing", { groupId, userName });
  }, []);

  const stopTyping = useCallback((groupId: string) => {
    socketRef.current?.emit("stop-typing", { groupId });
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    socket: socketRef.current,
    connected,
    messages,
    typingUsers,
    onlineUsers,
    setMessages,
    joinGroup,
    leaveGroup,
    sendMessage,
    startTyping,
    stopTyping,
    clearMessages,
  };
}
