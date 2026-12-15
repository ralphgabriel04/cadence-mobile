import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "@/providers/auth-provider";
import { todayCache, type TodayCache } from "@/services/today-cache";
import { flushPendingCompletion } from "@/services/training-sync";
import {
  fetchTodayScreen,
  type TodaySessionFailure,
} from "@/services/today-session";
import type { TodayScreenData } from "@/types/today-screen";
import { localDateISO } from "@/utils/local-date";

/**
 * Same shape as the auth provider's state: a discriminated union, so a screen
 * cannot render "ready" while holding no data.
 */
export type TodaySessionState =
  | { status: "loading" }
  | { status: "refreshing"; data: TodayScreenData; offline?: OfflineInfo }
  | {
      status: "ready";
      data: TodayScreenData;
      offline?: OfflineInfo;
      /**
       * Set when a refresh failed and `data` is what was already on screen:
       * the screen keeps it and shows a light error instead of a full one.
       */
      refreshFailed?: TodaySessionFailure;
    }
  | { status: "error"; failure: TodaySessionFailure };

/** What a refresh started from: the content on screen, kept if the refresh fails. */
type Shown = { data: TodayScreenData; offline?: OfflineInfo };

/**
 * Set when `data` is the last copy kept on the phone because the network
 * failed (story 4.1, criterion 4). `savedAt` is when that copy was fetched.
 */
export type OfflineInfo = { savedAt: string };

/**
 * Loads the home-screen payload for the athlete's local date.
 *
 * `refreshing` is distinct from `loading` so a pull-to-refresh keeps the current
 * content on screen instead of blanking it -- the first load has nothing to
 * show, a refresh does.
 *
 * Refetching when the screen regains focus is left to the screen, which knows
 * its own navigation context. This hook only reacts to the date changing, which
 * matters for an app left open past midnight: without it the athlete would still
 * be looking at yesterday's session.
 */
export function useTodaySession(options?: { onDate?: string; cache?: TodayCache }): {
  state: TodaySessionState;
  refetch: () => void;
} {
  const explicitDate = options?.onDate;
  const { state: auth } = useAuth();
  const athleteId = auth.status === "ready" ? auth.profile.id : "";
  // Held in a ref: a caller passing a fresh object each render must not retrigger the load.
  const cacheRef = useRef(options?.cache);
  const [date, setDate] = useState(() => explicitDate ?? localDateISO());
  const [state, setState] = useState<TodaySessionState>({ status: "loading" });

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // A caller-supplied date wins, and changing it refetches.
  useEffect(() => {
    if (explicitDate !== undefined) setDate(explicitDate);
  }, [explicitDate]);

  // Roll over at midnight for a session left open. One minute of granularity is
  // plenty and costs nothing; a shorter interval would wake the device for no
  // reason.
  useEffect(() => {
    if (explicitDate !== undefined) return;
    const id = setInterval(() => {
      const today = localDateISO();
      setDate((current) => (current === today ? current : today));
    }, 60_000);
    return () => clearInterval(id);
  }, [explicitDate]);

  // The content last put on screen, so a failed refresh can keep it. A ref, not
  // a read of `state`: load runs async and must see the latest value.
  const shown = useRef<Shown | null>(null);

  const load = useCallback(
    async (mode: "initial" | "refresh") => {
      const previous = mode === "refresh" ? shown.current : null;
      if (!previous) shown.current = null;
      setState(
        previous
          ? { status: "refreshing", data: previous.data, offline: previous.offline }
          : { status: "loading" },
      );

      // A session finished without network goes out first (story 5.5,
      // criterion 5), so the screen below can already show it as done.
      if (athleteId) await flushPendingCompletion(athleteId).catch(() => undefined);
      if (!mounted.current) return;

      const result = await fetchTodayScreen({ onDate: date });
      if (!mounted.current) return;

      const store = cacheRef.current ?? safeCache();
      if (result.ok) {
        store?.save(athleteId, result.data);
        shown.current = { data: result.data };
        setState({ status: "ready", data: result.data });
        return;
      }

      // A failed refresh keeps what is on screen, with a light error. Not the
      // offline copy: it is at best as recent as what is shown, often older.
      // Not for an expired session either, which must not keep showing data.
      if (previous && result.failure.kind !== "unauthenticated") {
        setState({ status: "ready", ...previous, refreshFailed: result.failure });
        return;
      }

      // No network: show the last copy this account fetched, flagged offline.
      // Only for a network failure -- an expired session must not show data.
      if (result.failure.kind === "network" && store) {
        const cached = await store.read(athleteId);
        if (!mounted.current) return;
        if (cached) {
          const offline = { savedAt: cached.savedAt };
          shown.current = { data: cached.data, offline };
          setState({ status: "ready", data: cached.data, offline });
          return;
        }
      }
      shown.current = null;
      setState({ status: "error", failure: result.failure });
    },
    [date, athleteId],
  );

  useEffect(() => {
    void load("initial");
  }, [load]);

  const refetch = useCallback(() => {
    void load("refresh");
  }, [load]);

  return { state, refetch };
}

/** The shared cache, or null when the device storage cannot be opened. */
function safeCache(): TodayCache | null {
  try {
    return todayCache();
  } catch {
    return null;
  }
}
