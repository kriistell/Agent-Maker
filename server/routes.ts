import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./lib/openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Agents ---

  app.get(api.agents.list.path, async (req, res) => {
    const agents = await storage.getAgents();
    res.json(agents);
  });

  app.post(api.agents.create.path, async (req, res) => {
    try {
      const input = api.agents.create.input.parse(req.body);
      const agent = await storage.createAgent(input);
      res.status(201).json(agent);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.agents.get.path, async (req, res) => {
    const agent = await storage.getAgent(Number(req.params.id));
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }
    res.json(agent);
  });

  app.put(api.agents.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existingAgent = await storage.getAgent(id);
      if (!existingAgent) {
        return res.status(404).json({ message: 'Agent not found' });
      }

      const input = api.agents.update.input.parse(req.body);
      const updatedAgent = await storage.updateAgent(id, input);
      res.json(updatedAgent);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.agents.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existingAgent = await storage.getAgent(id);
    if (!existingAgent) {
      return res.status(404).json({ message: 'Agent not found' });
    }
    await storage.deleteAgent(id);
    res.status(204).send();
  });

  // --- Chat ---

  app.get(api.agents.getMessages.path, async (req, res) => {
    const agentId = Number(req.params.id);
    const existingAgent = await storage.getAgent(agentId);
    if (!existingAgent) {
      return res.status(404).json({ message: 'Agent not found' });
    }
    const messages = await storage.getMessages(agentId);
    res.json(messages);
  });

  app.post(api.agents.chat.path, async (req, res) => {
    try {
      const agentId = Number(req.params.id);
      const { content } = api.agents.chat.input.parse(req.body);

      const agent = await storage.getAgent(agentId);
      if (!agent) {
        return res.status(404).json({ message: 'Agent not found' });
      }

      // 1. Save User Message
      await storage.createMessage({
        agentId,
        role: 'user',
        content,
      });

      // 2. Get history
      const history = await storage.getMessages(agentId);
      const formattedHistory = history.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }));

      // 3. Call OpenAI
      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: agent.systemPrompt },
          ...formattedHistory
        ],
      });

      const assistantContent = response.choices[0].message.content || "I couldn't generate a response.";

      // 4. Save Assistant Message
      const assistantMessage = await storage.createMessage({
        agentId,
        role: 'assistant',
        content: assistantContent,
      });

      res.json(assistantMessage);

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("Chat error:", err);
      res.status(500).json({ message: "Failed to process chat request" });
    }
  });

  // --- Seeding ---
  const existingAgents = await storage.getAgents();
  if (existingAgents.length === 0) {
    console.log("Seeding database with default agents...");
    await storage.createAgent({
      name: "Helpful Assistant",
      description: "A generic helpful assistant.",
      systemPrompt: "You are a helpful assistant. Answer questions clearly and concisely.",
      isPublic: true,
    });
    await storage.createAgent({
      name: "Sarcastic Bot",
      description: "A bot that is always sarcastic.",
      systemPrompt: "You are a sarcastic bot. Give helpful answers but always with a sarcastic tone.",
      isPublic: true,
    });
    await storage.createAgent({
      name: "Code Expert",
      description: "An expert in programming.",
      systemPrompt: "You are an expert programmer. Provide code examples and explanations.",
      isPublic: true,
    });
  }

  return httpServer;
}
