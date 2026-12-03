"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Globe, Layers, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/stores/auth";

// Mã lỗi do API gắn vào ?error= khi quay về từ VLIVE IAM.
const ERRORS: Record<string, string> = {
  access_denied: "Tài khoản của bạn chưa được cấp quyền vào hệ thống. Hãy liên hệ quản trị viên.",
  unavailable: "Hệ thống đăng nhập tạm thời lỗi, vui lòng thử lại.",
  login_failed: "Đăng nhập thất bại, vui lòng thử lại.",
};

function LoginForm() {
  const params = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [loading, setLoading] = useState(false);

  const code = params.get("error");
  const error = code ? (ERRORS[code] ?? ERRORS.login_failed) : "";
  const expired = params.get("expired") === "1";

  const submit = () => {
    setLoading(true);
    login("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] lg:flex-row">
      {/* CỘT TRÁI: Branding & minh họa dashboard */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#123468] via-[#1B4A8B] to-[#13386E] p-8 text-white lg:w-1/2 lg:p-14">
        <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-teal-400/15 blur-2xl" />
        <div className="pointer-events-none absolute right-10 top-12 size-24 rounded-full bg-gradient-to-tr from-teal-400/30 to-cyan-300/20 blur-md" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 size-96 rounded-full bg-blue-500/20 blur-2xl" />
        <div className="pointer-events-none absolute bottom-24 right-12 size-5 rounded-full bg-emerald-400/80" />

        <div className="hidden lg:block" />

        <div className="relative z-10 mx-auto my-auto flex max-w-lg flex-col items-center text-center">
          <div className="mb-3 flex flex-col items-center">
            <div className="mb-3 size-14 rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-400 p-[2px] shadow-lg shadow-cyan-500/20">
              <div className="flex size-full items-center justify-center rounded-[14px] bg-[#153D77]">
                <Layers className="size-8 text-cyan-300" />
              </div>
            </div>
            <span className="text-sm font-medium tracking-wide text-blue-100">Clone Website Studio</span>
          </div>

          <h1 className="mb-3 mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            Clone Website Studio
          </h1>
          <p className="mb-10 text-base font-normal text-blue-100/90 sm:text-lg">
            Công cụ tạo bản sao website dễ dàng &amp; hiệu quả
          </p>

          {/* Mockup dashboard minh họa */}
          <div className="w-full max-w-md rounded-xl border border-white/20 bg-white/95 p-4 text-left text-slate-700 shadow-2xl backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-rose-400" />
                <span className="size-2.5 rounded-full bg-amber-400" />
                <span className="size-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                <LayoutDashboard className="size-3 text-blue-600" /> Dashboard
              </span>
              <div className="w-8" />
            </div>

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-3 space-y-2 border-r border-slate-100 pr-2">
                <div className="h-2.5 w-full rounded bg-blue-100" />
                <div className="h-2 w-4/5 rounded bg-slate-100" />
                <div className="h-2 w-3/4 rounded bg-slate-100" />
                <div className="h-2 w-5/6 rounded bg-slate-100" />
                <div className="pt-4">
                  <div className="h-12 w-full rounded-lg border border-blue-100/60 bg-gradient-to-br from-blue-50 to-cyan-50" />
                </div>
              </div>

              <div className="col-span-9 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex items-center justify-center rounded-lg bg-slate-50 p-2.5">
                    <div className="size-11 rounded-full border-[5px] border-teal-400 border-r-sky-300 border-t-blue-600" />
                  </div>
                  <div className="flex h-16 items-end justify-between gap-1 rounded-lg bg-slate-50 p-2.5">
                    <div className="h-5 w-2 rounded-t bg-blue-300" />
                    <div className="h-9 w-2 rounded-t bg-blue-500" />
                    <div className="h-7 w-2 rounded-t bg-teal-400" />
                    <div className="h-11 w-2 rounded-t bg-blue-600" />
                    <div className="h-8 w-2 rounded-t bg-cyan-400" />
                  </div>
                  <div className="flex flex-col justify-between rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 p-2 text-white">
                    <Globe className="size-4 opacity-80" />
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-white/40" />
                      <div className="h-1.5 w-2/3 rounded bg-white/70" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 rounded-lg bg-slate-50 p-2.5">
                  <div className="flex items-center justify-between">
                    <div className="h-2 w-24 rounded bg-slate-300" />
                    <div className="h-2 w-10 rounded bg-emerald-400" />
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-blue-600 to-teal-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 text-center text-xs text-blue-200/60 lg:mt-0">
          © {new Date().getFullYear()} Clone Website Studio. All rights reserved.
        </div>
      </div>

      {/* CỘT PHẢI: Form đăng nhập */}
      <div className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-10 lg:w-1/2 lg:p-12">
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-gradient-to-tr from-blue-200/40 to-purple-200/40 blur-3xl" />

        <main className="relative z-10 mx-auto my-auto w-full max-w-[420px] py-8">
          <div className="mb-7 text-center">
            <p className="mb-1 text-sm font-medium text-slate-500">Đăng nhập vào tài khoản</p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-[26px]">Clone Website Studio</h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-[0_8px_30px_rgb(0,0,0,0.06)] sm:p-8">
            {expired && !error && (
              <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Phiên đã hết hạn, vui lòng đăng nhập lại.
              </p>
            )}
            {error && (
              <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <p className="mb-5 text-center text-sm text-slate-500">
              Đăng nhập một lần bằng tài khoản VLIVE. Mật khẩu và xác thực hai lớp do VLIVE IAM quản lý.
            </p>

            <button
              type="button"
              onClick={submit}
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#2468B5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D5698] active:bg-[#184880] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShieldCheck className="size-4" />
              {loading ? "Đang chuyển sang VLIVE IAM..." : "Đăng nhập bằng VLIVE IAM"}
            </button>
          </div>
        </main>

        <div className="hidden lg:block" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
