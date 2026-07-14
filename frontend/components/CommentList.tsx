"use client";

import { useState, useEffect } from "react";

interface CommentListProps {
  matchId: number;
}

interface Comment {
  id: number;
  content: string;
  userId: number;
  user?: { username: string };
  parentId: number | null;
  replies: Comment[];
  createdAt: string;
}

export function CommentList({ matchId }: CommentListProps) {
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  };

  const getCurrentUserId = (): number | null => {
    if (typeof window === "undefined") return null;
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) return null;
      const user = JSON.parse(userStr);
      return user.id ?? null;
    } catch {
      return null;
    }
  };

  const loadComments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/matches/${matchId}/comments`);
      const data = await res.json();
      setComments(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [matchId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      setError("请先登录");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/matches/${matchId}/comments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "发表失败");
      setContent("");
      await loadComments();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    const token = getToken();
    if (!token) return;
    try {
      await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      await loadComments();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const renderComment = (comment: Comment, isReply = false) => (
    <div
      key={comment.id}
      className={`${isReply ? "ml-8 mt-3" : "mt-4"} border-l-2 border-gray-200 pl-4`}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-sm">
          {comment.user?.username || `用户${comment.userId}`}
        </span>
        <span className="text-xs text-gray-400">
          {new Date(comment.createdAt).toLocaleString("zh-CN")}
        </span>
      </div>
      <p className="text-gray-700 text-sm">{comment.content}</p>
      {getCurrentUserId() === comment.userId && (
        <button
          onClick={() => handleDelete(comment.id)}
          className="text-xs text-red-500 mt-1 hover:underline"
        >
          删除
        </button>
      )}
      {comment.replies && comment.replies.length > 0 && (
        <div>{comment.replies.map((r) => renderComment(r, true))}</div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-red-600 mb-2">{error}</p>
        <button
          onClick={loadComments}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <div>
      {getToken() ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="发表评论..."
            required
            className="w-full px-3 py-2 border rounded resize-none"
            rows={3}
          />
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "发表中..." : "发表"}
          </button>
        </form>
      ) : (
        <p className="text-gray-600 mb-4">
          请先
          <a href="/login" className="text-blue-600 underline">
            登录
          </a>
          后评论
        </p>
      )}

      {comments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">暂无评论，快来发表第一条评论吧！</p>
        </div>
      ) : (
        <div>{comments.map((c) => renderComment(c))}</div>
      )}
    </div>
  );
}
