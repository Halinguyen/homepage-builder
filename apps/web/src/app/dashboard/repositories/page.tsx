"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createRepositorySchema, type CreateRepositoryInput } from "@wp/contracts";
import { toast } from "sonner";
import { Can } from "@/components/auth/auth-guard";
import { PageHead } from "@/components/layout/dashboard-shell";
import { Badge, Button, Card, EmptyState, ErrorState, Input, Label, Select, Skeleton } from "@/components/ui/primitives";
import { useCreateRepository, useRepositories } from "@/features/repositories/hooks";
import { ApiError } from "@/lib/api";

function CreateRepositoryForm({ onDone }: { onDone: () => void }) {
  const create = useCreateRepository();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createRepositorySchema),
    defaultValues: { provider: "github" as const, defaultBranch: "main" },
  });

  const submit = handleSubmit(async (values: CreateRepositoryInput) => {
    try {
      await create.mutateAsync(values);
      toast.success("Đã thêm repository");
      onDone();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Thêm repository thất bại");
    }
  });

  return (
    <Card>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="name" error={errors.name?.message}>
            Tên
          </Label>
          <Input id="name" {...register("name")} />
        </div>
        <div>
          <Label htmlFor="provider">Provider</Label>
          <Select id="provider" {...register("provider")}>
            <option value="github">GitHub</option>
            <option value="gitlab">GitLab</option>
            <option value="generic">Git khác</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="remoteUrl" error={errors.remoteUrl?.message}>
            URL (https)
          </Label>
          <Input id="remoteUrl" placeholder="https://github.com/org/repo.git" {...register("remoteUrl")} />
        </div>
        <div>
          <Label htmlFor="defaultBranch" error={errors.defaultBranch?.message}>
            Branch mặc định
          </Label>
          <Input id="defaultBranch" {...register("defaultBranch")} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="credentialRef" error={errors.credentialRef?.message}>
            Tham chiếu credential (tên secret, không phải token)
          </Label>
          <Input id="credentialRef" {...register("credentialRef", { setValueAs: (v: string) => v || undefined })} />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Đang lưu..." : "Thêm repository"}
          </Button>
          <Button variant="ghost" onClick={onDone}>
            Huỷ
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function RepositoriesPage() {
  const repos = useRepositories();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHead
        title="Repository"
        actions={
          <Can action="manage">
            <Button onClick={() => setCreating((v) => !v)}>Thêm repository</Button>
          </Can>
        }
      />
      {creating && (
        <div className="mb-4">
          <CreateRepositoryForm onDone={() => setCreating(false)} />
        </div>
      )}
      {repos.isLoading && <Skeleton className="h-14" />}
      {repos.isError && <ErrorState message={repos.error.message} onRetry={() => void repos.refetch()} />}
      {repos.data?.length === 0 && <EmptyState title="Chưa có repository" hint="Thêm nguồn code để tạo template và project." />}
      {repos.data && repos.data.length > 0 && (
        <ul className="space-y-2">
          {repos.data.map((r) => (
            <li key={r.id}>
              <Card className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.remoteUrl} · {r.defaultBranch}
                  </p>
                </div>
                <Badge>{r.provider}</Badge>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
