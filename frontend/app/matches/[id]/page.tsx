import { fetchMatch } from "@/lib/bff";
import { PredictionForm } from "@/components/PredictionForm";
import { CommentList } from "@/components/CommentList";
import { FavoriteButton } from "@/components/FavoriteButton";
import Link from "next/link";

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let match: any = null;
  let error: string | null = null;
  try {
    match = (await fetchMatch(Number(id))) as any;
  } catch (e: any) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h2 className="text-xl font-bold text-gray-600">比赛不存在</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link
          href={`/tournaments/${match.tournamentId}`}
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← 返回赛事
        </Link>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex-1 text-center">
              <h2 className="text-xl font-bold">{match.homeTeam?.name}</h2>
            </div>
            <div className="px-8">
              {match.status === "completed" ? (
                <div className="text-3xl font-bold">
                  {match.homeScore} - {match.awayScore}
                </div>
              ) : (
                <div className="text-gray-500">VS</div>
              )}
            </div>
            <div className="flex-1 text-center">
              <h2 className="text-xl font-bold">{match.awayTeam?.name}</h2>
            </div>
          </div>
          <div className="text-center text-sm text-gray-500 mt-4">
            {new Date(match.matchDate).toLocaleString("zh-CN")} · {match.venue}
          </div>
          <div className="text-center mt-3">
            <FavoriteButton matchId={match.id} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-bold mb-4">比分预测</h3>
          <PredictionForm matchId={match.id} matchStatus={match.status} />
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">评论互动</h3>
          <CommentList matchId={match.id} />
        </div>
      </div>
    </main>
  );
}
