import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../entity/favorite.entity';

@Provide()
export class FavoriteService {
  @InjectEntityModel(Favorite)
  favoriteModel: Repository<Favorite>;

  async add(userId: number, teamId: number) {
    const existing = await this.favoriteModel.findOne({ where: { userId, teamId } });
    if (existing) return { success: true, message: '已收藏' };
    const favorite = this.favoriteModel.create({ userId, teamId });
    await this.favoriteModel.save(favorite);
    return { success: true };
  }

  async remove(userId: number, teamId: number) {
    await this.favoriteModel.delete({ userId, teamId });
    return { success: true };
  }

  async findByUser(userId: number) {
    const favorites = await this.favoriteModel.find({
      where: { userId },
      relations: ['team'],
    });
    return favorites.map(f => f.team);
  }
}
