"use client";

import { type RefObject, useEffect } from "react";
import Swiper from "swiper";
import type { SwiperOptions } from "swiper/types";

/**
 * Khởi tạo thư viện Swiper trên một phần tử (giống `new Swiper(el, options)` của bản gốc)
 * và tự huỷ khi component bị gỡ.
 *
 * Yêu cầu về markup (tên class do Swiper quy định, KHÔNG đổi):
 *   container (ref)
 *   └─ .swiper-wrapper
 *       └─ .swiper-slide  (mỗi slide)
 * Giống bản gốc, site KHÔNG nạp stylesheet của Swiper; mọi style do component tự viết.
 *
 * @param options Cấu hình Swiper. Phải là hằng số khai báo ngoài component
 *                (chỉ đọc một lần lúc khởi tạo).
 */
export function useSwiper(
  containerRef: RefObject<HTMLElement | null>,
  options: SwiperOptions,
): void {
  useEffect(() => {
    if (!containerRef.current) return;
    const swiper = new Swiper(containerRef.current, options);
    return () => {
      swiper.destroy(true, true);
    };
  }, [containerRef, options]);
}
