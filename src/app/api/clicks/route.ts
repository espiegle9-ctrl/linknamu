import { connection } from "next/server";
import { getClickCounts } from "@/lib/data";

// 모든 링크의 현재 클릭 수를 한 번에 반환합니다. 예: { "github": 42, "blog": 7 }
export async function GET() {
  // 빌드 때 미리 만들어 두지 않고, 요청마다 DB에서 최신 값을 읽습니다.
  await connection();
  const counts = await getClickCounts();
  return Response.json(counts, { headers: { "Cache-Control": "no-store" } });
}
