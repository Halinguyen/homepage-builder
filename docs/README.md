# Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [PROGRESS.md](PROGRESS.md) | **Đọc đầu tiên.** Trạng thái theo phase, việc tiếp theo, nhật ký các phiên |
| [architecture/overview.md](architecture/overview.md) | Thành phần, ranh giới module, dữ liệu, job (hàng đợi trên Postgres), vòng đời |
| [architecture/auth.md](architecture/auth.md) | Đăng nhập BFF với VLIVE IAM, catalog quyền, cách cài đặt |
| [architecture/asset-detection.md](architecture/asset-detection.md) | Nhận diện asset/màu/icon, gom theo section, vùng dữ liệu API và ảnh dự phòng, tên hiển thị slot, gom/gộp asset giống nhau |
| [architecture/live-edit.md](architecture/live-edit.md) | Sửa trực tiếp trên trang template thật: script cầu nối, dev proxy, giao thức postMessage, bảo mật, giới hạn |
| [architecture/ai-image-generation.md](architecture/ai-image-generation.md) | Đề xuất kiến trúc sinh ảnh bằng AI (provider ngoài) cho từng slot |
| [architecture/hub-integration.md](architecture/hub-integration.md) | Bước 2 luồng clone: chọn game từ danh sách VPlay Hub cho phép, kiểm game qua Hub CMS, env build theo game, câu hỏi cần Hub trả lời |
| [architecture/k8s-preview-deploy.md](architecture/k8s-preview-deploy.md) | Đề xuất preview hai tầng (overlay + base image) và deploy trên Kubernetes: Re-preview nhanh, build BuildKit, namespace/RBAC/NetworkPolicy, release, rollback, lộ trình |
| [api/README.md](api/README.md) | Endpoint, quyền, mã lỗi, phân trang, async job, SSE |
| [decisions/](decisions/README.md) | ADR: phiên bản runtime/framework, auth BFF, lựa chọn thư viện, adapter `t0xx`, chỉ dùng PostgreSQL (bỏ Redis), preview/deploy trên Kubernetes (đề xuất) |

Nguồn thiết kế gốc: `../../docs/KIEN_TRUC.md`. Khi code và tài liệu lệch nhau, sửa tài liệu này theo code hoặc ghi ADR; các điểm lệch đã biết nằm ở cuối `decisions/README.md`.
