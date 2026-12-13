import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  ActionPayload,
  CaseEvent,
  DeclarationDetail,
  DeclarationFilters,
  DeclarationListResponse,
} from "../types";
import { buildQuery, request } from "./client";

const keys = {
  all: ["declarations"] as const,
  list: (filters: DeclarationFilters) => ["declarations", "list", filters] as const,
  detail: (id: string) => ["declarations", "detail", id] as const,
};

export function useDeclarations(filters: DeclarationFilters) {
  return useQuery<DeclarationListResponse>({
    queryKey: keys.list(filters),
    queryFn: () => request<DeclarationListResponse>(`/declarations${buildQuery(filters)}`),
    placeholderData: (previous) => previous,
  });
}

export function useDeclaration(id: string | null) {
  return useQuery<DeclarationDetail>({
    queryKey: id ? keys.detail(id) : ["declarations", "detail", "none"],
    queryFn: () => request<DeclarationDetail>(`/declarations/${id}`),
    enabled: id !== null,
  });
}

export function useDeclarationAction(id: string | null) {
  const queryClient = useQueryClient();
  return useMutation<CaseEvent, Error, ActionPayload>({
    mutationFn: (payload) =>
      request<CaseEvent>(`/declarations/${id}/actions`, {
        method: "POST",
        body: { actor: "analyst@workbench.local", ...payload },
      }),
    onSuccess: () => {
      if (id) {
        queryClient.invalidateQueries({ queryKey: keys.detail(id) });
      }
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
}
