import Link from "next/link";

import { SITE } from "@/config/site.config";
import { formatPostTime } from "@/lib/format";
import { buildNewsDetailPath } from "@/lib/urls";
import type { Post } from "@/lib/vtvlive-sdk/index";

/**
 * UI/PostItem — một dòng tin: ảnh thu nhỏ + tiêu đề (tối đa 2 dòng) + thời gian
 * (bản gốc: `NewsPost`). Dùng ở khối tin trang chủ và trang danh sách tin.
 * Bài không có ảnh dùng ảnh mặc định.
 */

const FALLBACK_THUMBNAIL = "/assets/images/common/img-post-default.png";

export function PostItem({ post }: { post: Post }) {
  return (
    <Link
      href={buildNewsDetailPath(post)}
      data-element="post-item"
      data-api-source="hub:posts"
      className="py-16 flex gap-x-20 pc:py-16 border-b border-line-soft"
    >
      <img
        className="object-contain aspect-[160/89]"
        width={160}
        height={89}
        {...(post.image ? {} : { "data-api-fallback": true })}
        src={post.image ?? FALLBACK_THUMBNAIL}
        alt={SITE.name}
      />
      <div className="flex flex-col justify-between">
        <p className="line-clamp-2 fs-16 leading-24 hover:text-primary duration-100">
          {post.title ?? ""}
        </p>
        <span className="leading-32 text-muted">{formatPostTime(post.createdAt)}</span>
      </div>
    </Link>
  );
}
