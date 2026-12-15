import { useCallback, useEffect, useRef, useState } from "react";

import { fetchProgramPlan } from "@/services/program-plan";
import type { ProgramPlanFailure, ProgramPlanState } from "@/types/program-plan";
import { localDateISO } from "@/utils/local-date";

export type ProgramPlanViewState =
  | { status: "loading" }
  | { status: "refreshing"; plan: ProgramPlanState }
  | {
      status: "ready";
      plan: ProgramPlanState;
      /**
       * Set when a refresh failed and `plan` is what was already on screen:
       * the screen keeps it and shows a light error instead of a full one.
       */
      refreshFailed?: ProgramPlanFailure;
    }
  | { status: "error"; failure: ProgramPlanFailure };

/**
 * Loads the athlete's full plan.
 *
 * Same shape as useTodaySession: `refreshing` keeps the current content on
 * screen during a pull-to-refresh instead of blanking it, and the union means a
 * screen cannot render "ready" while holding nothing.
 *
 * No midnight rollover here, unlike the home screen. The plan changes state at
 * most once a day and the whole view is scrolled manually, so a timer would wake
 * the device to redraw a screen nobody is looking at. `refetch` on focus is the
 * screen's job.
 */
export function useProgramPlan(options?: { onDate?: string }): {
  state: ProgramPlanViewState;
  refetch: () => void;
} {
  const onDate = options?.onDate;
  const [state, setState] = useState<ProgramPlanViewState>({ status: "loading" });

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // The plan last put on screen, so a failed refresh can keep it. A ref, not
  // a read of `state`: load runs async and must see the latest value.
  const shown = useRef<ProgramPlanState | null>(null);

  const load = useCallback(
    async (mode: "initial" | "refresh") => {
      const previous = mode === "refresh" ? shown.current : null;
      if (!previous) shown.current = null;
      setState(previous ? { status: "refreshing", plan: previous } : { status: "loading" });

      const result = await fetchProgramPlan({ onDate: onDate ?? localDateISO() });
      if (!mounted.current) return;

      if (result.ok) {
        shown.current = result.state;
        setState({ status: "ready", plan: result.state });
        return;
      }

      // A failed refresh keeps what is on screen, with a light error -- except
      // for an expired session, which must not keep showing data.
      if (previous && result.failure.kind !== "unauthenticated") {
        setState({ status: "ready", plan: previous, refreshFailed: result.failure });
        return;
      }

      shown.current = null;
      setState({ status: "error", failure: result.failure });
    },
    [onDate],
  );

  useEffect(() => {
    void load("initial");
  }, [load]);

  const refetch = useCallback(() => {
    void load("refresh");
  }, [load]);

  return { state, refetch };
}
