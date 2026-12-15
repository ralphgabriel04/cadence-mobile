import { act, renderHook, waitFor } from "@testing-library/react-native";

import { useProgramPlan } from "@/hooks/use-program-plan";
import { useTodaySession } from "@/hooks/use-today-session";
import { createMemoryStore } from "@/services/local-store";
import { createTodayCache } from "@/services/today-cache";
import type { ProgramPlanState } from "@/types/program-plan";
import type { TodayScreenData } from "@/types/today-screen";

jest.mock("@/providers/auth-provider", () => ({
  useAuth: () => ({ state: { status: "ready", profile: { id: "athlete-a" } } }),
}));

const mockFetchToday = jest.fn();
jest.mock("@/services/today-session", () => {
  const actual = jest.requireActual("@/services/today-session");
  return { ...actual, fetchTodayScreen: (...a: unknown[]) => mockFetchToday(...a) };
});

const mockFetchPlan = jest.fn();
jest.mock("@/services/program-plan", () => ({
  fetchProgramPlan: (...a: unknown[]) => mockFetchPlan(...a),
}));

const network = { ok: false, failure: { kind: "network", message: "offline" } } as const;
const expired = { ok: false, failure: { kind: "unauthenticated" } } as const;

function today(firstName: string): TodayScreenData {
  return {
    athleteFirstName: firstName,
    date: "2026-08-18",
    today: { state: "no-active-program" },
    week: {
      weekNumber: null,
      days: [1, 2, 3, 4, 5, 6, 7].map((d) => ({ dayOfWeek: d, isToday: d === 2, state: "rest" })),
      completedCount: 0,
      scheduledCount: 0,
    },
    lastSession: null,
    outlook: null,
  };
}

beforeEach(() => jest.clearAllMocks());

describe("useTodaySession, failed pull-to-refresh", () => {
  const setup = async () => {
    const cache = createTodayCache(createMemoryStore());
    mockFetchToday.mockResolvedValueOnce({ ok: true, data: today("Félix") });
    const hook = renderHook(() => useTodaySession({ onDate: "2026-08-18", cache }));
    await waitFor(() => expect(hook.result.current.state.status).toBe("ready"));
    return { ...hook, cache };
  };

  it("keeps the content on screen and flags the failure", async () => {
    const { result } = await setup();
    mockFetchToday.mockResolvedValueOnce(network);
    act(() => result.current.refetch());

    await waitFor(() => {
      const s = result.current.state;
      expect(s.status === "ready" && s.refreshFailed?.kind).toBe("network");
    });
    const s = result.current.state;
    expect(s.status === "ready" && s.data.athleteFirstName).toBe("Félix");
    // What was on screen is fresher than any offline copy: not swapped for it.
    expect(s.status === "ready" && s.offline).toBeUndefined();
  });

  it("keeps the offline flag while refreshing an offline copy", async () => {
    const cache = createTodayCache(createMemoryStore());
    cache.save("athlete-a", today("Félix"));
    mockFetchToday.mockResolvedValueOnce(network);
    const { result } = renderHook(() => useTodaySession({ onDate: "2026-08-18", cache }));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    mockFetchToday.mockReturnValueOnce(new Promise(() => undefined));
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current.state.status).toBe("refreshing"));
    const s = result.current.state;
    expect(s.status === "refreshing" && s.offline?.savedAt).toEqual(expect.any(String));
  });

  it("clears the failure on the next successful refresh", async () => {
    const { result } = await setup();
    mockFetchToday.mockResolvedValueOnce(network);
    act(() => result.current.refetch());
    await waitFor(() => {
      const s = result.current.state;
      expect(s.status === "ready" && s.refreshFailed).toBeTruthy();
    });

    mockFetchToday.mockResolvedValueOnce({ ok: true, data: today("Léa") });
    act(() => result.current.refetch());
    await waitFor(() => {
      const s = result.current.state;
      expect(s.status === "ready" && s.data.athleteFirstName).toBe("Léa");
    });
    const s = result.current.state;
    expect(s.status === "ready" && s.refreshFailed).toBeUndefined();
  });

  it("drops the content when the session expired", async () => {
    const { result } = await setup();
    mockFetchToday.mockResolvedValueOnce(expired);
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current.state.status).toBe("error"));
  });

  it("still shows the full error when the first load fails", async () => {
    mockFetchToday.mockResolvedValueOnce(network);
    const { result } = renderHook(() =>
      useTodaySession({ onDate: "2026-08-18", cache: createTodayCache(createMemoryStore()) }),
    );
    await waitFor(() => expect(result.current.state.status).toBe("error"));
  });
});

describe("useProgramPlan, failed pull-to-refresh", () => {
  const plan: ProgramPlanState = { kind: "no-active-program" };

  const setup = async () => {
    mockFetchPlan.mockResolvedValueOnce({ ok: true, state: plan });
    const hook = renderHook(() => useProgramPlan({ onDate: "2026-08-18" }));
    await waitFor(() => expect(hook.result.current.state.status).toBe("ready"));
    return hook;
  };

  it("keeps the plan on screen and flags the failure", async () => {
    const { result } = await setup();
    mockFetchPlan.mockResolvedValueOnce(network);
    act(() => result.current.refetch());

    await waitFor(() => {
      const s = result.current.state;
      expect(s.status === "ready" && s.refreshFailed?.kind).toBe("network");
    });
    const s = result.current.state;
    expect(s.status === "ready" && s.plan).toBe(plan);
  });

  it("clears the failure on the next successful refresh", async () => {
    const { result } = await setup();
    mockFetchPlan.mockResolvedValueOnce(network);
    act(() => result.current.refetch());
    await waitFor(() => {
      const s = result.current.state;
      expect(s.status === "ready" && s.refreshFailed).toBeTruthy();
    });

    mockFetchPlan.mockResolvedValueOnce({ ok: true, state: plan });
    act(() => result.current.refetch());
    await waitFor(() => {
      const s = result.current.state;
      expect(s.status === "ready" && s.refreshFailed === undefined).toBe(true);
    });
  });

  it("drops the plan when the session expired", async () => {
    const { result } = await setup();
    mockFetchPlan.mockResolvedValueOnce(expired);
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current.state.status).toBe("error"));
  });

  it("still shows the full error when the first load fails", async () => {
    mockFetchPlan.mockResolvedValueOnce(network);
    const { result } = renderHook(() => useProgramPlan({ onDate: "2026-08-18" }));
    await waitFor(() => expect(result.current.state.status).toBe("error"));
  });
});
