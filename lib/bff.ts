import { apiClient } from "./api-client";

export const fetchTournaments = () => apiClient("/api/v1/tournaments");
export const fetchTournament = (id: number) =>
  apiClient(`/api/v1/tournaments/${id}`);
export const fetchTournamentTeams = (id: number) =>
  apiClient(`/api/v1/tournaments/${id}/teams`);

export const fetchMatches = (
  tournamentId: number,
  stage?: string,
  group?: string,
) => {
  const params = new URLSearchParams();
  if (stage) params.set("stage", stage);
  if (group) params.set("group", group);
  const query = params.toString();
  return apiClient(
    `/api/v1/tournaments/${tournamentId}/matches${query ? "?" + query : ""}`,
  );
};
export const fetchMatch = (id: number) => apiClient(`/api/v1/matches/${id}`);

export const fetchStandings = (tournamentId: number, group?: string) => {
  const query = group ? `?group=${group}` : "";
  return apiClient(`/api/v1/tournaments/${tournamentId}/standings${query}`);
};

export const fetchBracket = (tournamentId: number) =>
  apiClient(`/api/v1/tournaments/${tournamentId}/bracket`);

export const fetchTeam = (id: number) => apiClient(`/api/v1/teams/${id}`);

export const login = (email: string, password: string) =>
  apiClient("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
export const register = (username: string, email: string, password: string) =>
  apiClient("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });

export const createPrediction = (
  matchId: number,
  homeScore: number,
  awayScore: number,
  token: string,
) =>
  apiClient(`/api/v1/matches/${matchId}/predictions`, {
    method: "POST",
    body: JSON.stringify({ homeScore, awayScore }),
    token,
  });
export const fetchPrediction = (matchId: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/predictions`, { token });
export const fetchUserPredictions = (token: string, tournamentId?: number) =>
  apiClient(
    `/api/v1/predictions${tournamentId ? "?tournamentId=" + tournamentId : ""}`,
    { token },
  );
export const deletePrediction = (matchId: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/predictions`, {
    method: "DELETE",
    token,
  });

export const addFavorite = (matchId: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/favorite`, { method: "POST", token });
export const removeFavorite = (matchId: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/favorite`, { method: "DELETE", token });
export const fetchFavorites = (token: string) =>
  apiClient("/api/v1/favorites", { token });

export const fetchComments = (matchId: number) =>
  apiClient(`/api/v1/matches/${matchId}/comments`);
export const createComment = (
  matchId: number,
  content: string,
  token: string,
  parentId?: number,
) =>
  apiClient(`/api/v1/matches/${matchId}/comments`, {
    method: "POST",
    body: JSON.stringify({ content, parentId }),
    token,
  });
export const deleteComment = (commentId: number, token: string) =>
  apiClient(`/api/v1/comments/${commentId}`, { method: "DELETE", token });
