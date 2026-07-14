import { fetchTournaments } from "@/lib/bff";

export default async function HomePage() {
  let tournaments: any[] = [];
  let error: string | null = null;
  try {
    tournaments = (await fetchTournaments()) as any[];
  } catch (e: any) {
    error = e.message;
    console.error("[HomePage] fetch error:", e);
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

  if (!tournaments || tournaments.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-600 mb-2">暂无赛事数据</h2>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          世界杯赛事平台
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tournaments.map((t: any) => (
            <a
              key={t.id}
              href={`/tournaments/${t.id}`}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-bold text-gray-900">{t.name}</h3>
              <p className="text-sm text-gray-600 mt-2">
                主办国：{t.hostCountry}
              </p>
              <p className="text-sm text-gray-600">年份：{t.year}</p>
              <span
                className={`inline-block mt-3 px-2 py-1 text-xs rounded-full ${
                  t.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : t.status === "ongoing"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                }`}
              >
                {t.status === "completed"
                  ? "已结束"
                  : t.status === "ongoing"
                    ? "进行中"
                    : "未开始"}
              </span>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
