import { Suspense } from "react";
import LinkCard from "@/components/LinkCard";
import ProfileHeader from "@/components/ProfileHeader";
import { getLinks, getProfile } from "@/lib/data";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-10 px-6 pt-16 pb-20 sm:gap-12 sm:px-8 sm:pt-24">
      <Suspense
        fallback={
          <p className="text-center text-sm text-foreground/50">불러오는 중…</p>
        }
      >
        <Content />
      </Suspense>
    </main>
  );
}

async function Content() {
  const [profile, links] = await Promise.all([getProfile(), getLinks()]);
  return (
    <>
      <ProfileHeader {...profile} />
      <ul className="flex flex-col gap-4">
        {links.map((link) => (
          <li key={link.id}>
            <LinkCard {...link} />
          </li>
        ))}
      </ul>
    </>
  );
}
