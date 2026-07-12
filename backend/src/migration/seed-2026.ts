import { SeedData } from './seed-data';

// 2026年世界杯正在进行中（2026年6月11日-7月19日）
// 由于赛事进行中，不编造任何比赛结果数据
// 仅包含赛事基本信息，比赛数据待赛事结束后更新
// 所有比赛状态为 scheduled，比分为 null
export const seed2026: SeedData = {
  tournament: {
    name: '2026 FIFA World Cup North America',
    year: 2026,
    hostCountry: 'USA, Canada, Mexico',
    startDate: '2026-06-11',
    endDate: '2026-07-19',
    status: 'ongoing',
  },
  teams: [],
  tournamentTeams: [],
  matches: [],
};
