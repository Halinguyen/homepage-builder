/** Phiên của BE (BFF). Token của IAM không bao giờ gửi xuống trình duyệt. */
export interface Session {
  /** `sub` của IAM (uuid người dùng). */
  sub: string;
  email: string;
  name: string;
  /** `sid` của phiên SSO ở IAM: dùng kiểm tra còn sống và back-channel logout. */
  sid: string;
  /** Dùng làm `id_token_hint` khi đăng xuất khỏi IAM. */
  idToken: string;
  expiresAt: number;
}

