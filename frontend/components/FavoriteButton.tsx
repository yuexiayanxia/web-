'use client';

import { useState, useEffect } from 'react';

interface FavoriteButtonProps {
  teamId: number;
}

export function FavoriteButton({ teamId }: FavoriteButtonProps) {
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetch('/api/favorites', {
      headers: { 'Authorization': `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setFavorited(data.some((t: any) => t.id === teamId));
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [teamId]);

  const toggleFavorite = async () => {
    const token = getToken();
    if (!token) {
      setError('请先登录');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (favorited) {
        await fetch(`/api/teams/${teamId}/favorite`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setFavorited(false);
      } else {
        await fetch(`/api/teams/${teamId}/favorite`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setFavorited(true);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <button onClick={() => setError(null)} className="text-sm text-red-500 hover:underline">
        {error}（点击重试）
      </button>
    );
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`px-4 py-2 rounded font-medium transition ${
        favorited
          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      } disabled:opacity-50`}
    >
      {loading ? '...' : favorited ? '已收藏' : '收藏'}
    </button>
  );
}
