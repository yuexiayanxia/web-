"use client";

import { useState, useEffect } from "react";

interface PredictionFormProps {
  matchId: number;
  matchStatus: string;
}

export function PredictionForm({ matchId, matchStatus }: PredictionFormProps) {
  const [loading, setLoading] = useState(true);
  const [prediction, setPrediction] = useState<{
    homeScore: number;
    awayScore: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [homeScore, setHomeScore] = useState("");
  const [awayScore, setAwayScore] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Track login state changes to trigger re-fetch
  const [loginVersion, setLoginVersion] = useState(0);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  };

  // Listen for localStorage changes (login/logout in other tabs)
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === "token") setLoginVersion((v) => v + 1);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`/api/matches/${matchId}/predictions`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.id) {
          setPrediction(data);
          setHomeScore(String(data.homeScore));
          setAwayScore(String(data.awayScore));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [matchId, loginVersion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      setError("请先登录");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/matches/${matchId}/predictions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          homeScore: Number(homeScore),
          awayScore: Number(awayScore),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "提交失败");
      setPrediction(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const token = getToken();
    if (!token) return;
    try {
      await fetch(`/api/matches/${matchId}/predictions`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setPrediction(null);
      setHomeScore("");
      setAwayScore("");
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!getToken()) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-600">
          请先
          <a href="/login" className="text-blue-600 underline">
            登录
          </a>
          后进行预测
        </p>
      </div>
    );
  }

  if (matchStatus !== "scheduled") {
    return (
      <div className="text-center py-4">
        <p className="text-gray-600">比赛已开始，预测已锁定</p>
        {prediction && (
          <p className="mt-2 text-sm">
            你的预测：{prediction.homeScore} - {prediction.awayScore}
          </p>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-red-600 mb-2">{error}</p>
        <button
          onClick={() => setError(null)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          重试
        </button>
      </div>
    );
  }

  if (prediction) {
    return (
      <div>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-lg font-bold">{prediction.homeScore}</span>
          <span className="text-gray-500">-</span>
          <span className="text-lg font-bold">{prediction.awayScore}</span>
          <span className="text-green-600 text-sm ml-2">已提交</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setPrediction(null);
            }}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            修改
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            删除
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-4">
      <input
        type="number"
        min="0"
        max="20"
        value={homeScore}
        onChange={(e) => setHomeScore(e.target.value)}
        placeholder="主队"
        required
        className="w-20 px-3 py-2 border rounded text-center"
      />
      <span className="text-gray-500">-</span>
      <input
        type="number"
        min="0"
        max="20"
        value={awayScore}
        onChange={(e) => setAwayScore(e.target.value)}
        placeholder="客队"
        required
        className="w-20 px-3 py-2 border rounded text-center"
      />
      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? "提交中..." : "提交预测"}
      </button>
    </form>
  );
}
