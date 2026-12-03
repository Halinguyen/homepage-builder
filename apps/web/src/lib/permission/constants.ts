import { Actions } from "@wp/contracts";

/**
 * Route → quyền yêu cầu. Khoá là pattern đường dẫn Next (`[param]` khớp 1 segment).
 * - chuỗi: action IAM, ví dụ `project:view`
 * Route không có trong map → chỉ cần đăng nhập.
 * Chỉ để ẩn/hiện giao diện; API luôn hỏi IAM và trả 403 (IAM BB-8).
 */
export const PERMISSION_ROUTE_MAPS: Record<string, string> = {
  "/dashboard/projects": Actions.ProjectView,
  "/dashboard/repositories": Actions.RepositoryView,
  "/editor/[projectId]": Actions.ProjectView,
  "/editor/[projectId]/assets": Actions.ProjectView,
  "/editor/[projectId]/visual": Actions.ProjectView,
  "/editor/[projectId]/content": Actions.ProjectView,
  "/editor/[projectId]/theme": Actions.ProjectView,
  "/editor/[projectId]/styles": Actions.ProjectView,
  "/editor/[projectId]/metadata": Actions.ProjectView,
};

/** Action cần dựng thành `usePagePermission()` cho từng code (ngoài `view`). */
export const CODE_ACTIONS: Record<string, string[]> = {
  project: ["create", "update", "preview", "deploy", "generate"],
  repository: ["manage"],
};
