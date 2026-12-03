import assert from "node:assert/strict";
import { test } from "node:test";

import { HttpClient } from "./http-client.ts";
import { NewsModule } from "./modules.ts";
import type { RawPost, SdkConfig } from "./types.ts";

const CONFIG: SdkConfig = {
  appId: 28,
  clientId: "test",
  redirectUri: "http://localhost/callback",
  env: "prod",
  hubUrl: "http://localhost",
  gameServicesUrl: "http://localhost/api/",
  debug: false,
};

const rawPost = (id: number, statusLabel: string): RawPost => ({
  id,
  category_id: 1,
  title: `Bài ${id}`,
  slug: `bai-${id}`,
  image: null,
  desc: null,
  status: 0,
  status_label: statusLabel,
  created_at: "2026-01-01T00:00:00.000000Z",
  published_at: "01/01/2026 - 00:00:00",
});

/** Thay fetch bằng bản trả về phong bì Hub API chứa `posts`. */
function stubFetch(posts: RawPost[]): () => void {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({ success: true, messages: "ok", statusCode: 200, data: posts })) as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

test("getPosts mặc định đưa bài HOT lên đầu", async () => {
  const restore = stubFetch([rawPost(1, ""), rawPost(2, "HOT"), rawPost(3, "")]);
  try {
    const news = new NewsModule(CONFIG, new HttpClient(CONFIG));
    const posts = await news.getPosts({ categoryId: 1 });
    assert.deepEqual(posts.map((post) => post.id), [2, 1, 3]);
  } finally {
    restore();
  }
});

test("getPosts với hotFirst=false giữ nguyên thứ tự API", async () => {
  const restore = stubFetch([rawPost(1, ""), rawPost(2, "HOT"), rawPost(3, "")]);
  try {
    const news = new NewsModule(CONFIG, new HttpClient(CONFIG));
    const posts = await news.getPosts({ categoryId: 1, hotFirst: false });
    assert.deepEqual(posts.map((post) => post.id), [1, 2, 3]);
  } finally {
    restore();
  }
});
