# AI Image Generation — kiến trúc đề xuất

Trạng thái: **đã có code bước 1–3** (2026-12-03, xem [mục 11](#11-hiện-trạng-code)): API + quyền + hạn mức + idempotency, job `generate`, pipeline sharp, driver `noop` và driver **Google Gemini**, UI editor. Phạm vi: **simple**, nghĩa là sinh ảnh mới cho **một slot** từ prompt bằng **provider ngoài** (API trả phí). Người dùng chọn một ảnh để đưa vào manifest.
Phụ thuộc: slot và metadata do asset detector sinh ra (`asset-detection.md`). Luồng asset hiện có ở `apps/api/src/modules/assets`.

## 1. Mục tiêu và ngoài phạm vi

**Làm**

- Ở editor, mỗi slot ảnh có nút "Tạo bằng AI": người dùng nhập prompt (có gợi ý sẵn theo vai trò slot), chọn số biến thể (1–4), xem các ảnh sinh ra rồi bấm "Dùng ảnh này".
- Ảnh sinh ra được cắt, nén đúng kích thước và định dạng của slot, rồi trở thành `Asset` `READY` như ảnh upload. Manifest không phân biệt ảnh AI hay ảnh upload.

**Không làm ở bản simple**

- Không chỉnh sửa ảnh gốc (inpaint/outpaint, img2img).
- Không tự đổi hàng loạt slot, không fine-tune hay LoRA.
- Không sinh video.
- Không sinh ảnh chứa chữ cho slot `title-`, `text-`, `btn-`: model hiện nay vẽ chữ tiếng Việt có dấu không tin cậy. Những slot này giữ luồng upload.

## 2. Nguyên tắc

1. **API không gọi provider.** API chỉ kiểm tra rồi ghi DB (bản ghi generation + job vào bảng `jobs`, hàng đợi trên Postgres theo ADR 0005). Việc gọi provider nằm ở worker, vì nó chậm (10–60 giây), tốn tiền và cần retry, và như vậy secret của provider chỉ nằm ở worker.
2. **Provider là boundary thay được**, cùng kiểu với `DeployTarget` và `PreviewRuntime`: interface `ImageGenProvider`, driver `noop` để dev/test, driver thật chọn qua env.
3. **Ảnh từ provider là dữ liệu không tin cậy**, giống file người dùng upload: kiểm signature, giới hạn kích thước, giải mã lại, bỏ metadata. Không bao giờ nhận SVG.
4. **Không tự sửa manifest.** Generation chỉ tạo asset ứng viên. Người dùng chọn thì mới `PUT /manifest` (giữ optimistic concurrency hiện có).
5. **Kiểm soát chi phí từ đầu**: quyền riêng, hạn mức, idempotency để retry không bị tính tiền hai lần.

## 3. Thành phần

```text
Editor (web)                 API (control plane)                    Worker (execution plane)               Ngoài
─────────────                ───────────────────                    ────────────────────────               ─────
Slot ▸ "Tạo bằng AI"  ──POST /assets/generations──▶ kiểm quyền + slot + hạn mức
                                                   ghi ai_generations (QUEUED)
                                                   ghi jobs (`generate`)        ──▶ GenerateImageProcessor
                     ◀── 202 {jobId, generationId}                                    │ dựng prompt (slot meta + preset)
SSE / GET jobs/:id   ◀── job.updated ────────────────────────────────────────────────┤ ImageGenProvider.generate() ──▶ Provider API
                                                                                      │ lưu bản thô ai-tmp/ (idempotent)
                                                                                      │ sharp: crop/resize/encode/strip
                                                                                      │ ObjectStorage.put()  ──▶ S3/MinIO
                                                                                      │ assets (READY, source=ai)
                     ◀── asset.generation.completed (assetIds) ◀─────────────────────┘
Chọn ảnh ▸ PUT /manifest (expectedVersion) ──▶ manifest version mới (luồng hiện có)
```

| Thành phần | Vị trí | Mới / sửa |
|---|---|---|
| `GenerationsController`, `GenerationsService` | `apps/api/src/modules/assets/` (cùng module asset) | mới |
| Schema request/response, payload job | `packages/contracts` (`api.ts`, `queue.ts`, `enums.ts`) | sửa: thêm `generate` vào `JobType`/`QueueNames` |
| `GenerateImageProcessor` | `apps/worker/src/processors/generate.processor.ts` | mới, dùng `JobRunner` sẵn có |
| `ImageGenProvider` + driver | `apps/worker/src/infrastructure/imagegen/` | mới |
| `ImagePipeline` (sharp) | `apps/worker/src/infrastructure/imagegen/pipeline.ts` | mới (`sharp` đã có trong `allowBuilds`) |
| `ObjectStorage` cho worker | tách `apps/api/src/infrastructure/storage` ra `packages/storage`, thêm `put`/`get` | ✅ đã có (2026-12-02, cùng đợt `/slots`): `packages/storage` có `put`, `presignGet`; worker đã inject `OBJECT_STORAGE` |
| Bảng `ai_generations`, cột `assets.source`/`generation_id` | `packages/db/prisma/schema.prisma` | migration mới |
| Metadata slot (`width`, `height`, `role`, `section`, `transparent`, `aiGeneratable`) | `TemplateCapabilities.assetSlots` trong `@wp/manifest` (trường tuỳ chọn) | sửa; detector sinh ra |
| Dialog "Tạo bằng AI", lưới ứng viên | `apps/web/src/features/generations/`, `components/editor/` | mới |

## 4. Hợp đồng

### 4.1 API

| Method | Path | Quyền | Ghi chú |
|---|---|---|---|
| POST | `/api/v1/projects/:id/assets/generations` | `asset:generate` | 202 + `{ jobId, generationId, statusUrl }` |
| GET | `/api/v1/projects/:id/assets/generations?assetKey=` | `project:view` | lịch sử theo slot, phân trang cursor |
| GET | `/api/v1/projects/:id/assets/generations/:generationId` | `project:view` | trạng thái + danh sách asset ứng viên |

Request (Zod, `packages/contracts`):

```ts
export const createGenerationRequestSchema = z.object({
  assetKey: semanticKey,                         // slot phải có trong capabilities và aiGeneratable
  prompt: z.string().trim().min(3).max(1000),
  preset: z.enum(['auto', 'background', 'character', 'illustration', 'icon']).default('auto'),
  count: z.number().int().min(1).max(4).default(2),
  /** Client tự sinh: bấm hai lần hoặc mạng chập chờn thì không sinh/tính tiền hai lần. */
  idempotencyKey: z.string().uuid(),
});
```

Lỗi dùng mã hiện có: 400 `VALIDATION_FAILED` (slot không hỗ trợ AI, prompt rỗng), 409 `CONFLICT` (trùng `idempotencyKey` nhưng nội dung khác), cùng hai mã mới: **429 `QUOTA_EXCEEDED`** (`details.resetAt`) và **422 `CONTENT_REJECTED`** (provider từ chối vì chính sách nội dung, không retry).

### 4.2 Job

```ts
export const generateJobPayloadSchema = base.extend({
  projectId: idSchema,
  generationId: idSchema,      // mọi tham số đọc lại từ DB, payload không mang prompt
});
```

Job type `generate` (hàng đợi là bảng `jobs` trong Postgres, ADR 0005), `concurrency` 2 (env `IMAGEGEN_CONCURRENCY`), `max_attempts` 3, backoff mũ qua `run_at`. Chỉ retry khi gặp 429/5xx/timeout. Gặp 4xx hoặc bị từ chối nội dung thì ném `NonRetryableJobError`.

### 4.3 Provider boundary

```ts
export interface ImageGenRequest {
  prompt: string;              // prompt cuối cùng đã dựng
  negativePrompt?: string;     // driver không hỗ trợ thì ghép vào prompt
  width: number;               // kích thước nhắm tới; driver làm tròn về size hỗ trợ gần nhất
  height: number;
  count: number;
  transparentBackground: boolean;
  seed?: number;
  /** Khoá idempotency gửi kèm nếu provider hỗ trợ. */
  requestId: string;
}

export interface ImageGenResult {
  images: { bytes: Uint8Array; mimeType: string }[];   // driver tự tải nếu provider trả URL (host allowlist, giới hạn byte, timeout)
  model: string;
  /** Đơn vị chi phí provider báo về (nếu có), để thống kê. */
  usage?: { units: number; unit: string };
}

export interface ImageGenProvider {
  readonly key: string;              // 'noop' | 'openai' | 'google' | ...
  readonly capabilities: { maxCount: number; sizes: [number, number][]; transparent: boolean };
  generate(req: ImageGenRequest, signal: AbortSignal): Promise<ImageGenResult>;
}

export class ProviderContentRejectedError extends Error {}   // -> NonRetryableJobError('CONTENT_REJECTED')
export class ProviderRateLimitedError extends Error { constructor(public retryAfterMs?: number) { super(); } }
```

Driver `noop` sinh ảnh màu đặc bằng sharp, có ghi chữ kích thước. Nhờ đó dev, e2e và CI chạy đủ vòng đời mà không tốn tiền, giống `PREVIEW_RUNTIME_DRIVER=noop`.

## 5. Xử lý trong worker

1. `JobRunner.run('generate', ...)`: chuyển `ai_generations.status` sang `RUNNING`.
2. **Dựng prompt** từ metadata slot:

   | Vai trò slot (từ detector) | Preset | Phần thêm vào prompt |
   |---|---|---|
   | `bg-*` | background | "full-bleed background, no text, no logo, no UI", tỉ lệ theo slot |
   | `art`, `img-*` trong `characters` | character | "single character, centered, transparent background" khi slot là PNG/WebP có alpha |
   | `img-*` khác | illustration | — |
   | `icon-*` | icon | "simple flat icon, transparent background, no text" |
   | `title-`, `text-`, `btn-`, `logo-`, `badge-`, `frame-`, `line-` | — | `aiGeneratable=false`: không hiện nút |

   Hậu tố chung: phong cách lấy từ template (khai báo một lần trong capabilities, ví dụ "Chinese wuxia game art") và 3–5 màu chủ đạo của section (detector đã có). Prompt người dùng đứng trước; phần hệ thống thêm vào được ghi riêng trong `ai_generations.final_prompt` để giải thích kết quả.
3. **Idempotency**: nếu `ai-tmp/{generationId}/` đã có bản thô từ lần chạy trước thì bỏ qua bước gọi provider. Sau khi provider trả về, ghi bản thô ngay rồi mới xử lý tiếp. Nhờ vậy một lần retry vì lỗi storage hay DB không gọi provider lần nữa.
4. **Hậu xử lý** (`ImagePipeline`, sharp):
   - Giải mã lại ảnh, từ chối nếu không đúng loại hoặc vượt 40 MP.
   - Cắt và co về đúng `width × height` của slot (`fit: cover`, `position: attention`).
   - Slot cần trong suốt mà ảnh không có alpha thì đánh dấu cảnh báo, không tự tách nền ở bản simple.
   - Encode theo `acceptedMime` đầu tiên phù hợp: WebP mặc định, PNG nếu cần alpha mà slot không nhận WebP.
   - Bỏ EXIF/metadata, kiểm `ASSET_MAX_BYTES`, rồi chạy lại `detectMime` của module assets (dùng chung một hàm).
5. Ghi `projects/{projectId}/assets/{assetId}.{ext}` qua `ObjectStorage.put`. Tạo `Asset` với `status=READY`, `source='ai'`, `generationId`, `assetKey` = slot. Audit `asset.generated`.
6. `ai_generations.status = SUCCEEDED`, publish `asset.generation.completed { generationId, assetIds }`, rồi xoá `ai-tmp/{generationId}/`.
7. Ảnh ứng viên không được chọn: job `cleanup` xoá asset `source='ai'` không được manifest nào tham chiếu sau 7 ngày (đặt cấu hình được).

## 6. Dữ liệu

```prisma
model AiGeneration {
  id             String   @id @default(uuid(7)) @db.Uuid
  projectId      String   @map("project_id") @db.Uuid
  assetKey       String   @map("asset_key")
  jobId          String?  @map("job_id") @db.Uuid
  idempotencyKey String   @map("idempotency_key")
  provider       String                       // 'openai' | 'google' | 'noop' ...
  model          String?
  prompt         String                       // prompt người dùng
  finalPrompt    String?  @map("final_prompt")
  params         Json                         // preset, count, width, height, transparent, seed
  status         String   @default("QUEUED")  // QUEUED RUNNING SUCCEEDED FAILED
  errorCode      String?  @map("error_code")
  usageUnits     Decimal? @map("usage_units")
  requestedBy    String   @map("requested_by")  // sub IAM
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(3)
  finishedAt     DateTime? @map("finished_at") @db.Timestamptz(3)
  project        Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@unique([projectId, idempotencyKey])
  @@index([projectId, assetKey, createdAt(sort: Desc)])
  @@map("ai_generations")
}
// Asset thêm: source String @default("upload")  ('upload' | 'ai'), generationId String? @db.Uuid
```

Không lưu API key, header hay response thô của provider. Prompt là nội dung người dùng nhập: có thể lưu, có log khi audit, nhưng **không ghi vào log ứng dụng**.

## 7. Bảo mật, chi phí, vận hành

| Chủ đề | Quyết định |
|---|---|
| Quyền | Action IAM mới **`asset:generate`**, chỉ gán cho `editor` và `admin` (thêm vào `apps/api/iam/catalog.json` rồi `pnpm iam:sync`). Tách khỏi `project:update` để có thể cho phép sửa nhưng không cho tiêu tiền |
| Hạn mức | Đếm theo ngày bằng `count` trên `ai_generations` trong Postgres (không có Redis, ADR 0005): theo người dùng (ví dụ 50 ảnh/ngày) và theo project (ví dụ 200 ảnh/ngày). Mỗi request kiểm số lượng trước khi tạo job. Vượt hạn mức trả 429 `QUOTA_EXCEEDED`. Giá trị lấy từ env |
| Secret | `IMAGEGEN_API_KEY` chỉ có ở worker, đọc qua `SECRET_MANAGER_REFERENCE`. `env.ts` của worker kiểm tra khi khởi động: driver khác `noop` mà thiếu key thì không chạy |
| Egress | Worker chỉ được ra host của provider (và host CDN nếu provider trả URL). Allowlist host trong driver và ở network policy |
| Timeout | 120 giây mỗi lần gọi (`AbortSignal`), job timeout 5 phút |
| Nội dung | Dựa vào moderation của provider. Bị từ chối thì trả 422 `CONTENT_REJECTED`, ghi audit, không retry |
| Quan sát | Metric: số generation theo trạng thái, độ trễ provider, `usage_units` theo ngày và provider. Log mang `generationId`/`jobId`, không mang prompt |
| Bản quyền / điều khoản | Chọn provider có điều khoản cho phép dùng thương mại ảnh sinh ra. Ghi `provider` + `model` cho mỗi asset để truy vết |

## 8. Frontend

- Trang `editor/[projectId]/assets` nhóm slot theo section (dữ liệu từ detector). Slot có `aiGeneratable` hiện nút **Tạo bằng AI**.
- Dialog gồm: ảnh gốc của slot (để so sánh), ô prompt (gợi ý mẫu theo preset), số biến thể, nút Tạo. Khi đang chạy thì hiển thị tiến độ qua hook `features/jobs` sẵn có (REST là nguồn chuẩn, SSE chỉ để báo).
- Kết quả: lưới ứng viên. Bấm **Dùng ảnh này** thì `PUT /manifest` với `assets[slot] = { objectKey, mimeType }` và `expectedVersion`. Gặp 409 thì tải lại manifest rồi hỏi người dùng.
- Tab **Lịch sử** theo slot: các generation trước kèm prompt để dùng lại. Hiện số lượt còn lại trong ngày.

## 9. Lộ trình

| Bước | Việc | Xong khi |
|---|---|---|
| 1 | Contracts, migration, `packages/storage` (+`put`/`get`), API + quyền + hạn mức, processor với driver `noop`, pipeline sharp | e2e: tạo generation, nhận 2 asset READY đúng kích thước slot, chọn vào manifest |
| 2 | Driver provider thật đầu tiên + allowlist egress + metric chi phí | sinh thật trên t030 cho slot `bg-*` và `character-0N/art` |
| 3 | Editor UI (dialog, lưới, lịch sử) | người dùng thay ảnh nền một section không cần upload |
| 4 (sau simple) | Chỉnh sửa từ ảnh gốc (img2img/inpaint), sinh bản `--mb` từ bản `--pc`, tách nền | — |

## 10. Cần quyết định

1. **Provider đầu tiên.** Tiêu chí: hỗ trợ nền trong suốt, kích thước tuỳ ý hoặc gần với slot (nhiều slot có tỉ lệ 1920×978), điều khoản thương mại, giá mỗi ảnh, có thể dùng trong khu vực triển khai. Các lựa chọn để đánh giá: OpenAI Images, Google Imagen/Gemini, Stability, hoặc lớp trung gian (fal.ai, Replicate). Interface ở mục 4.3 không khoá vào lựa chọn nào.
2. Hạn mức mặc định theo người dùng và theo project, và ai được nâng hạn mức.
3. Thời gian giữ ảnh ứng viên không được chọn (đề xuất 7 ngày).
4. Phong cách chung theo template: khai báo tay trong capabilities, hay để detector gợi ý rồi người duyệt sửa.

## 11. Hiện trạng code

Cập nhật 2026-12-03. Lệch so với đề xuất ở trên được ghi rõ ở đây; code là nguồn đúng.

| Phần | Vị trí | Ghi chú |
|---|---|---|
| Contracts | `packages/contracts/src/generations.ts` (+ `enums.ts` job `generate`, `queue.ts` `generateJobPayloadSchema`, `events.ts`, `permissions.ts`, `common.ts`) | `createGenerationRequestSchema`, `generationSchema`, `generationParamsSchema`, `aiGenerationBlockReason`, `presetForSlot`, `aiOutputMimeFor`, `aiNeedsTransparency` |
| Migration | `packages/db/prisma/migrations/20261203100000_ai_generations` | bảng `ai_generations` (thêm cột `count`, `error_message`, `warnings`), `assets.source` + `generation_id`, CHECK `status`/`count`/`source`, CHECK `jobs.job_type` có `generate` |
| API | `apps/api/src/modules/assets/generations.{controller,service}.ts` | 3 endpoint ở [docs/api](../api/README.md#sinh-ảnh-ai); khoá dòng project + advisory lock theo người dùng khi kiểm hạn mức |
| Worker | `apps/worker/src/processors/generate.processor.ts`, `apps/worker/src/infrastructure/imagegen/` (`provider.ts`, `noop-provider.ts`, `gemini-provider.ts`, `pipeline.ts`, `prompt.ts`) | bản thô lưu `ai-tmp/{generationId}/` trước khi xử lý (retry không gọi provider lần nữa); quét xoá ứng viên quá hạn mỗi giờ |
| Kiểm file signature | `packages/storage/src/file-signature.ts` | dùng chung API (upload) và worker (ảnh AI); `apps/api/.../file-signature.ts` chỉ re-export |
| Web | `apps/web/src/features/generations/hooks.ts`, `apps/web/src/components/editor/ai-generate-dialog.tsx`; nút gắn vào `SlotCard` | dialog: ảnh hiện tại, prompt (gợi ý theo preset), kiểu ảnh, số biến thể 1–4, tiến độ, lưới ứng viên, tab Lịch sử, số ảnh còn lại hôm nay |

**Quyết định / lệch so với đề xuất**

- **Quyền là `project:generate`**, không phải `asset:generate`: catalog IAM chỉ có resource type `project`/`repository` và FE dựng quyền trang theo code `project` (`usePagePermission().generate`). Gán cho `editor` và `admin`. Cần đồng bộ catalog lên VLIVE IAM (`pnpm iam:sync`).
- **Provider: Google Gemini** qua REST (`fetch`, không SDK), host duy nhất `generativelanguage.googleapis.com`, key ở header `x-goog-api-key` (không nằm trong URL/log/DB/payload). Model mặc định `gemini-2.5-flash-image` (`:generateContent`, `responseModalities: ["IMAGE"]`, `imageConfig.aspectRatio` = tỉ lệ hỗ trợ gần nhất với slot, mỗi lần một ảnh nên gọi `count` lần); đặt `AI_IMAGE_MODEL=imagen-*` thì dùng `:predict` với `sampleCount`. Pipeline luôn cắt lại đúng `width × height` của slot.
- Lỗi provider: 429 → retry (backoff của JobRunner, `max_attempts` 3); 5xx/408/timeout/mạng → retry; 4xx khác → `PROVIDER_REJECTED` không retry; bị chặn nội dung → `CONTENT_REJECTED`; không có ảnh → `PROVIDER_NO_IMAGE`; ảnh hỏng/SVG/quá lớn → `INVALID_IMAGE`.
- Env (tên khác đề xuất `IMAGEGEN_*`): worker `AI_IMAGE_KEY` (secret), `AI_IMAGE_PROVIDER` (`gemini`|`noop`; bỏ trống: có key thì `gemini`, không thì `noop`; `gemini` thiếu key hoặc production dùng `noop` thì worker không khởi động), `AI_IMAGE_MODEL`, `AI_IMAGE_API_URL`, `AI_IMAGE_TIMEOUT_MS` (120 000), `AI_IMAGE_RETENTION_DAYS` (7), `ASSET_MAX_BYTES`; API `AI_IMAGE_QUOTA_USER_PER_DAY` (50), `AI_IMAGE_QUOTA_PROJECT_PER_DAY` (200).
- **Mặc định tạm, chờ người dùng duyệt** (mục 10 câu 2–3): hạn mức 50 ảnh/người/ngày và 200 ảnh/project/ngày (ngày UTC, đếm `count` của generation chưa FAILED); giữ ảnh ứng viên không được chọn 7 ngày (ảnh còn được bất kỳ version manifest nào của project tham chiếu thì giữ).
- Slot sinh được: `aiGeneratable` của detector **và** không phải slot chữ (role hoặc tên file `title-`/`text-`/`btn-`), không phải video, có kích thước. Slot adapter khai báo tay (không có trong `analysis.assetMap`) chưa hỗ trợ vì thiếu kích thước.
- Định dạng ra: WebP nếu slot (hoặc giao MIME của nhóm đã gộp) nhận; không thì PNG khi cần trong suốt, JPEG/PNG còn lại. Cần trong suốt = preset `character`/`icon` và ảnh gốc PNG/WebP; ảnh không có alpha chỉ cảnh báo (`warnings`), không tự tách nền.
- Concurrency: dùng `WORKER_CONCURRENCY` chung, chưa có giới hạn riêng `IMAGEGEN_CONCURRENCY`. Chưa có metric chi phí riêng: `ai_generations.usage_units` + log `provider`/`model`/`ms` (không mang prompt).
- Chọn ảnh dùng luồng manifest hiện có của editor (`useSlotActions().assign`): gặp 409 version thì tự lấy bản mới nhất và áp lại đúng các khoá slot đó (không hỏi lại người dùng), giống thay ảnh bằng upload.
- Phong cách chung theo template (mục 10 câu 4) chưa có nguồn khai báo: prompt chỉ gồm prompt người dùng + hậu tố theo preset + tỉ lệ khung + màu chủ đạo của section.
