import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from '../entity/comment.entity';
import { BizError } from '../interface';

@Provide()
export class CommentService {
  @InjectEntityModel(Comment)
  commentModel: Repository<Comment>;

  async findByMatch(matchId: number) {
    const comments = await this.commentModel.find({
      where: { matchId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    const commentMap = new Map<number, any>();
    const roots: any[] = [];
    for (const c of comments) {
      commentMap.set(c.id, { ...c, replies: [] });
    }
    for (const c of comments) {
      const node = commentMap.get(c.id);
      if (c.parentId && commentMap.has(c.parentId)) {
        commentMap.get(c.parentId).replies.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  }

  async create(userId: number, matchId: number, content: string, parentId?: number) {
    if (!content || !content.trim()) {
      throw new BizError('VALIDATION_ERROR', '评论内容不能为空');
    }
    const comment = this.commentModel.create({
      userId, matchId, content, parentId: parentId || null,
    } as any);
    const saved = await this.commentModel.save(comment as any);
    const savedId = Array.isArray(saved) ? saved[0].id : saved.id;
    return this.commentModel.findOne({ where: { id: savedId }, relations: ['user'] });
  }

  async delete(userId: number, commentId: number) {
    const comment = await this.commentModel.findOne({ where: { id: commentId } });
    if (!comment) throw new BizError('NOT_FOUND', '评论不存在');
    if (comment.userId !== userId) throw new BizError('FORBIDDEN', '只能删除自己的评论');
    await this.commentModel.delete(commentId);
    return { success: true };
  }
}
