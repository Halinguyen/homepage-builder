"use client";

import type { SelectHTMLAttributes } from "react";
import { Select } from "@/components/ui/primitives";
import { useHubGames } from "@/features/hub/hooks";

/**
 * Chọn game cho project từ danh sách VPlay Hub cho phép (không nhập tay). Để trống = dùng dữ liệu mẫu.
 * Đổi game sau khi đã preview/deploy chỉ có hiệu lực ở lần build sau (template nhúng GAMEHUBID lúc build).
 */
export function GameSelect({ value, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { value?: string }) {
  const games = useHubGames();
  const selected = games.data?.find((g) => g.gameId === value);

  return (
    <div>
      <Select {...props} value={value} disabled={props.disabled || games.isLoading || games.isError}>
        <option value="">{games.isLoading ? "Đang tải danh sách game..." : "Chưa gắn game (dùng dữ liệu mẫu)"}</option>
        {games.data?.map((g) => (
          <option key={g.gameId} value={g.gameId}>
            {g.name} (ID {g.gameId})
          </option>
        ))}
      </Select>
      {games.isError && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          Chưa kết nối được danh sách game từ Hub. Vẫn tạo được project dùng dữ liệu mẫu.
        </p>
      )}
      {games.data?.length === 0 && <p className="mt-1 text-xs text-muted-foreground">Tài khoản chưa được cấp game nào trên Hub.</p>}
      {selected && (
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          {selected.logoUrl && <img src={selected.logoUrl} alt="" referrerPolicy="no-referrer" className="size-6 rounded object-contain" />}
          <span>
            {selected.cms === "ok" && "Website sẽ dùng dữ liệu thật của game này từ Hub."}
            {selected.cms === "not_found" && "Hub CMS chưa có cấu hình website cho game này: site có thể hiển thị trang mặc định."}
            {selected.cms === "unknown" && "Không lấy được thông tin game từ Hub CMS lúc này."}
          </span>
        </div>
      )}
    </div>
  );
}
