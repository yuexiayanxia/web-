import { fetchTeam } from "@/lib/bff";
import Link from "next/link";
export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let team: any = null;
  let error: string | null = null;
  try {
    team = (await fetchTeam(Number(id))) as any;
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

  if (!team) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h2 className="text-xl font-bold text-gray-600">球队不存在</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link
          href="/"
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← 返回首页
        </Link>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">{team.name}</h1>
              <p className="text-gray-600 mt-1">代码：{team.code}</p>
            </div>
          </div>
          {team.tournaments && team.tournaments.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold mb-3">参赛记录</h2>
              <div className="space-y-2">
                {team.tournaments.map((t: any) => (
                  <a
                    key={t.id}
                    href={`/tournaments/${t.id}`}
                    className="block p-3 bg-gray-50 rounded hover:bg-gray-100"
                  >
                    <span className="font-medium">{t.name}</span>
                    <span className="text-sm text-gray-500 ml-2">
                      小组 {t.groupName}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
