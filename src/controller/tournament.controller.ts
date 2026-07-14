import { Controller, Get, Param, Inject } from '@midwayjs/core';
import { TournamentService } from '../service/tournament.service';

@Controller('/api/v1/tournaments')
export class TournamentController {
  @Inject()
  tournamentService: TournamentService;

  @Get('/')
  async findAll() {
    return this.tournamentService.findAll();
  }

  @Get('/:id')
  async findById(@Param('id') id: number) {
    return this.tournamentService.findById(id);
  }

  @Get('/:id/teams')
  async findTeams(@Param('id') id: number) {
    return this.tournamentService.findTeams(id);
  }
}
