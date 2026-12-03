"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProjectSchema, type CreateProjectInput, type ProjectStatus } from "@wp/contracts";
import { toast } from "sonner";
import { Can } from "@/components/auth/auth-guard";
import { GameSelect } from "@/components/project/game-select";
import { TemplatePicker } from "@/components/project/template-picker";
import { PageHead } from "@/components/layout/dashboard-shell";
import { Badge, Button, Card, EmptyState, ErrorState, Input, Label, Skeleton } from "@/components/ui/primitives";
import { useCreateProject, useProjects } from "@/features/projects/hooks";
import { useTemplates } from "@/features/templates/hooks";
import { ApiError } from "@/lib/api";

const STATUS_KIND: Record<ProjectStatus, "neutral" | "info" | "good" | "bad"> = {
  DRAFT: "neutral",
  CLONING: "info",
  ANALYZING: "info",
  READY: "good",
  FAILED: "bad",
  ARCHIVED: "neutral",
};

/** Lỗi từ Hub (`details.upstream = "hub"`) có thông điệp riêng; 403/503 chung của lib/api quá mơ hồ ở đây. */
function projectCreateError(e: unknown): string {
  if (!(e instanceof ApiError)) return "Tạo project thất bại";
  const fromHub = (e.details as { upstream?: string } | undefined)?.upstream === "hub";
  if (fromHub && e.status === 403) return "Tài khoản không được phép tạo website cho game này trên Hub";
  if (fromHub && e.status === 503) return "Chưa kết nối được danh sách game từ Hub";
  return e.message;
}

function CreateProjectForm({ onDone }: { onDone: () => void }) {
  const templates = useTemplates();
  const create = useCreateProject();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateProjectInput>({ resolver: zodResolver(createProjectSchema) });

  const submit = handleSubmit(async (values) => {
    try {
      await create.mutateAsync(values);
      toast.success("Đã tạo project");
      onDone();
    } catch (e) {
      toast.error(projectCreateError(e));
    }
  });

  return (
    <Card>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="name" error={errors.name?.message}>
            Tên project
          </Label>
          <Input id="name" {...register("name")} />
        </div>
        <div className="sm:col-span-2">
          <Label>1. Chọn template làm mẫu</Label>
          <TemplatePicker
            templates={templates.data?.filter((t) => t.status === "ACTIVE" || t.id === watch("templateId"))}
            value={watch("templateId")}
            isLoading={templates.isLoading}
            error={errors.templateId?.message}
            onChange={(id) => setValue("templateId", id, { shouldValidate: true })}
          />
        </div>
        <div>
          <Label htmlFor="ref">Branch hoặc commit (tuỳ chọn)</Label>
          <Input id="ref" placeholder="mặc định: branch chính" {...register("ref", { setValueAs: (v: string) => v || undefined })} />
        </div>
        <div>
          <Label htmlFor="gameId" error={errors.gameId?.message}>
            Game trên VPlay Hub
          </Label>
          <GameSelect id="gameId" value={watch("gameId") ?? ""} {...register("gameId", { setValueAs: (v: string) => v || undefined })} />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Đang tạo..." : "Tạo project"}
          </Button>
          <Button variant="ghost" onClick={onDone}>
            Huỷ
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function ProjectsPage() {
  const projects = useProjects();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHead
        title="Project"
        actions={
          <Can action="create">
            <Button onClick={() => setCreating((v) => !v)}>Tạo project</Button>
          </Can>
        }
      />
      {creating && (
        <div className="mb-4">
          <CreateProjectForm onDone={() => setCreating(false)} />
        </div>
      )}

      {projects.isLoading && (
        <div className="space-y-2">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      )}
      {projects.isError && <ErrorState message={projects.error.message} onRetry={() => void projects.refetch()} />}
      {projects.data?.length === 0 && <EmptyState title="Chưa có project nào" hint="Tạo project từ một template để bắt đầu." />}
      {projects.data && projects.data.length > 0 && (
        <ul className="space-y-2">
          {projects.data.map((p) => (
            <li key={p.id}>
              <Link href={`/editor/${p.id}/content`}>
                <Card className="flex items-center justify-between hover:bg-muted">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.sourceCommitSha ? `commit ${p.sourceCommitSha.slice(0, 8)}` : "chưa clone"} · {p.gameId ? `game ${p.gameId}` : "dữ liệu mẫu"} · cập nhật {new Date(p.updatedAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  <Badge kind={STATUS_KIND[p.status]}>{p.status}</Badge>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
