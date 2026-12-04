import type { Profile } from "@/lib/data";

// 사진이 살짝 떠 보이도록: 흰 테두리 + 따뜻한 색의 부드러운 그림자 + 위쪽 하이라이트
const avatarClass =
  "h-24 w-24 rounded-full ring-4 ring-white/80 shadow-[0_18px_40px_-14px_rgb(124_45_18/0.45),0_4px_10px_-4px_rgb(124_45_18/0.2)] sm:h-28 sm:w-28";

export default function ProfileHeader({ name, bio, photoUrl }: Profile) {
  return (
    <header className="flex flex-col items-center text-center">
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={`${name} 프로필 사진`}
          className={`${avatarClass} object-cover`}
        />
      ) : (
        <div
          aria-hidden
          className={`${avatarClass} flex items-center justify-center bg-linear-to-br from-orange-300 to-rose-400 text-3xl font-semibold text-white`}
        >
          {name.charAt(0)}
        </div>
      )}
      <h1 className="mt-6 text-2xl font-bold tracking-tight">{name}</h1>
      <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-foreground/60">
        {bio}
      </p>
    </header>
  );
}
