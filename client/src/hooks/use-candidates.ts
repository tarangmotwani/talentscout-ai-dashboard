import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { CandidateWithDetails } from "@shared/schema";

export function useCandidates() {
  return useQuery({
    queryKey: [api.candidates.list.path],
    queryFn: async () => {
      const res = await fetch(api.candidates.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch candidates");
      // The schema says custom<any> but practically it returns CandidateWithDetails[]
      const data = await res.json();
      return data as CandidateWithDetails[];
    },
  });
}

export function useCandidate(id: number) {
  return useQuery({
    queryKey: [api.candidates.get.path, id],
    queryFn: async () => {
      // Need to construct URL manually or use a helper if params are needed in path
      const url = api.candidates.get.path.replace(':id', String(id));
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch candidate");
      const data = await res.json();
      return data as CandidateWithDetails;
    },
    enabled: !!id,
  });
}

export function useSeedCandidates() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.seed.generate.path, {
        method: api.seed.generate.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate candidates");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.candidates.list.path] });
    },
  });
}
