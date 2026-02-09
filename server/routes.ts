import type { Express } from "express";
import type { Server } from "http";
import { setupAuth, hashPassword, sessionSettings } from "./auth";
import { storage } from "./storage";
import { WebSocketServer, WebSocket } from "ws";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";

async function seed() {
  const users = await storage.getAllUsers();
  if (users.length === 0) {
    const password = await hashPassword("password");
    await storage.createUser({ username: "Alice", password });
    await storage.createUser({ username: "Bob", password });
    await storage.createUser({ username: "Charlie", password });
    console.log("Database seeded with initial users (password: 'password')");
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Set up authentication
  setupAuth(app);

  // Seed database
  await seed();

  // Users
  app.get(api.users.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const users = await storage.getAllUsers();
    res.json(users);
  });

  // Messages
  app.get(api.messages.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = req.user!.id;
    const otherId = parseInt(req.params.userId);
    const messages = await storage.getMessages(userId, otherId);
    res.json(messages);
  });

  // WebSocket Server
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  // Map to track active connections: userId -> WebSocket
  const clients = new Map<number, WebSocket>();

  const sessionParser = session(sessionSettings);

  wss.on("connection", (ws, req) => {
    sessionParser(req as any, {} as any, () => {
      const session = (req as any).session;
      const userId = session?.passport?.user;

      if (!userId) {
        // Fallback for development if session parsing is tricky in some environments
        const url = new URL(req.url!, `http://${req.headers.host}`);
        const userIdParam = url.searchParams.get("userId");
        if (userIdParam) {
          const id = parseInt(userIdParam);
          clients.set(id, ws);
          setupWS(ws, id);
          return;
        }
        ws.close();
        return;
      }

      clients.set(userId, ws);
      setupWS(ws, userId);
    });

    function setupWS(ws: WebSocket, userId: number) {
      ws.on("message", async (data) => {
        try {
          const messageData = JSON.parse(data.toString());
          
          if (messageData.type === "message") {
            const { content, receiverId } = messageData;
            
            const savedMessage = await storage.createMessage({
              content,
              senderId: userId,
              receiverId: parseInt(receiverId),
            });

            const receiverSocket = clients.get(parseInt(receiverId));
            if (receiverSocket && receiverSocket.readyState === WebSocket.OPEN) {
              receiverSocket.send(JSON.stringify({
                type: "message",
                data: savedMessage
              }));
            }

            ws.send(JSON.stringify({
              type: "message",
              data: savedMessage
            }));
          }
        } catch (err) {
          console.error("WebSocket message error:", err);
        }
      });

      ws.on("close", () => {
        clients.delete(userId);
      });
    }
  });

  return httpServer;
}
