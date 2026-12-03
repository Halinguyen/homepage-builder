/** Tách `adapterKey` dạng `t030-giang-ho-ky-ngo` thành mã (`t030`) và phần tên; key lạ thì không có mã. */
export function templateCode(adapterKey: string): string | null {
  return /^[a-z]\d{3}(?=-|$)/.exec(adapterKey)?.[0] ?? null;
}

/** Chữ cái đầu để làm avatar khi template chưa có icon (bỏ ký tự không phải chữ/số). */
export function templateInitial(name: string): string {
  const ch = Array.from(name.normalize("NFC")).find((c) => /[\p{L}\p{N}]/u.test(c));
  return (ch ?? "?").toLocaleUpperCase("vi-VN");
}
