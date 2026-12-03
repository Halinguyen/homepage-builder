"use client";

import { useEffect, useId } from "react";

/**
 * UI/ParticlesBackground — lớp hạt sáng nối dây phủ kín phần tử cha (thư viện particles.js).
 * Bản gốc: `<div id="particles-js">` + lời gọi `particlesJS("particles-js", {...})` trong bundle.
 *
 * Thư viện được nạp động ở trình duyệt (không chạy được phía server).
 * Phần tử cha cần `position: relative`.
 */

/** Cấu hình hạt, giữ nguyên các thông số có tác dụng của bản gốc. */
const PARTICLES_CONFIG = {
  particles: {
    number: { value: 100, density: { enable: true, value_area: 800 } },
    color: { value: "#ffffff" },
    shape: { type: "circle", stroke: { width: 0, color: "#000000" } },
    opacity: { value: 0.5, random: false, anim: { enable: false } },
    size: { value: 5, random: true, anim: { enable: false } },
    line_linked: {
      enable: true,
      distance: 150,
      color: "#ffffff",
      opacity: 0.4,
      width: 1,
    },
    move: {
      enable: true,
      speed: 6,
      direction: "none",
      random: false,
      straight: false,
      out_mode: "out",
      bounce: false,
      attract: { enable: false, rotateX: 600, rotateY: 1200 },
    },
  },
  interactivity: {
    detect_on: "canvas",
    events: {
      onhover: { enable: true, mode: "repulse" },
      onclick: { enable: true, mode: "push" },
      resize: true,
    },
    modes: {
      repulse: { distance: 200, duration: 0.4 },
      push: { particles_nb: 4 },
    },
  },
  retina_detect: true,
};

export function ParticlesBackground() {
  // particles.js tìm phần tử theo id nên mỗi instance cần một id riêng.
  const elementId = `particles-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => {
    let isCancelled = false;

    import("particles.js")
      .then(() => {
        if (isCancelled) return;
        window.particlesJS?.(elementId, PARTICLES_CONFIG);
      })
      .catch((error: unknown) => {
        console.error("[ParticlesBackground] Không nạp được particles.js:", error);
      });

    return () => {
      isCancelled = true;
      // Dừng vòng lặp vẽ và gỡ canvas của instance này khi rời trang.
      const instances = window.pJSDom ?? [];
      instances.forEach((instance) => instance.pJS.fn.vendors.destroypJS());
      window.pJSDom = [];
    };
  }, [elementId]);

  return (
    <div
      id={elementId}
      aria-hidden="true"
      data-element="particles"
      className="absolute top-0 left-0 z-1 h-full w-full"
    />
  );
}
