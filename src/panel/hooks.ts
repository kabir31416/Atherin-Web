import { useOutletContext } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Settings, User } from "./types";

export const useMe = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ user: User }>("GET", "/me").then((r) => r.user),
    retry: false,
    staleTime: 60_000,
  });

export const useSettings = () =>
  useQuery({
    queryKey: ["settings"],
    queryFn: () => api<{ settings: Settings; paymentMethods: string[] }>("GET", "/settings"),
    staleTime: 5 * 60_000,
  });

/** Mutation that invalidates the given query keys on success */
export const useAction = <TVars, TResult = unknown>(fn: (v: TVars) => Promise<TResult>, invalidate: string[][] = []) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: k })),
  });
};
/** The signed-in user, from the panel layout */
export const usePanelUser = () => useOutletContext<{ user: User }>().user;
