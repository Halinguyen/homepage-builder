import { splitAction, type AuthUser } from "@wp/contracts";
import { CODE_ACTIONS, PERMISSION_ROUTE_MAPS } from "./constants";

export type PagePermission = Record<string, boolean>;

export function matchRoute(pathname: string): string | null {
  const segs = pathname.replace(/\/+$/, "").split("/");
  for (const key of Object.keys(PERMISSION_ROUTE_MAPS)) {
    const pat = key.split("/");
    if (pat.length !== segs.length) continue;
    if (pat.every((p, i) => (p.startsWith("[") && p.endsWith("]")) || p === segs[i])) return key;
  }
  return null;
}

/** Chỉ để ẩn/hiện UI. API hỏi IAM và kiểm tra lại mọi thao tác. */
export function can(user: AuthUser, code: string, action = "view"): boolean {
  return user.permissions.some((p) => p.code === code && p.actions[action] === true);
}

/** `canAction(user, "project:update")`. */
export function canAction(user: AuthUser, action: string): boolean {
  const { code, verb } = splitAction(action);
  return can(user, code, verb);
}

export function resolvePagePermission(user: AuthUser, pathname: string): { allowed: boolean; actions: PagePermission } {
  const key = matchRoute(pathname);
  if (!key) return { allowed: true, actions: {} };

  const { code } = splitAction(PERMISSION_ROUTE_MAPS[key] as string);
  if (!canAction(user, PERMISSION_ROUTE_MAPS[key] as string)) return { allowed: false, actions: {} };

  const actions: PagePermission = { view: true };
  for (const a of CODE_ACTIONS[code] ?? []) actions[a] = can(user, code, a);
  return { allowed: true, actions };
}
