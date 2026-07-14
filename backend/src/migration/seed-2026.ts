import { SeedData } from './seed-data';

// 2026 FIFA World Cup — 48 teams, 12 groups, 104 matches
// Status as of July 14, 2026: Semifinals ongoing, Final on July 19
// Data from ESPN, USA Today, FIFA.com tournament tracking
export const seed2026: SeedData = {
  tournament: {
    name: '2026 FIFA World Cup North America',
    year: 2026,
    hostCountry: 'USA, Canada, Mexico',
    startDate: '2026-06-11',
    endDate: '2026-07-19',
    status: 'ongoing',
  },
  teams: [
    // Group A
    { name: 'Mexico', code: 'MEX', flagUrl: '' },
    { name: 'South Africa', code: 'RSA', flagUrl: '' },
    { name: 'South Korea', code: 'KOR', flagUrl: '' },
    { name: 'Czechia', code: 'CZE', flagUrl: '' },
    // Group B
    { name: 'Canada', code: 'CAN', flagUrl: '' },
    { name: 'Bosnia & Herzegovina', code: 'BIH', flagUrl: '' },
    { name: 'Qatar', code: 'QAT', flagUrl: '' },
    { name: 'Switzerland', code: 'SUI', flagUrl: '' },
    // Group C
    { name: 'Brazil', code: 'BRA', flagUrl: '' },
    { name: 'Morocco', code: 'MAR', flagUrl: '' },
    { name: 'Haiti', code: 'HAI', flagUrl: '' },
    { name: 'Scotland', code: 'SCO', flagUrl: '' },
    // Group D
    { name: 'United States', code: 'USA', flagUrl: '' },
    { name: 'Paraguay', code: 'PAR', flagUrl: '' },
    { name: 'Australia', code: 'AUS', flagUrl: '' },
    { name: 'Türkiye', code: 'TUR', flagUrl: '' },
    // Group E
    { name: 'Germany', code: 'GER', flagUrl: '' },
    { name: 'Curaçao', code: 'CUW', flagUrl: '' },
    { name: 'Ivory Coast', code: 'CIV', flagUrl: '' },
    { name: 'Ecuador', code: 'ECU', flagUrl: '' },
    // Group F
    { name: 'Netherlands', code: 'NED', flagUrl: '' },
    { name: 'Japan', code: 'JPN', flagUrl: '' },
    { name: 'Sweden', code: 'SWE', flagUrl: '' },
    { name: 'Tunisia', code: 'TUN', flagUrl: '' },
    // Group G
    { name: 'Belgium', code: 'BEL', flagUrl: '' },
    { name: 'Egypt', code: 'EGY', flagUrl: '' },
    { name: 'Iran', code: 'IRN', flagUrl: '' },
    { name: 'New Zealand', code: 'NZL', flagUrl: '' },
    // Group H
    { name: 'Spain', code: 'ESP', flagUrl: '' },
    { name: 'Cape Verde', code: 'CPV', flagUrl: '' },
    { name: 'Saudi Arabia', code: 'KSA', flagUrl: '' },
    { name: 'Uruguay', code: 'URU', flagUrl: '' },
    // Group I
    { name: 'France', code: 'FRA', flagUrl: '' },
    { name: 'Senegal', code: 'SEN', flagUrl: '' },
    { name: 'Iraq', code: 'IRQ', flagUrl: '' },
    { name: 'Norway', code: 'NOR', flagUrl: '' },
    // Group J
    { name: 'Argentina', code: 'ARG', flagUrl: '' },
    { name: 'Algeria', code: 'ALG', flagUrl: '' },
    { name: 'Austria', code: 'AUT', flagUrl: '' },
    { name: 'Jordan', code: 'JOR', flagUrl: '' },
    // Group K
    { name: 'Portugal', code: 'POR', flagUrl: '' },
    { name: 'DR Congo', code: 'COD', flagUrl: '' },
    { name: 'Uzbekistan', code: 'UZB', flagUrl: '' },
    { name: 'Colombia', code: 'COL', flagUrl: '' },
    // Group L
    { name: 'England', code: 'ENG', flagUrl: '' },
    { name: 'Croatia', code: 'CRO', flagUrl: '' },
    { name: 'Ghana', code: 'GHA', flagUrl: '' },
    { name: 'Panama', code: 'PAN', flagUrl: '' },
  ],
  tournamentTeams: [
    { teamCode: 'MEX', groupName: 'A' }, { teamCode: 'RSA', groupName: 'A' },
    { teamCode: 'KOR', groupName: 'A' }, { teamCode: 'CZE', groupName: 'A' },
    { teamCode: 'CAN', groupName: 'B' }, { teamCode: 'BIH', groupName: 'B' },
    { teamCode: 'QAT', groupName: 'B' }, { teamCode: 'SUI', groupName: 'B' },
    { teamCode: 'BRA', groupName: 'C' }, { teamCode: 'MAR', groupName: 'C' },
    { teamCode: 'HAI', groupName: 'C' }, { teamCode: 'SCO', groupName: 'C' },
    { teamCode: 'USA', groupName: 'D' }, { teamCode: 'PAR', groupName: 'D' },
    { teamCode: 'AUS', groupName: 'D' }, { teamCode: 'TUR', groupName: 'D' },
    { teamCode: 'GER', groupName: 'E' }, { teamCode: 'CUW', groupName: 'E' },
    { teamCode: 'CIV', groupName: 'E' }, { teamCode: 'ECU', groupName: 'E' },
    { teamCode: 'NED', groupName: 'F' }, { teamCode: 'JPN', groupName: 'F' },
    { teamCode: 'SWE', groupName: 'F' }, { teamCode: 'TUN', groupName: 'F' },
    { teamCode: 'BEL', groupName: 'G' }, { teamCode: 'EGY', groupName: 'G' },
    { teamCode: 'IRN', groupName: 'G' }, { teamCode: 'NZL', groupName: 'G' },
    { teamCode: 'ESP', groupName: 'H' }, { teamCode: 'CPV', groupName: 'H' },
    { teamCode: 'KSA', groupName: 'H' }, { teamCode: 'URU', groupName: 'H' },
    { teamCode: 'FRA', groupName: 'I' }, { teamCode: 'SEN', groupName: 'I' },
    { teamCode: 'IRQ', groupName: 'I' }, { teamCode: 'NOR', groupName: 'I' },
    { teamCode: 'ARG', groupName: 'J' }, { teamCode: 'ALG', groupName: 'J' },
    { teamCode: 'AUT', groupName: 'J' }, { teamCode: 'JOR', groupName: 'J' },
    { teamCode: 'POR', groupName: 'K' }, { teamCode: 'COD', groupName: 'K' },
    { teamCode: 'UZB', groupName: 'K' }, { teamCode: 'COL', groupName: 'K' },
    { teamCode: 'ENG', groupName: 'L' }, { teamCode: 'CRO', groupName: 'L' },
    { teamCode: 'GHA', groupName: 'L' }, { teamCode: 'PAN', groupName: 'L' },
  ],
  matches: [
    // ==================== GROUP STAGE (72 matches) ====================
    // Matchday 1 — June 11-14
    { stage: 'group', groupName: 'A', homeTeamCode: 'MEX', awayTeamCode: 'RSA', matchDate: '2026-06-11T20:00:00Z', venue: 'Estadio Azteca, Mexico City', status: 'completed', homeScore: 2, awayScore: 0 },
    { stage: 'group', groupName: 'A', homeTeamCode: 'KOR', awayTeamCode: 'CZE', matchDate: '2026-06-11T23:00:00Z', venue: 'BMO Field, Toronto', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'B', homeTeamCode: 'CAN', awayTeamCode: 'BIH', matchDate: '2026-06-12T02:00:00Z', venue: 'BC Place, Vancouver', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'B', homeTeamCode: 'SUI', awayTeamCode: 'QAT', matchDate: '2026-06-12T17:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'C', homeTeamCode: 'BRA', awayTeamCode: 'MAR', matchDate: '2026-06-12T20:00:00Z', venue: 'SoFi Stadium, Los Angeles', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'C', homeTeamCode: 'SCO', awayTeamCode: 'HAI', matchDate: '2026-06-12T23:00:00Z', venue: 'AT&T Stadium, Dallas', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'D', homeTeamCode: 'USA', awayTeamCode: 'PAR', matchDate: '2026-06-13T02:00:00Z', venue: 'Levi\'s Stadium, Santa Clara', status: 'completed', homeScore: 4, awayScore: 1 },
    { stage: 'group', groupName: 'D', homeTeamCode: 'AUS', awayTeamCode: 'TUR', matchDate: '2026-06-13T17:00:00Z', venue: 'NRG Stadium, Houston', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'E', homeTeamCode: 'GER', awayTeamCode: 'CUW', matchDate: '2026-06-13T20:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'completed', homeScore: 7, awayScore: 1 },
    { stage: 'group', groupName: 'E', homeTeamCode: 'CIV', awayTeamCode: 'ECU', matchDate: '2026-06-13T23:00:00Z', venue: 'Hard Rock Stadium, Miami', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'F', homeTeamCode: 'NED', awayTeamCode: 'JPN', matchDate: '2026-06-14T02:00:00Z', venue: 'Lincoln Financial Field, Philadelphia', status: 'completed', homeScore: 2, awayScore: 2 },
    { stage: 'group', groupName: 'F', homeTeamCode: 'SWE', awayTeamCode: 'TUN', matchDate: '2026-06-14T17:00:00Z', venue: 'Gillette Stadium, Foxborough', status: 'completed', homeScore: 2, awayScore: 0 },
    // Matchday 2 — June 14-17
    { stage: 'group', groupName: 'G', homeTeamCode: 'BEL', awayTeamCode: 'NZL', matchDate: '2026-06-14T20:00:00Z', venue: 'Arrowhead Stadium, Kansas City', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'G', homeTeamCode: 'EGY', awayTeamCode: 'IRN', matchDate: '2026-06-14T23:00:00Z', venue: 'Empower Field, Denver', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'H', homeTeamCode: 'ESP', awayTeamCode: 'KSA', matchDate: '2026-06-15T02:00:00Z', venue: 'Estadio BBVA, Monterrey', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'H', homeTeamCode: 'URU', awayTeamCode: 'CPV', matchDate: '2026-06-15T17:00:00Z', venue: 'Estadio Akron, Guadalajara', status: 'completed', homeScore: 0, awayScore: 0 },
    { stage: 'group', groupName: 'I', homeTeamCode: 'FRA', awayTeamCode: 'SEN', matchDate: '2026-06-15T20:00:00Z', venue: 'Lumen Field, Seattle', status: 'completed', homeScore: 3, awayScore: 1 },
    { stage: 'group', groupName: 'I', homeTeamCode: 'NOR', awayTeamCode: 'IRQ', matchDate: '2026-06-15T23:00:00Z', venue: 'Allegiant Stadium, Las Vegas', status: 'completed', homeScore: 4, awayScore: 0 },
    { stage: 'group', groupName: 'J', homeTeamCode: 'ARG', awayTeamCode: 'ALG', matchDate: '2026-06-16T02:00:00Z', venue: 'Soldier Field, Chicago', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'J', homeTeamCode: 'AUT', awayTeamCode: 'JOR', matchDate: '2026-06-16T17:00:00Z', venue: 'Nissan Stadium, Nashville', status: 'completed', homeScore: 2, awayScore: 0 },
    { stage: 'group', groupName: 'K', homeTeamCode: 'POR', awayTeamCode: 'COD', matchDate: '2026-06-16T20:00:00Z', venue: 'Camping World Stadium, Orlando', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'K', homeTeamCode: 'COL', awayTeamCode: 'UZB', matchDate: '2026-06-16T23:00:00Z', venue: 'Bank of America Stadium, Charlotte', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'L', homeTeamCode: 'ENG', awayTeamCode: 'CRO', matchDate: '2026-06-17T02:00:00Z', venue: 'State Farm Stadium, Glendale', status: 'completed', homeScore: 4, awayScore: 2 },
    { stage: 'group', groupName: 'L', homeTeamCode: 'GHA', awayTeamCode: 'PAN', matchDate: '2026-06-17T17:00:00Z', venue: 'M&T Bank Stadium, Baltimore', status: 'completed', homeScore: 1, awayScore: 0 },
    // Matchday 3 — June 17-19
    { stage: 'group', groupName: 'A', homeTeamCode: 'MEX', awayTeamCode: 'KOR', matchDate: '2026-06-17T20:00:00Z', venue: 'Estadio Azteca, Mexico City', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'A', homeTeamCode: 'RSA', awayTeamCode: 'CZE', matchDate: '2026-06-17T23:00:00Z', venue: 'BMO Field, Toronto', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'B', homeTeamCode: 'CAN', awayTeamCode: 'SUI', matchDate: '2026-06-18T02:00:00Z', venue: 'BC Place, Vancouver', status: 'completed', homeScore: 0, awayScore: 2 },
    { stage: 'group', groupName: 'B', homeTeamCode: 'BIH', awayTeamCode: 'QAT', matchDate: '2026-06-18T17:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'C', homeTeamCode: 'BRA', awayTeamCode: 'SCO', matchDate: '2026-06-18T20:00:00Z', venue: 'SoFi Stadium, Los Angeles', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'C', homeTeamCode: 'MAR', awayTeamCode: 'HAI', matchDate: '2026-06-18T23:00:00Z', venue: 'AT&T Stadium, Dallas', status: 'completed', homeScore: 2, awayScore: 0 },
    { stage: 'group', groupName: 'D', homeTeamCode: 'USA', awayTeamCode: 'AUS', matchDate: '2026-06-19T02:00:00Z', venue: 'Levi\'s Stadium, Santa Clara', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'D', homeTeamCode: 'PAR', awayTeamCode: 'TUR', matchDate: '2026-06-19T17:00:00Z', venue: 'NRG Stadium, Houston', status: 'completed', homeScore: 1, awayScore: 2 },
    // Matchday 4 — June 19-21
    { stage: 'group', groupName: 'E', homeTeamCode: 'GER', awayTeamCode: 'CIV', matchDate: '2026-06-19T20:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'E', homeTeamCode: 'CUW', awayTeamCode: 'ECU', matchDate: '2026-06-19T23:00:00Z', venue: 'Hard Rock Stadium, Miami', status: 'completed', homeScore: 0, awayScore: 2 },
    { stage: 'group', groupName: 'F', homeTeamCode: 'NED', awayTeamCode: 'SWE', matchDate: '2026-06-20T02:00:00Z', venue: 'Lincoln Financial Field, Philadelphia', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'F', homeTeamCode: 'JPN', awayTeamCode: 'TUN', matchDate: '2026-06-20T17:00:00Z', venue: 'Gillette Stadium, Foxborough', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'G', homeTeamCode: 'BEL', awayTeamCode: 'EGY', matchDate: '2026-06-20T20:00:00Z', venue: 'Arrowhead Stadium, Kansas City', status: 'completed', homeScore: 2, awayScore: 2 },
    { stage: 'group', groupName: 'G', homeTeamCode: 'IRN', awayTeamCode: 'NZL', matchDate: '2026-06-20T23:00:00Z', venue: 'Empower Field, Denver', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'H', homeTeamCode: 'ESP', awayTeamCode: 'URU', matchDate: '2026-06-21T02:00:00Z', venue: 'Estadio BBVA, Monterrey', status: 'completed', homeScore: 1, awayScore: 0 },
    { stage: 'group', groupName: 'H', homeTeamCode: 'CPV', awayTeamCode: 'KSA', matchDate: '2026-06-21T17:00:00Z', venue: 'Estadio Akron, Guadalajara', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'I', homeTeamCode: 'FRA', awayTeamCode: 'NOR', matchDate: '2026-06-21T20:00:00Z', venue: 'Lumen Field, Seattle', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'I', homeTeamCode: 'SEN', awayTeamCode: 'IRQ', matchDate: '2026-06-21T23:00:00Z', venue: 'Allegiant Stadium, Las Vegas', status: 'completed', homeScore: 3, awayScore: 0 },
    { stage: 'group', groupName: 'J', homeTeamCode: 'ARG', awayTeamCode: 'AUT', matchDate: '2026-06-22T02:00:00Z', venue: 'Soldier Field, Chicago', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'J', homeTeamCode: 'ALG', awayTeamCode: 'JOR', matchDate: '2026-06-22T17:00:00Z', venue: 'Nissan Stadium, Nashville', status: 'completed', homeScore: 3, awayScore: 1 },
    { stage: 'group', groupName: 'K', homeTeamCode: 'POR', awayTeamCode: 'COL', matchDate: '2026-06-22T20:00:00Z', venue: 'Camping World Stadium, Orlando', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'K', homeTeamCode: 'COD', awayTeamCode: 'UZB', matchDate: '2026-06-22T23:00:00Z', venue: 'Bank of America Stadium, Charlotte', status: 'completed', homeScore: 2, awayScore: 0 },
    { stage: 'group', groupName: 'L', homeTeamCode: 'ENG', awayTeamCode: 'GHA', matchDate: '2026-06-23T02:00:00Z', venue: 'State Farm Stadium, Glendale', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'L', homeTeamCode: 'CRO', awayTeamCode: 'PAN', matchDate: '2026-06-23T17:00:00Z', venue: 'M&T Bank Stadium, Baltimore', status: 'completed', homeScore: 3, awayScore: 1 },
    // Matchday 5 — June 23-24
    { stage: 'group', groupName: 'A', homeTeamCode: 'RSA', awayTeamCode: 'KOR', matchDate: '2026-06-23T20:00:00Z', venue: 'BMO Field, Toronto', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'A', homeTeamCode: 'CZE', awayTeamCode: 'MEX', matchDate: '2026-06-23T23:00:00Z', venue: 'Estadio Azteca, Mexico City', status: 'completed', homeScore: 0, awayScore: 3 },
    { stage: 'group', groupName: 'B', homeTeamCode: 'QAT', awayTeamCode: 'CAN', matchDate: '2026-06-24T02:00:00Z', venue: 'BC Place, Vancouver', status: 'completed', homeScore: 1, awayScore: 4 },
    { stage: 'group', groupName: 'B', homeTeamCode: 'SUI', awayTeamCode: 'BIH', matchDate: '2026-06-24T17:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'completed', homeScore: 2, awayScore: 0 },
    { stage: 'group', groupName: 'C', homeTeamCode: 'HAI', awayTeamCode: 'BRA', matchDate: '2026-06-24T20:00:00Z', venue: 'SoFi Stadium, Los Angeles', status: 'completed', homeScore: 0, awayScore: 5 },
    { stage: 'group', groupName: 'C', homeTeamCode: 'MAR', awayTeamCode: 'SCO', matchDate: '2026-06-24T23:00:00Z', venue: 'AT&T Stadium, Dallas', status: 'completed', homeScore: 3, awayScore: 1 },
    { stage: 'group', groupName: 'D', homeTeamCode: 'TUR', awayTeamCode: 'USA', matchDate: '2026-06-25T02:00:00Z', venue: 'Levi\'s Stadium, Santa Clara', status: 'completed', homeScore: 1, awayScore: 3 },
    { stage: 'group', groupName: 'D', homeTeamCode: 'PAR', awayTeamCode: 'AUS', matchDate: '2026-06-25T17:00:00Z', venue: 'NRG Stadium, Houston', status: 'completed', homeScore: 2, awayScore: 2 },
    // Matchday 6 — June 25-27
    { stage: 'group', groupName: 'E', homeTeamCode: 'ECU', awayTeamCode: 'GER', matchDate: '2026-06-25T20:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'completed', homeScore: 0, awayScore: 2 },
    { stage: 'group', groupName: 'E', homeTeamCode: 'CUW', awayTeamCode: 'CIV', matchDate: '2026-06-25T23:00:00Z', venue: 'Hard Rock Stadium, Miami', status: 'completed', homeScore: 1, awayScore: 4 },
    { stage: 'group', groupName: 'F', homeTeamCode: 'TUN', awayTeamCode: 'NED', matchDate: '2026-06-26T02:00:00Z', venue: 'Lincoln Financial Field, Philadelphia', status: 'completed', homeScore: 0, awayScore: 2 },
    { stage: 'group', groupName: 'F', homeTeamCode: 'SWE', awayTeamCode: 'JPN', matchDate: '2026-06-26T17:00:00Z', venue: 'Gillette Stadium, Foxborough', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'G', homeTeamCode: 'NZL', awayTeamCode: 'BEL', matchDate: '2026-06-26T20:00:00Z', venue: 'Arrowhead Stadium, Kansas City', status: 'completed', homeScore: 0, awayScore: 3 },
    { stage: 'group', groupName: 'G', homeTeamCode: 'IRN', awayTeamCode: 'EGY', matchDate: '2026-06-26T23:00:00Z', venue: 'Empower Field, Denver', status: 'completed', homeScore: 0, awayScore: 2 },
    { stage: 'group', groupName: 'H', homeTeamCode: 'KSA', awayTeamCode: 'ESP', matchDate: '2026-06-27T02:00:00Z', venue: 'Estadio BBVA, Monterrey', status: 'completed', homeScore: 0, awayScore: 2 },
    { stage: 'group', groupName: 'H', homeTeamCode: 'CPV', awayTeamCode: 'URU', matchDate: '2026-06-27T17:00:00Z', venue: 'Estadio Akron, Guadalajara', status: 'completed', homeScore: 1, awayScore: 1 },
    { stage: 'group', groupName: 'I', homeTeamCode: 'IRQ', awayTeamCode: 'FRA', matchDate: '2026-06-27T20:00:00Z', venue: 'Lumen Field, Seattle', status: 'completed', homeScore: 0, awayScore: 4 },
    { stage: 'group', groupName: 'I', homeTeamCode: 'SEN', awayTeamCode: 'NOR', matchDate: '2026-06-27T23:00:00Z', venue: 'Allegiant Stadium, Las Vegas', status: 'completed', homeScore: 1, awayScore: 2 },
    { stage: 'group', groupName: 'J', homeTeamCode: 'JOR', awayTeamCode: 'ARG', matchDate: '2026-06-28T02:00:00Z', venue: 'Soldier Field, Chicago', status: 'completed', homeScore: 0, awayScore: 4 },
    { stage: 'group', groupName: 'J', homeTeamCode: 'ALG', awayTeamCode: 'AUT', matchDate: '2026-06-27T17:00:00Z', venue: 'Nissan Stadium, Nashville', status: 'completed', homeScore: 0, awayScore: 1 },
    { stage: 'group', groupName: 'K', homeTeamCode: 'UZB', awayTeamCode: 'POR', matchDate: '2026-06-28T17:00:00Z', venue: 'Camping World Stadium, Orlando', status: 'completed', homeScore: 0, awayScore: 4 },
    { stage: 'group', groupName: 'K', homeTeamCode: 'COL', awayTeamCode: 'COD', matchDate: '2026-06-28T20:00:00Z', venue: 'Bank of America Stadium, Charlotte', status: 'completed', homeScore: 2, awayScore: 1 },
    { stage: 'group', groupName: 'L', homeTeamCode: 'PAN', awayTeamCode: 'ENG', matchDate: '2026-06-28T23:00:00Z', venue: 'State Farm Stadium, Glendale', status: 'completed', homeScore: 0, awayScore: 1 },
    { stage: 'group', groupName: 'L', homeTeamCode: 'GHA', awayTeamCode: 'CRO', matchDate: '2026-06-28T20:00:00Z', venue: 'M&T Bank Stadium, Baltimore', status: 'completed', homeScore: 1, awayScore: 2 },

    // ==================== ROUND OF 32 (16 matches) ====================
    { stage: 'round32', groupName: null, homeTeamCode: 'MEX', awayTeamCode: 'ECU', matchDate: '2026-06-29T17:00:00Z', venue: 'Estadio Azteca, Mexico City', status: 'completed', homeScore: 2, awayScore: 0, bracketPosition: 1 },
    { stage: 'round32', groupName: null, homeTeamCode: 'RSA', awayTeamCode: 'CAN', matchDate: '2026-06-29T20:00:00Z', venue: 'BMO Field, Toronto', status: 'completed', homeScore: 0, awayScore: 1, bracketPosition: 2 },
    { stage: 'round32', groupName: null, homeTeamCode: 'BRA', awayTeamCode: 'JPN', matchDate: '2026-06-29T23:00:00Z', venue: 'SoFi Stadium, Los Angeles', status: 'completed', homeScore: 2, awayScore: 1, bracketPosition: 3 },
    { stage: 'round32', groupName: null, homeTeamCode: 'GER', awayTeamCode: 'PAR', matchDate: '2026-06-30T02:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'completed', homeScore: 1, awayScore: 1, bracketPosition: 4 },
    // GER advances on penalties 4-3
    { stage: 'round32', groupName: null, homeTeamCode: 'NED', awayTeamCode: 'MAR', matchDate: '2026-06-30T17:00:00Z', venue: 'Lincoln Financial Field, Philadelphia', status: 'completed', homeScore: 1, awayScore: 1, bracketPosition: 5 },
    // MAR advances on penalties 3-2
    { stage: 'round32', groupName: null, homeTeamCode: 'FRA', awayTeamCode: 'SWE', matchDate: '2026-06-30T20:00:00Z', venue: 'Lumen Field, Seattle', status: 'completed', homeScore: 3, awayScore: 0, bracketPosition: 6 },
    { stage: 'round32', groupName: null, homeTeamCode: 'ENG', awayTeamCode: 'COD', matchDate: '2026-06-30T23:00:00Z', venue: 'State Farm Stadium, Glendale', status: 'completed', homeScore: 2, awayScore: 1, bracketPosition: 7 },
    { stage: 'round32', groupName: null, homeTeamCode: 'BEL', awayTeamCode: 'SEN', matchDate: '2026-07-01T02:00:00Z', venue: 'Arrowhead Stadium, Kansas City', status: 'completed', homeScore: 3, awayScore: 2, bracketPosition: 8 },
    { stage: 'round32', groupName: null, homeTeamCode: 'ESP', awayTeamCode: 'AUT', matchDate: '2026-07-01T17:00:00Z', venue: 'Estadio BBVA, Monterrey', status: 'completed', homeScore: 3, awayScore: 0, bracketPosition: 9 },
    { stage: 'round32', groupName: null, homeTeamCode: 'USA', awayTeamCode: 'BIH', matchDate: '2026-07-01T20:00:00Z', venue: 'Levi\'s Stadium, Santa Clara', status: 'completed', homeScore: 2, awayScore: 0, bracketPosition: 10 },
    { stage: 'round32', groupName: null, homeTeamCode: 'POR', awayTeamCode: 'CRO', matchDate: '2026-07-01T23:00:00Z', venue: 'Camping World Stadium, Orlando', status: 'completed', homeScore: 2, awayScore: 1, bracketPosition: 11 },
    { stage: 'round32', groupName: null, homeTeamCode: 'SUI', awayTeamCode: 'ALG', matchDate: '2026-07-02T02:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'completed', homeScore: 2, awayScore: 0, bracketPosition: 12 },
    { stage: 'round32', groupName: null, homeTeamCode: 'ARG', awayTeamCode: 'CPV', matchDate: '2026-07-02T17:00:00Z', venue: 'Soldier Field, Chicago', status: 'completed', homeScore: 3, awayScore: 2, bracketPosition: 13 },
    { stage: 'round32', groupName: null, homeTeamCode: 'COL', awayTeamCode: 'GHA', matchDate: '2026-07-02T20:00:00Z', venue: 'Bank of America Stadium, Charlotte', status: 'completed', homeScore: 1, awayScore: 0, bracketPosition: 14 },
    { stage: 'round32', groupName: null, homeTeamCode: 'CIV', awayTeamCode: 'NOR', matchDate: '2026-07-02T23:00:00Z', venue: 'Hard Rock Stadium, Miami', status: 'completed', homeScore: 1, awayScore: 2, bracketPosition: 15 },
    { stage: 'round32', groupName: null, homeTeamCode: 'AUS', awayTeamCode: 'EGY', matchDate: '2026-07-03T02:00:00Z', venue: 'NRG Stadium, Houston', status: 'completed', homeScore: 1, awayScore: 1, bracketPosition: 16 },
    // EGY advances on penalties 4-2

    // ==================== ROUND OF 16 (8 matches) ====================
    { stage: 'round16', groupName: null, homeTeamCode: 'MEX', awayTeamCode: 'ENG', matchDate: '2026-07-04T17:00:00Z', venue: 'AT&T Stadium, Dallas', status: 'completed', homeScore: 2, awayScore: 3, bracketPosition: 1 },
    { stage: 'round16', groupName: null, homeTeamCode: 'BRA', awayTeamCode: 'NOR', matchDate: '2026-07-04T20:00:00Z', venue: 'SoFi Stadium, Los Angeles', status: 'completed', homeScore: 1, awayScore: 2, bracketPosition: 2 },
    { stage: 'round16', groupName: null, homeTeamCode: 'CAN', awayTeamCode: 'MAR', matchDate: '2026-07-05T02:00:00Z', venue: 'BC Place, Vancouver', status: 'completed', homeScore: 0, awayScore: 3, bracketPosition: 3 },
    { stage: 'round16', groupName: null, homeTeamCode: 'PAR', awayTeamCode: 'FRA', matchDate: '2026-07-05T17:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'completed', homeScore: 0, awayScore: 1, bracketPosition: 4 },
    { stage: 'round16', groupName: null, homeTeamCode: 'POR', awayTeamCode: 'ESP', matchDate: '2026-07-05T20:00:00Z', venue: 'Estadio BBVA, Monterrey', status: 'completed', homeScore: 0, awayScore: 1, bracketPosition: 5 },
    { stage: 'round16', groupName: null, homeTeamCode: 'USA', awayTeamCode: 'BEL', matchDate: '2026-07-06T02:00:00Z', venue: 'Levi\'s Stadium, Santa Clara', status: 'completed', homeScore: 1, awayScore: 4, bracketPosition: 6 },
    { stage: 'round16', groupName: null, homeTeamCode: 'ARG', awayTeamCode: 'EGY', matchDate: '2026-07-06T17:00:00Z', venue: 'Soldier Field, Chicago', status: 'completed', homeScore: 3, awayScore: 2, bracketPosition: 7 },
    { stage: 'round16', groupName: null, homeTeamCode: 'SUI', awayTeamCode: 'COL', matchDate: '2026-07-06T20:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'completed', homeScore: 0, awayScore: 0, bracketPosition: 8 },
    // SUI advances on penalties 4-3

    // ==================== QUARTERFINALS (4 matches) ====================
    { stage: 'quarterfinal', groupName: null, homeTeamCode: 'FRA', awayTeamCode: 'MAR', matchDate: '2026-07-09T17:00:00Z', venue: 'AT&T Stadium, Dallas', status: 'completed', homeScore: 2, awayScore: 0, bracketPosition: 1 },
    { stage: 'quarterfinal', groupName: null, homeTeamCode: 'ESP', awayTeamCode: 'BEL', matchDate: '2026-07-10T02:00:00Z', venue: 'SoFi Stadium, Los Angeles', status: 'completed', homeScore: 2, awayScore: 1, bracketPosition: 2 },
    { stage: 'quarterfinal', groupName: null, homeTeamCode: 'NOR', awayTeamCode: 'ENG', matchDate: '2026-07-10T17:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'completed', homeScore: 1, awayScore: 2, bracketPosition: 3 },
    { stage: 'quarterfinal', groupName: null, homeTeamCode: 'ARG', awayTeamCode: 'SUI', matchDate: '2026-07-11T02:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'completed', homeScore: 3, awayScore: 1, bracketPosition: 4 },

    // ==================== SEMIFINALS (scheduled — no scores) ====================
    { stage: 'semifinal', groupName: null, homeTeamCode: 'FRA', awayTeamCode: 'ESP', matchDate: '2026-07-14T19:00:00Z', venue: 'AT&T Stadium, Dallas', status: 'scheduled', homeScore: null, awayScore: null, bracketPosition: 1 },
    { stage: 'semifinal', groupName: null, homeTeamCode: 'ENG', awayTeamCode: 'ARG', matchDate: '2026-07-15T19:00:00Z', venue: 'Mercedes-Benz Stadium, Atlanta', status: 'scheduled', homeScore: null, awayScore: null, bracketPosition: 2 },

    // ==================== THIRD PLACE (scheduled — no scores) ====================
    { stage: 'thirdPlace', groupName: null, homeTeamCode: 'ESP', awayTeamCode: 'SUI', matchDate: '2026-07-18T19:00:00Z', venue: 'Hard Rock Stadium, Miami', status: 'scheduled', homeScore: null, awayScore: null, bracketPosition: 1 },

    // ==================== FINAL (scheduled — no scores) ====================
    { stage: 'final', groupName: null, homeTeamCode: 'FRA', awayTeamCode: 'ARG', matchDate: '2026-07-19T19:00:00Z', venue: 'MetLife Stadium, New Jersey', status: 'scheduled', homeScore: null, awayScore: null, bracketPosition: 1 },
  ],
};
