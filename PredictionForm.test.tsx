/// <reference types="vitest/globals" />
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { PredictionForm } from "@/components/PredictionForm";

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

describe("PredictionForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("prompts login when no token", async () => {
    render(<PredictionForm matchId={1} matchStatus="scheduled" />);

    await waitFor(() => {
      expect(screen.getByText(/请先/)).toBeInTheDocument();
    });
  });

  it("shows locked state for non-scheduled match", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => null,
    } as any);

    render(<PredictionForm matchId={1} matchStatus="completed" />);

    await waitFor(() => {
      expect(screen.getByText(/预测已锁定/)).toBeInTheDocument();
    });
  });

  it("shows prediction form for scheduled match with no existing prediction", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => null,
    } as any);

    render(<PredictionForm matchId={1} matchStatus="scheduled" />);

    await waitFor(() => {
      expect(screen.getByText(/提交预测/)).toBeInTheDocument();
    });
  });
});
