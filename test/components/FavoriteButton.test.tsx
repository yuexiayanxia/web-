import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { FavoriteButton } from "@/components/FavoriteButton";

// Mock fetch globally
const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

describe("FavoriteButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("shows loading state initially", () => {
    mockFetch.mockImplementation(() => new Promise(() => {})); // never resolves
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    render(<FavoriteButton matchId={1} />);
    expect(screen.getByText("...")).toBeInTheDocument();
  });

  it("prompts login when no token", async () => {
    render(<FavoriteButton matchId={1} />);

    await waitFor(() => {
      expect(screen.getByText("收藏")).toBeInTheDocument();
    });
  });

  it("shows favorited state when team is in favorites", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        { id: 1, homeTeam: { name: "Brazil" }, awayTeam: { name: "Germany" } },
        {
          id: 2,
          homeTeam: { name: "Argentina" },
          awayTeam: { name: "France" },
        },
      ],
    } as any);

    render(<FavoriteButton matchId={1} />);

    await waitFor(() => {
      expect(screen.getByText("已收藏")).toBeInTheDocument();
    });
  });

  it("shows unfavorited state when team is not in favorites", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 2,
          homeTeam: { name: "Argentina" },
          awayTeam: { name: "France" },
        },
      ],
    } as any);

    render(<FavoriteButton matchId={1} />);

    await waitFor(() => {
      expect(screen.getByText("收藏")).toBeInTheDocument();
    });
  });

  it("handles API error gracefully", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    render(<FavoriteButton matchId={1} />);

    await waitFor(() => {
      expect(screen.getByText(/Network error/)).toBeInTheDocument();
    });
  });

  it("toggles to favorited on add click", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, username: "test" }));

    // Initial fetch: not favorited
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as any);

    render(<FavoriteButton matchId={1} />);

    await waitFor(() => {
      expect(screen.getByText("收藏")).toBeInTheDocument();
    });

    // Click to favorite
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    } as any);

    fireEvent.click(screen.getByText("收藏"));

    await waitFor(() => {
      expect(screen.getByText("已收藏")).toBeInTheDocument();
    });
  });
});
