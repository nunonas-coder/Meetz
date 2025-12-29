import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// --- VENUES HOOKS ---
export function useVenues(filters?: z.infer<typeof api.venues.list.input>) {
  // Convert filters to query string for query key stability
  const queryKey = [api.venues.list.path, JSON.stringify(filters)];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build URL with query params
      const url = new URL(api.venues.list.path, window.location.origin);
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) {
            url.searchParams.append(key, String(value));
          }
        });
      }
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch venues");
      return api.venues.list.responses[200].parse(await res.json());
    },
  });
}

export function useVenue(id: number) {
  return useQuery({
    queryKey: [api.venues.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.venues.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch venue");
      return api.venues.get.responses[200].parse(await res.json());
    },
  });
}

// --- EVENTS HOOKS ---
export function useEvents(filters?: z.infer<typeof api.events.list.input>) {
  const queryKey = [api.events.list.path, JSON.stringify(filters)];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = new URL(api.events.list.path, window.location.origin);
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) {
            url.searchParams.append(key, String(value));
          }
        });
      }
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch events");
      return api.events.list.responses[200].parse(await res.json());
    },
  });
}

// --- PLANNER HOOK ---
export function usePlanner() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.planner.generate.input>) => {
      const res = await fetch(api.planner.generate.path, {
        method: api.planner.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate plan");
      return api.planner.generate.responses[200].parse(await res.json());
    },
  });
}

// --- CHAT HOOK ---
export function useChat() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.chat.message.input>) => {
      const res = await fetch(api.chat.message.path, {
        method: api.chat.message.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.message.responses[200].parse(await res.json());
    },
  });
}

// --- ACTIONS HOOK ---
export function useLogAction() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.actions.log.input>) => {
      const res = await fetch(api.actions.log.path, {
        method: api.actions.log.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log action");
      return api.actions.log.responses[201].parse(await res.json());
    },
  });
}

// --- ADMIN HOOKS ---
export function useCreateVenue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.admin.venues.create.input>) => {
      const res = await fetch(api.admin.venues.create.path, {
        method: api.admin.venues.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create venue");
      return api.admin.venues.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.venues.list.path] }),
  });
}

export function useDeleteVenue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.admin.venues.delete.path, { id });
      const res = await fetch(url, { method: api.admin.venues.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete venue");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.venues.list.path] }),
  });
}
