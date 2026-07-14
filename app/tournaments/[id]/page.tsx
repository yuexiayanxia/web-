import { fetchTournament } from "@/lib/bff";
import Link from "next/link";

export default async function TournamentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let tournament: any = null;
  let error: string | null = null;
  try {
    tournament = (await fetchTournament(Number(id))) as any;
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

  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h2 className="text-xl font-bold text-gray-600">赛事不存在</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link
          href="/"
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← 返回首页
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">{tournament.name}</h1>
        <p className="text-gray-600 mt-2">主办国：{tournament.hostCountry}</p>
        <p className="text-gray-600">
          时间：{tournament.startDate} ~ {tournament.endDate}
        </p>
        <div className="mt-6 flex gap-4">
          <Link
            href={`/tournaments/${tournament.id}/schedule`}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            赛程
          </Link>
          <Link
            href={`/tournaments/${tournament.id}/standings`}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            积分榜
          </Link>
          <Link
            href={`/tournaments/${tournament.id}/bracket`}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            淘汰赛
          </Link>
        </div>
      </div>
    </main>
  );
}
