import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type Message } from "@shared/schema";
import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

export function useUsers() {
  return useQuery({
    queryKey: [api.users.list.path],
    queryFn: async () => {
      const res = await fetch(api.users.list.path);
      if (!res.ok) throw new Error("Failed to fetch users");
      return api.users.list.responses[200].parse(await res.json());
    },
  });
}

export function useMessages(userId: number | null) {
  return useQuery({
    queryKey: [api.messages.list.path, userId],
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      const path = api.messages.list.path.replace(":userId", userId.toString());
      const res = await fetch(path);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.messages.list.responses[200].parse(await res.json());
    },
  });
}

// WebSocket Hook
export function useWebSocket() {
  const queryClient = useQueryClient();
  const socketRef = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!socketRef.current) {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          const message = data.data as Message;
          
          // Optimistically update the cache for both sender and receiver
          // We need to invalidate queries or update cache directly
          const receiverKey = [api.messages.list.path, message.senderId];
          const senderKey = [api.messages.list.path, message.receiverId];

          queryClient.invalidateQueries({ queryKey: receiverKey });
          queryClient.invalidateQueries({ queryKey: senderKey });
          
          // Could also show a toast notification if not currently viewing that chat
        }
      } catch (err) {
        console.error("Failed to parse WS message", err);
      }
    };

      socket.onopen = () => {
        console.log("Connected to BuddyLink Chat");
      };

      socket.onerror = () => {
        console.error("WebSocket error");
      };

      return () => {
        socket.close();
      };
    }
  }, [queryClient, toast]);

  const sendMessage = (content: string, receiverId: number) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'message',
        content,
        receiverId
      }));
    } else {
      console.error("WebSocket not connected");
      toast({ variant: "destructive", title: "Error", description: "Not connected to chat server." });
    }
  };

  return { sendMessage };
}
