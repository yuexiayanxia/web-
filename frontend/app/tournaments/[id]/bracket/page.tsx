import { fetchBracket } from "@/lib/bff";
import Link from "next/link";

const stageNames: Record<string, string> = {
  round32: "1/16 决赛",
  round16: "1/8 决赛",
  quarterfinal: "1/4 决赛",
  semifinal: "半决赛",
  thirdPlace: "季军赛",
  final: "决赛",
};

// Ordered list of knockout stages for layout
const stageOrder = [
  "round32",
  "round16",
  "quarterfinal",
  "semifinal",
  "thirdPlace",
  "final",
];

export default async function BracketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let bracket: Record<string, any[]> = {};
  let error: string | null = null;
  try {
    bracket = (await fetchBracket(Number(id))) as any;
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

  // Filter out empty stages and keep only those with data
  const activeStages = stageOrder.filter(
    (s) => bracket[s] && bracket[s].length > 0,
  );

  if (activeStages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-600 mb-2">
            暂无淘汰赛数据
          </h2>
          <Link
            href={`/tournaments/${id}`}
            className="text-blue-600 hover:underline"
          >
            ← 返回赛事
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-full mx-auto px-4 py-8">
        <Link
          href={`/tournaments/${id}`}
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← 返回赛事
        </Link>
        <h1 className="text-2xl font-bold mb-6">淘汰赛对阵图</h1>

        {/* Scrollable bracket container */}
        <div className="overflow-x-auto pb-8">
          <div
            className="flex gap-0 min-w-max"
            style={{ minWidth: activeStages.length * 220 + "px" }}
          >
            {activeStages.map((stageKey, stageIdx) => {
              const matches = bracket[stageKey];
              const matchCount = matches.length;
              const isLast = stageIdx === activeStages.length - 1;

              return (
                <div
                  key={stageKey}
                  className="flex-shrink-0"
                  style={{ width: "200px" }}
                >
                  {/* Stage header */}
                  <div className="text-center font-bold text-sm text-gray-600 mb-3 py-1 bg-gray-200 rounded">
                    {stageNames[stageKey] || stageKey}
                  </div>

                  {/* Matches column */}
                  <div
                    className="relative"
                    style={{
                      height:
                        matchCount <= 2 ? "180px" : matchCount * 110 + "px",
                    }}
                  >
                    {matches.map((m: any, idx: number) => {
                      const pos = m.bracketPosition || idx + 1;
                      // Calculate vertical position: spread matches evenly in the column height
                      const totalHeight =
                        matchCount <= 2 ? 180 : matchCount * 110;
                      const spacing = totalHeight / (matchCount + 1);
                      const top = spacing * pos;

                      return (
                        <div
                          key={m.id}
                          className="absolute left-0 right-0 px-2"
                          style={{
                            top: `${top}px`,
                            transform: "translateY(-50%)",
                          }}
                        >
                          {/* Match card */}
                          <Link
                            href={`/matches/${m.id}`}
                            className="block bg-white rounded shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all p-2"
                          >
                            <div className="flex justify-between items-center text-xs">
                              <span
                                className={`font-medium truncate max-w-[100px] ${(m.homeScore ?? 0) > (m.awayScore ?? 0) ? "text-gray-900" : "text-gray-500"}`}
                              >
                                {m.homeTeam?.name || "待定"}
                              </span>
                              <span className="font-bold mx-1 text-blue-700 tabular-nums">
                                {m.status === "scheduled"
                                  ? "?"
                                  : (m.homeScore ?? "-")}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs mt-1">
                              <span
                                className={`font-medium truncate max-w-[100px] ${(m.awayScore ?? 0) > (m.homeScore ?? 0) ? "text-gray-900" : "text-gray-500"}`}
                              >
                                {m.awayTeam?.name || "待定"}
                              </span>
                              <span className="font-bold mx-1 text-blue-700 tabular-nums">
                                {m.status === "scheduled"
                                  ? "?"
                                  : (m.awayScore ?? "-")}
                              </span>
                            </div>
                            <div className="text-2xs text-gray-400 mt-1 text-center">
                              {m.venue?.split(",")[0] || ""}
                            </div>
                          </Link>

                          {/* Connector lines to next stage */}
                          {!isLast && (
                            <>
                              {/* Incoming connector (from previous stage, drawn as border on the left) */}
                              {stageIdx > 0 && (
                                <div
                                  className="absolute top-1/2 -left-2 w-2 border-t-2 border-gray-300"
                                  style={{ left: "-10px", width: "10px" }}
                                />
                              )}
                              {/* Outgoing connector to next stage (drawn as bracket arm to the right) */}
                              <div
                                className="absolute top-1/2 border-t-2 border-gray-300"
                                style={{ right: "-10px", width: "10px" }}
                              />
                              {/* Vertical connector for paired matches */}
                              {matchCount > 1 &&
                                pos % 2 === 1 &&
                                matchCount > 1 && (
                                  <div
                                    className="absolute border-r-2 border-gray-300"
                                    style={{
                                      right: "-10px",
                                      top: "50%",
                                      height: `${spacing}px`,
                                    }}
                                  />
                                )}
                              {matchCount > 1 && pos % 2 === 0 && (
                                <div
                                  className="absolute border-r-2 border-gray-300"
                                  style={{
                                    right: "-10px",
                                    bottom: "50%",
                                    height: `${spacing}px`,
                                  }}
                                />
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-6 text-xs text-gray-500 flex gap-4 flex-wrap">
          <span>? = 比赛尚未进行</span>
          <span>粗体 = 晋级方</span>
          <span className="text-blue-700">比分 = 已结束</span>
        </div>
      </div>
    </main>
  );
}
