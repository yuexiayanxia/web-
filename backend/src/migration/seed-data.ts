export interface SeedTournament {
  name: string;
  year: number;
  hostCountry: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'ongoing' | 'completed';
}

export interface SeedTeam {
  name: string;
  code: string;
  flagUrl: string;
}

export interface SeedTournamentTeam {
  teamCode: string;
  groupName: string;
}

export interface SeedMatch {
  stage: string;
  groupName: string | null;
  homeTeamCode: string;
  awayTeamCode: string;
  matchDate: string;
  venue: string;
  status: 'scheduled' | 'ongoing' | 'completed';
  homeScore: number | null;
  awayScore: number | null;
  bracketPosition?: number | null;
}

export interface SeedData {
  tournament: SeedTournament;
  teams: SeedTeam[];
  tournamentTeams: SeedTournamentTeam[];
  matches: SeedMatch[];
}
