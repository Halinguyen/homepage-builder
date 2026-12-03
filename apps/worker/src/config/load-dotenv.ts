import { loadRootDotenv } from './env-file.js';

// Side effect: nạp .env gốc. Import đầu tiên trong main.ts (trước module đọc process.env).
// File này nằm ở apps/worker/{src,dist}/config nên .env cách 4 cấp (mặc định của loadRootDotenv).
loadRootDotenv();
