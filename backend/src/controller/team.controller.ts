import { Controller, Get, Param, Inject } from '@midwayjs/core';
import { TeamService } from '../service/team.service';

@Controller('/api/v1/teams')
export class TeamController {
  @Inject()
  teamService: TeamService;

  @Get('/:id')
  async findById(@Param('id') id: number) {
    return this.teamService.findById(id);
  }
}
