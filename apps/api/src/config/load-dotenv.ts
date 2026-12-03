import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

// Nạp .env ở thư mục gốc monorepo (biến đã có trong môi trường được ưu tiên, không bị ghi đè).
// File này nằm ở apps/api/{src,dist}/config nên .env cách 4 cấp.
config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)), quiet: true });
