import { getDb, hasDatabase } from "@/lib/mongodb";

export type Profile = {
  name: string;
  bio: string;
  /** 프로필 사진 URL. 없으면 이름 첫 글자를 표시합니다. */
  photoUrl?: string;
};

export type LinkItem = {
  id: string;
  title: string;
  url: string;
};

type ProfileDoc = Profile & { _id: string };
type LinkDoc = Omit<LinkItem, "id"> & {
  _id: string;
  order: number;
  clicks: number;
};

// 프로필 정보. 이 값이 기준이며 DB의 프로필 문서도 매번 이 값으로 맞춰집니다.
// (MONGODB_URI가 없거나 DB에 연결할 수 없으면 그대로 화면에 사용)
const seedProfile: Profile = {
  name: "최윤수",
  bio: "AML 등 컴플라이언스 업무 전반 담당",
  photoUrl: "/Profile.jpg",
};

// 링크 목록. 이 값이 기준이며 DB의 링크도 매번 이 값(제목·주소·순서)으로 맞춰집니다.
// 클릭 수는 id별로 DB에 그대로 유지됩니다. (MONGODB_URI가 없거나 DB에 연결할 수 없으면 그대로 화면에 사용)
const seedLinks: LinkItem[] = [
  { id: "github", title: "Github", url: "https://github.com/espiegle9-ctrl" },
  {
    id: "linkedin",
    title: "LinkedIn",
    url: "https://www.linkedin.com/in/%EC%9C%A4%EC%88%98-%EC%B5%9C-308299273/",
  },
  { id: "blog", title: "Blog", url: "https://blog.naver.com/espiegle_h" },
];

async function syncSeedData() {
  const db = await getDb();
  await db
    .collection<ProfileDoc>("profile")
    .updateOne(
      { _id: "main" },
      { $set: seedProfile },
      { upsert: true },
    );
  await db.collection<LinkDoc>("links").bulkWrite(
    seedLinks.map(({ id, title, url }, order) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { title, url, order }, $setOnInsert: { clicks: 0 } },
        upsert: true,
      },
    })),
    { ordered: false },
  ).catch((error) => {
    // 동시 요청이 같은 링크를 먼저 만든 경우(중복 키)는 무시
    if ((error as { code?: number }).code !== 11000) throw error;
  });
}

/** DB 작업이 실패하면(연결 불가 등) 경고만 남기고 대체값을 사용합니다. */
async function withFallback<T>(
  label: string,
  run: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(`[linknamu] ${label}: DB 사용 불가, 임시 데이터로 대체합니다. (${reason})`);
    return fallback;
  }
}

export async function getProfile(): Promise<Profile> {
  if (!hasDatabase) return seedProfile;
  return withFallback(
    "프로필 조회",
    async () => {
      await syncSeedData();
      const db = await getDb();
      const doc = await db
        .collection<ProfileDoc>("profile")
        .findOne({ _id: "main" });
      if (!doc) return seedProfile;
      return { name: doc.name, bio: doc.bio, photoUrl: doc.photoUrl };
    },
    seedProfile,
  );
}

export async function getLinks(): Promise<LinkItem[]> {
  if (!hasDatabase) return seedLinks;
  return withFallback(
    "링크 조회",
    async () => {
      await syncSeedData();
      const db = await getDb();
      const docs = await db
        .collection<LinkDoc>("links")
        .find({})
        .sort({ order: 1 })
        .toArray();
      return docs.map((d) => ({ id: d._id, title: d.title, url: d.url }));
    },
    seedLinks,
  );
}

/**
 * 모든 링크의 현재 클릭 수를 한 번에 가져옵니다. ({ 링크 id: 클릭 수 })
 * DB를 쓸 수 없으면 빈 객체를 반환하고, 화면에는 0회가 그대로 표시됩니다.
 */
export async function getClickCounts(): Promise<Record<string, number>> {
  if (!hasDatabase) return {};
  return withFallback(
    "클릭 수 조회",
    async () => {
      const db = await getDb();
      const docs = await db
        .collection<LinkDoc>("links")
        .find({}, { projection: { clicks: 1 } })
        .toArray();
      return Object.fromEntries(docs.map((d) => [d._id, d.clicks ?? 0]));
    },
    {},
  );
}

/**
 * 클릭 수를 1 올리고 이동할 URL을 반환합니다. 없는 링크면 null.
 * DB를 쓸 수 없으면 클릭 수는 기록되지 않지만 이동은 가능하도록 임시 데이터의 URL을 반환합니다.
 */
export async function recordClick(id: string): Promise<string | null> {
  const fallbackUrl = seedLinks.find((l) => l.id === id)?.url ?? null;
  if (!hasDatabase) return fallbackUrl;
  return withFallback(
    "클릭 집계",
    async () => {
      const db = await getDb();
      const doc = await db
        .collection<LinkDoc>("links")
        .findOneAndUpdate({ _id: id }, { $inc: { clicks: 1 } });
      return doc?.url ?? null;
    },
    fallbackUrl,
  );
}
