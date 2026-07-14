import { join } from 'path';
import { Tournament } from '../entity/tournament.entity';
import { Team } from '../entity/team.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { Match } from '../entity/match.entity';
import { User } from '../entity/user.entity';
import { Prediction } from '../entity/prediction.entity';
import { Favorite } from '../entity/favorite.entity';
import { Comment } from '../entity/comment.entity';

export default {
  keys: 'worldcup-platform-secret-keys-2026',
  koa: {
    port: Number(process.env.PORT) || 3001,
  },
  typeorm: {
    dataSource: {
      default: {
        type: 'sqljs',
        location: process.env.DB_PATH || join(__dirname, '../../data/worldcup.db'),
        autoSave: true,
        synchronize: true,
        logging: false,
        entities: [
          Tournament, Team, TournamentTeam, Match,
          User, Prediction, Favorite, Comment,
        ],
      },
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  swagger: {
    title: 'World Cup Platform API',
    description: '世界杯赛事信息与互动预测平台 API',
    version: '1.0.0',
  },
  bcrypt: {
    saltRounds: 10,
  },
};
