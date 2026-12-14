import type { LinkItem } from "@/lib/data";

type Props = LinkItem & {
  clicks: number;
  /** 카드를 열었을 때(왼쪽 클릭·가운데 클릭) 호출됩니다. */
  onOpen?: () => void;
};

export default function LinkCard({ id, title, clicks, onOpen }: Props) {
  return (
    <a
      // 서버에서 클릭 수를 집계한 뒤 실제 URL로 리디렉션됩니다.
      href={`/go/${encodeURIComponent(id)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onOpen}
      onAuxClick={(e) => {
        if (e.button === 1) onOpen?.();
      }}
      className={[
        // 제목은 가운데, 클릭 수는 오른쪽 끝에 두기 위한 3칸 그리드
        "grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-3xl px-6 py-[18px] text-[15px] font-semibold tracking-tight",
        // 글래스모피즘: 반투명 흰 면 + 배경 블러 + 밝은 테두리 + 위쪽 안쪽 하이라이트
        "border border-white/70 bg-white/45 backdrop-blur-xl backdrop-saturate-150",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_10px_30px_-18px_rgb(124_45_18/0.35)]",
        // 절제된 호버: 살짝 밝아지고 아주 조금 떠오름
        "transition duration-300 ease-out hover:-translate-y-px hover:bg-white/65 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_14px_34px_-18px_rgb(124_45_18/0.45)]",
        "active:translate-y-0 active:bg-white/55 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
      ].join(" ")}
    >
      <span aria-hidden />
      <span className="text-center">{title}</span>
      <span className="justify-self-end text-xs font-medium tabular-nums text-foreground/45">
        <span className="sr-only">클릭 수 </span>
        {clicks.toLocaleString("ko-KR")}회
      </span>
    </a>
  );
}
