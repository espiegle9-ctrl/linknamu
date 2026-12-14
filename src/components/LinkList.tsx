"use client";

import { useEffect, useState } from "react";
import LinkCard from "@/components/LinkCard";
import type { LinkItem } from "@/lib/data";

/**
 * 링크 카드 목록 + 클릭 수 표시.
 * 처음에는 모두 0회로 보이고, 페이지가 열리면 /api/clicks에서 클릭 수를 한 번에 받아 갱신합니다.
 */
export default function LinkList({ links }: { links: LinkItem[] }) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/clicks", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: Record<string, number>) => setCounts(data))
      .catch(() => {
        // 받아오지 못하면 0회 그대로 둡니다.
      });
    return () => controller.abort();
  }, []);

  // 카드를 누르면 실제 집계는 서버(/go/[id])에서 하고, 화면 숫자도 바로 1 올립니다.
  const bump = (id: string) =>
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));

  return (
    <ul className="flex flex-col gap-4">
      {links.map((link) => (
        <li key={link.id}>
          <LinkCard
            {...link}
            clicks={counts[link.id] ?? 0}
            onOpen={() => bump(link.id)}
          />
        </li>
      ))}
    </ul>
  );
}
