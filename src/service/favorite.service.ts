import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../entity/favorite.entity';

@Provide()
export class FavoriteService {
  @InjectEntityModel(Favorite)
  favoriteModel: Repository<Favorite>;

  async add(userId: number, matchId: number) {
    const existing = await this.favoriteModel.findOne({ where: { userId, matchId } });
    if (existing) return { success: true, message: '已收藏' };
    const favorite = this.favoriteModel.create({ userId, matchId });
    await this.favoriteModel.save(favorite);
    return { success: true };
  }

  async remove(userId: number, matchId: number) {
    await this.favoriteModel.delete({ userId, matchId });
    return { success: true };
  }

  async findByUser(userId: number) {
    const favorites = await this.favoriteModel.find({
      where: { userId },
      relations: ['match', 'match.homeTeam', 'match.awayTeam', 'match.tournament'],
    });
    return favorites.map(f => f.match);
  }
}
