import { Controller, Get, Param, Query, Inject } from '@midwayjs/core';
import { MatchService } from '../service/match.service';
import { StandingsService } from '../service/standings.service';
import { BracketService } from '../service/bracket.service';

@Controller('/api/v1')
export class MatchController {
  @Inject()
  matchService: MatchService;

  @Inject()
  standingsService: StandingsService;

  @Inject()
  bracketService: BracketService;

  @Get('/tournaments/:id/matches')
  async findByTournament(
    @Param('id') id: number,
    @Query('stage') stage?: string,
    @Query('group') group?: string
  ) {
    return this.matchService.findByTournament(id, stage, group);
  }

  @Get('/matches/:id')
  async findById(@Param('id') id: number) {
    return this.matchService.findById(id);
  }

  @Get('/tournaments/:id/standings')
  async getStandings(@Param('id') id: number, @Query('group') group?: string) {
    return this.standingsService.getStandings(id, group);
  }

  @Get('/tournaments/:id/bracket')
  async getBracket(@Param('id') id: number) {
    return this.bracketService.getBracket(id);
  }
}
