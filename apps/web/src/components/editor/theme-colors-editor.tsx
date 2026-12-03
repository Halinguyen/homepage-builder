"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { useManifestEditor } from "@/features/manifest/use-manifest-editor";
import { useTemplateCapabilities } from "@/features/templates/hooks";
import { sectionText } from "@/lib/manifest-client";
import { compareTokens, parseThemeText, removeColor, setColor, themeToText, tokenError, type ThemeDraft } from "@/lib/theme-colors";
import { useEditorUi } from "@/stores/editor-ui";
import { ColorField } from "./color-field";

const NEW_TOKEN_DEFAULT = "#000000";

/**
 * Sửa `theme.colors` bằng bảng chọn màu. Đọc/ghi cùng bản nháp JSON với ô JSON của phần Theme,
 * nên hai chỗ luôn đồng bộ; lưu vẫn bằng nút "Lưu" chung (optimistic concurrency như cũ).
 *
 * Token lấy từ capabilities của template (`GET /api/v1/templates/:id/capabilities`): chỉ cho thêm token
 * template hỗ trợ. Không tải được danh sách thì cho nhập tay (server vẫn kiểm khi lưu).
 */
export function ThemeColorsEditor({ projectId }: { projectId: string }) {
  const ed = useManifestEditor(projectId);
  const caps = useTemplateCapabilities(ed.project.data?.templateId);
  const draft = useEditorUi((s) => s.drafts[projectId]?.theme);
  const setDraft = useEditorUi((s) => s.setDraft);
  const [newToken, setNewToken] = useState("");
  const [newTokenError, setNewTokenError] = useState<string | null>(null);

  if (!ed.base || ed.needsClone) return null;

  const parsed = parseThemeText(draft ?? sectionText(ed.base, "theme"));
  if (!parsed.ok) {
    return (
      <Card className="text-sm text-muted-foreground">
        Không hiển thị được bảng màu: {parsed.reason}. Sửa trong ô JSON bên dưới hoặc bấm "Bỏ thay đổi".
      </Card>
    );
  }

  const theme = parsed.theme;
  const supported = caps.data?.themeTokens;
  const { missing, unsupported } = supported ? compareTokens(supported, theme.colors) : { missing: [], unsupported: [] };
  const write = (next: ThemeDraft) => setDraft(projectId, "theme", themeToText(next));
  const addToken = (token: string) => write(setColor(theme, token, NEW_TOKEN_DEFAULT));
  const problemsFor = (token: string) =>
    [...ed.localProblems, ...ed.serverProblems].filter((p) => p.path === `theme.colors.${token}`).map((p) => p.message);

  const addTyped = () => {
    const token = newToken.trim();
    const err = tokenError(token, theme.colors);
    setNewTokenError(err);
    if (err) return;
    addToken(token);
    setNewToken("");
  };

  const entries = Object.entries(theme.colors);

  return (
    <Card className="space-y-3">
      <div>
        <h3 className="font-medium">Màu</h3>
        <p className="text-xs text-muted-foreground">
          {supported
            ? `Template hỗ trợ ${supported.length} token màu.`
            : caps.isLoading
              ? "Đang tải danh sách token của template..."
              : "Không tải được danh sách token của template; nhập tên token tay (server kiểm khi lưu)."}
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa đặt màu nào{supported?.length ? "; chọn token bên dưới" : ""}.</p>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map(([token, value]) => {
            const problems = problemsFor(token);
            return (
              <li key={token} className="flex flex-wrap items-center gap-3 py-2">
                <code className="min-w-32 font-mono text-sm">{token}</code>
                <ColorField label={token} value={value} onChange={(hex) => write(setColor(theme, token, hex))} />
                {unsupported.includes(token) && <Badge kind="warn">Template không hỗ trợ</Badge>}
                <Button variant="ghost" aria-label={`Xoá màu ${token}`} className="ml-auto" onClick={() => write(removeColor(theme, token))}>
                  <Trash2 className="size-4" />
                </Button>
                {problems.length > 0 && (
                  <p role="alert" className="w-full text-xs text-destructive">
                    {problems.join("; ")}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {supported ? (
        missing.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Thêm:</span>
            {missing.map((token) => (
              <Button key={token} variant="outline" aria-label={`Thêm màu ${token}`} className="px-2 py-1 font-mono text-xs" onClick={() => addToken(token)}>
                <Plus className="size-3" /> {token}
              </Button>
            ))}
          </div>
        )
      ) : (
        <form
          className="flex flex-wrap items-start gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addTyped();
          }}
        >
          <div>
            <Input
              aria-label="Tên token màu mới"
              aria-invalid={newTokenError !== null}
              placeholder="vd: primary, tab-active"
              value={newToken}
              onChange={(e) => {
                setNewToken(e.target.value);
                setNewTokenError(null);
              }}
              className="w-56 font-mono"
            />
            {newTokenError && <p className="mt-1 text-xs text-destructive">{newTokenError}</p>}
          </div>
          <Button type="submit" variant="outline">
            <Plus className="size-4" /> Thêm màu
          </Button>
        </form>
      )}
    </Card>
  );
}
