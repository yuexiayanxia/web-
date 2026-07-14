import { fetchMatches } from "@/lib/bff";
import Link from "next/link";

export default async function SchedulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let matches: any[] = [];
  let error: string | null = null;
  try {
    matches = (await fetchMatches(Number(id))) as any[];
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

  if (!matches || matches.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h2 className="text-xl font-bold text-gray-600">暂无赛程数据</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link
          href={`/tournaments/${id}`}
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← 返回赛事
        </Link>
        <h1 className="text-2xl font-bold mb-6">赛程</h1>
        <div className="space-y-3">
          {matches.map((m: any) => (
            <a
              key={m.id}
              href={`/matches/${m.id}`}
              className="block bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 text-right pr-4">
                  <span className="font-semibold">{m.homeTeam?.name}</span>
                </div>
                <div className="px-4 py-2 bg-gray-100 rounded">
                  {m.status === "completed" ? (
                    <span className="font-bold">
                      {m.homeScore} - {m.awayScore}
                    </span>
                  ) : (
                    <span className="text-gray-500 text-sm">VS</span>
                  )}
                </div>
                <div className="flex-1 pl-4">
                  <span className="font-semibold">{m.awayTeam?.name}</span>
                </div>
              </div>
              <div className="text-center text-xs text-gray-500 mt-2">
                {new Date(m.matchDate).toLocaleString("zh-CN")} · {m.venue}
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
