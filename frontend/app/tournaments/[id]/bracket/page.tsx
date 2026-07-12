import { fetchBracket } from '@/lib/bff';

const stageNames: Record<string, string> = {
  round32: '1/16 决赛',
  round16: '1/8 决赛',
  quarterfinal: '1/4 决赛',
  semifinal: '半决赛',
  thirdPlace: '季军赛',
  final: '决赛',
};

export default async function BracketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let bracket: any = null;
  let error: string | null = null;
  try {
    bracket = await fetchBracket(Number(id)) as any;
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

  if (!bracket || Object.keys(bracket).length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h2 className="text-xl font-bold text-gray-600">暂无淘汰赛数据</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <a href={`/tournaments/${id}`} className="text-blue-600 hover:underline mb-4 inline-block">← 返回赛事</a>
        <h1 className="text-2xl font-bold mb-6">淘汰赛对阵图</h1>
        <div className="space-y-8">
          {Object.entries(bracket).map(([stage, matches]: [string, any]) => (
            <div key={stage}>
              <h2 className="text-lg font-semibold mb-3">{stageNames[stage] || stage}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {matches.map((m: any) => (
                  <a key={m.id} href={`/matches/${m.id}`} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{m.homeTeam?.name}</span>
                      <span className="font-bold">{m.homeScore ?? '-'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{m.awayTeam?.name}</span>
                      <span className="font-bold">{m.awayScore ?? '-'}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
