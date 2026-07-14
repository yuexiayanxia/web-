import { fetchStandings } from "@/lib/bff";
import Link from "next/link";

export default async function StandingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let groups: any[] = [];
  let error: string | null = null;
  try {
    groups = (await fetchStandings(Number(id))) as any[];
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

  if (!groups || groups.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h2 className="text-xl font-bold text-gray-600">暂无积分数据</h2>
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
        <h1 className="text-2xl font-bold mb-6">小组积分榜</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((g: any) => (
            <div
              key={g.groupName}
              className="bg-white rounded-lg shadow overflow-hidden"
            >
              <div className="bg-blue-600 text-white px-4 py-2 font-semibold">
                小组 {g.groupName}
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">球队</th>
                    <th className="px-2 py-2">赛</th>
                    <th className="px-2 py-2">胜</th>
                    <th className="px-2 py-2">平</th>
                    <th className="px-2 py-2">负</th>
                    <th className="px-2 py-2">进球</th>
                    <th className="px-2 py-2">失球</th>
                    <th className="px-2 py-2">净胜</th>
                    <th className="px-2 py-2 font-bold">分</th>
                  </tr>
                </thead>
                <tbody>
                  {g.standings.map((s: any, i: number) => (
                    <tr key={s.teamId} className={i < 2 ? "bg-green-50" : ""}>
                      <td className="px-3 py-2 font-medium">{s.teamName}</td>
                      <td className="px-2 py-2 text-center">{s.played}</td>
                      <td className="px-2 py-2 text-center">{s.won}</td>
                      <td className="px-2 py-2 text-center">{s.drawn}</td>
                      <td className="px-2 py-2 text-center">{s.lost}</td>
                      <td className="px-2 py-2 text-center">{s.goalsFor}</td>
                      <td className="px-2 py-2 text-center">
                        {s.goalsAgainst}
                      </td>
                      <td className="px-2 py-2 text-center">
                        {s.goalDifference}
                      </td>
                      <td className="px-2 py-2 text-center font-bold">
                        {s.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
