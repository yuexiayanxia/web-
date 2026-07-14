"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!token || !userStr) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(userStr));

    Promise.all([
      fetch("/api/predictions", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => res.json()),
      fetch("/api/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => res.json()),
    ])
      .then(([preds, favs]) => {
        setPredictions(preds);
        setFavorites(favs);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">用户中心</h1>
          {user && <span className="text-gray-600">欢迎，{user.username}</span>}
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-3">
            我的预测 ({predictions.length})
          </h2>
          {predictions.length === 0 ? (
            <p className="text-gray-500">暂无预测记录</p>
          ) : (
            <div className="space-y-2">
              {predictions.map((p: any) => (
                <div
                  key={p.id}
                  className="flex justify-between p-3 bg-gray-50 rounded"
                >
                  <span>
                    {p.match?.homeTeam?.name} vs {p.match?.awayTeam?.name}
                  </span>
                  <span className="font-bold">
                    {p.homeScore} - {p.awayScore}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-3">
            我的收藏 ({favorites.length})
          </h2>
          {favorites.length === 0 ? (
            <p className="text-gray-500">暂无收藏比赛</p>
          ) : (
            <div className="space-y-2">
              {favorites.map((m: any) => (
                <a
                  key={m.id}
                  href={`/matches/${m.id}`}
                  className="flex justify-between p-3 bg-gray-50 rounded hover:bg-gray-100"
                >
                  <span>
                    {m.homeTeam?.name} vs {m.awayTeam?.name}
                  </span>
                  <span className="text-sm text-gray-500">
                    {m.tournament?.name}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
