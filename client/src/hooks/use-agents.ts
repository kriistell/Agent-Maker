import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertAgent, Agent, Message } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// ============================================
// AGENT HOOKS
// ============================================

export function useAgents() {
  return useQuery({
    queryKey: [api.agents.list.path],
    queryFn: async () => {
      const res = await fetch(api.agents.list.path);
      if (!res.ok) throw new Error("Failed to fetch agents");
      return api.agents.list.responses[200].parse(await res.json());
    },
  });
}

export function useAgent(id: number) {
  return useQuery({
    queryKey: [api.agents.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.agents.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch agent");
      return api.agents.get.responses[200].parse(await res.json());
    },
    enabled: !isNaN(id),
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertAgent) => {
      const validated = api.agents.create.input.parse(data);
      const res = await fetch(api.agents.create.path, {
        method: api.agents.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.agents.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create agent");
      }
      return api.agents.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.agents.list.path] });
      toast({ title: "Success", description: "Agent created successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertAgent>) => {
      const validated = api.agents.update.input.parse(updates);
      const url = buildUrl(api.agents.update.path, { id });
      const res = await fetch(url, {
        method: api.agents.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.agents.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 404) throw new Error("Agent not found");
        throw new Error("Failed to update agent");
      }
      return api.agents.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.agents.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.agents.get.path, data.id] });
      toast({ title: "Success", description: "Agent updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteAgent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.agents.delete.path, { id });
      const res = await fetch(url, { method: api.agents.delete.method });
      if (res.status === 404) throw new Error("Agent not found");
      if (!res.ok) throw new Error("Failed to delete agent");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.agents.list.path] });
      toast({ title: "Success", description: "Agent deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

// ============================================
// CHAT & MESSAGE HOOKS
// ============================================

export function useAgentMessages(agentId: number) {
  return useQuery({
    queryKey: [api.agents.getMessages.path, agentId],
    queryFn: async () => {
      const url = buildUrl(api.agents.getMessages.path, { id: agentId });
      const res = await fetch(url);
      if (res.status === 404) return [];
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.agents.getMessages.responses[200].parse(await res.json());
    },
    enabled: !isNaN(agentId),
    refetchInterval: 5000, // Poll for updates occasionally
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ agentId, content }: { agentId: number; content: string }) => {
      const url = buildUrl(api.agents.chat.path, { id: agentId });
      const res = await fetch(url, {
        method: api.agents.chat.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.agents.chat.responses[200].parse(await res.json());
    },
    // Optimistic updates could be added here, but for now we'll invalidate
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.agents.getMessages.path, variables.agentId] 
      });
    },
  });
}
