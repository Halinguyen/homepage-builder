import { SLOT_NAME_ASSET_MAX_CHARS, slotNameLength } from '@wp/contracts';
import { describe, expect, it } from 'vitest';
import { assetPartOf, assetShortName, assignSlotNames, fitUnits, slotDisplayName, type SlotNameSource } from './slot-name.js';

const slot = (key: string, file: string, extra: Partial<SlotNameSource> = {}): SlotNameSource => {
  const parts = key.split('.');
  const variant = key.endsWith('.mb') ? 'mb' : key.endsWith('.pc') ? 'pc' : 'all';
  const bucket = parts[0] === 'layout' ? 'layout' : parts[0] === 'shared' ? 'shared' : parts[0] === 'effects' ? 'effect' : 'section';
  return {
    key,
    file,
    kind: 'image',
    variant,
    bucket,
    section: bucket === 'section' ? parts[1]! : null,
    block: bucket === 'layout' ? parts[1]! : null,
    group: null,
    ...extra,
  };
};

const DISPLAY = /^[a-z][a-z0-9-]* \d{2,} - .+$/;

describe('tên hiển thị của slot', () => {
  it('định dạng `{section} {2 chữ số} - {tên}`', () => {
    expect(slotDisplayName('announcement', 3, 'Nút Android')).toBe('announcement 03 - Nút Android');
    expect(slotDisplayName('ranking', 12, 'Hạng 1')).toBe('ranking 12 - Hạng 1');
  });

  it('dịch tên file theo từ điển', () => {
    const n = (file: string, sectionLabel: string, kind: SlotNameSource['kind'] = 'image') => assetShortName({ file, kind, sectionLabel });
    expect(n('assets/images/home/announcement/btn-android.png', 'announcement')).toBe('Nút Android');
    expect(n('assets/images/home/hero/bg-hero--pc.jpg', 'hero')).toBe('Nền hero');
    expect(n('assets/images/layout/side-menu/btn-fanpage.png', 'side-menu')).toBe('Nút Fanpage');
    expect(n('assets/images/ranking/icon-rank-1.png', 'ranking')).toBe('Hạng 1');
    expect(n('assets/images/home/ranking/icon-top-3.png', 'ranking')).toBe('Hạng 3');
    expect(n('assets/images/layout/side-menu/img-qrcode.png', 'side-menu')).toBe('Ảnh mã QR');
    expect(n('assets/images/home/hero/btn-googleplay.png', 'hero')).toBe('Nút Google Play');
    expect(n('assets/images/home/announcement/btn-slider-prev.png', 'announcement')).toBe('Nút slide trái');
    expect(n('assets/images/common/badge-age-18.png', 'shared')).toBe('Nhãn độ tuổi 18');
    expect(n('assets/videos/hero-intro--pc.mp4', 'hero', 'video')).toBe('Video mở đầu');
    // Danh từ ghép đảo thứ tự theo tiếng Việt
    expect(n('assets/images/home/announcement/bg-download-bar.png', 'announcement')).toBe('Nền thanh tải game');
    // Từ chưa có trong từ điển giữ nguyên, bỏ gạch nối
    expect(n('assets/images/home/hero/img-xyz-abc.png', 'hero')).toBe('Ảnh abc xyz');
  });

  it('không lặp tên section khi còn từ khác; chỉ còn tiền tố thì giữ để dễ hiểu', () => {
    const n = (file: string, sectionLabel: string) => assetShortName({ file, kind: 'image', sectionLabel });
    expect(n('assets/images/home/announcement/bg-announcement.png', 'announcement')).toBe('Nền thông báo');
    expect(n('assets/images/home/announcement/frame-announcement-tabs.png', 'announcement')).toBe('Khung tab');
    expect(n('assets/images/layout/side-menu/bg-side-menu.png', 'side-menu')).toBe('Nền menu bên');
  });

  it('nhóm nhân vật', () => {
    expect(assetShortName({ file: 'assets/images/home/characters/character-01/thumb-active.png', kind: 'image', group: 'character-01', sectionLabel: 'characters' })).toBe('NV1 Ảnh nhỏ chọn');
    expect(assetShortName({ file: 'assets/images/home/characters/character-02/skill-3.png', kind: 'image', group: 'character-02', sectionLabel: 'characters' })).toBe('NV2 Kỹ năng 3');
    expect(assetShortName({ file: 'assets/images/home/characters/ma/faction.png', kind: 'image', group: 'ma', sectionLabel: 'characters' })).toBe('Phe Ma');
  });

  it('tối đa 20 ký tự kể cả chữ có dấu; (MB) tính vào giới hạn; cắt theo ranh giới từ', () => {
    // NFD (dấu tách rời) vẫn đếm như NFC
    expect(slotNameLength('Nền thông báo'.normalize('NFD'))).toBe(13);
    const long = assetShortName({ file: 'assets/images/common/img-post-default.png', kind: 'image', sectionLabel: 'shared' });
    expect(long).toBe('Ảnh bài viết');
    const mb = assetShortName({ file: 'assets/images/common/bg-news-content--mb.png', kind: 'image', variant: 'mb', sectionLabel: 'shared' });
    expect(mb).toBe('Nền nội dung (MB)');
    expect(slotNameLength(mb)).toBeLessThanOrEqual(SLOT_NAME_ASSET_MAX_CHARS);
    // Một từ duy nhất quá dài thì mới cắt giữa từ
    expect(fitUnits(['Nềnnnnnnnnnnnnnnnnnnnnnnn'], 20)).toHaveLength(20);
    expect(fitUnits(['Trang trí', 'tiêu đề', 'mặc định'], 20)).toBe('Trang trí tiêu đề');
    for (const file of ['bg-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.png', 'btn-đường-kẻ-phân-cách-tiêu-đề-thông-báo--mb.png', 'decor-pagination-right.png']) {
      for (const variant of ['all', 'mb'] as const) {
        const s = assetShortName({ file: `assets/images/home/x/${file}`, kind: 'image', variant, sectionLabel: 'x' });
        expect(slotNameLength(s)).toBeLessThanOrEqual(SLOT_NAME_ASSET_MAX_CHARS);
        if (variant === 'mb') expect(s.endsWith(' (MB)')).toBe(true);
      }
    }
  });

  it('cặp PC/MB chung số, đánh số riêng từng section, tên không trùng trong section', () => {
    const slots = [
      slot('home.announcement.btn-support.mb', 'assets/images/home/announcement/btn-support--mb.png'),
      slot('home.announcement.btn-android', 'assets/images/home/announcement/btn-android.png'),
      slot('home.announcement.btn-support', 'assets/images/home/announcement/btn-support.png'),
      slot('home.announcement.bg-announcement.mb', 'assets/images/home/announcement/bg-announcement--mb.png'),
      slot('home.hero.bg-hero.pc', 'assets/images/home/hero/bg-hero--pc.jpg'),
      slot('home.hero.bg-hero.mb', 'assets/images/home/hero/bg-hero--mb.jpg'),
      slot('layout.side-menu.btn-fanpage', 'assets/images/layout/side-menu/btn-fanpage.png'),
      slot('shared.logo-game', 'assets/images/common/logo-game.png'),
      slot('home.features.decor-title-left', 'assets/images/home/features/decor-title-left.png'),
      slot('home.features.decor-title-right', 'assets/images/home/features/decor-title-right.png'),
    ];
    const names = assignSlotNames(slots);
    expect(Object.fromEntries(names)).toEqual({
      'home.announcement.bg-announcement.mb': 'announcement 01 - Nền thông báo (MB)',
      'home.announcement.btn-android': 'announcement 02 - Nút Android',
      'home.announcement.btn-support': 'announcement 03 - Nút hỗ trợ',
      'home.announcement.btn-support.mb': 'announcement 03 - Nút hỗ trợ (MB)',
      'home.hero.bg-hero.pc': 'hero 01 - Nền hero',
      'home.hero.bg-hero.mb': 'hero 01 - Nền hero (MB)',
      'layout.side-menu.btn-fanpage': 'side-menu 01 - Nút Fanpage',
      'shared.logo-game': 'shared 01 - Logo game',
      // "Hoa văn" đủ ngắn để giữ trái/phải trong 20 ký tự
      'home.features.decor-title-left': 'features 01 - Hoa văn tiêu đề trái',
      'home.features.decor-title-right': 'features 02 - Hoa văn tiêu đề phải',
    });
    for (const n of names.values()) {
      expect(n).toMatch(DISPLAY);
      expect(slotNameLength(assetPartOf(n))).toBeLessThanOrEqual(SLOT_NAME_ASSET_MAX_CHARS);
    }
    expect(new Set(names.values()).size).toBe(slots.length);
  });

  it('ổn định: không phụ thuộc thứ tự đầu vào; có vị trí trên trang thì đánh số theo vị trí', () => {
    const slots = [
      slot('home.announcement.btn-pc', 'assets/images/home/announcement/btn-pc.png'),
      slot('home.announcement.btn-apk', 'assets/images/home/announcement/btn-apk.png'),
      slot('home.announcement.btn-ios', 'assets/images/home/announcement/btn-ios.png'),
      slot('home.announcement.btn-ios.mb', 'assets/images/home/announcement/btn-ios--mb.png'),
    ];
    const a = assignSlotNames(slots);
    const b = assignSlotNames([...slots].reverse());
    expect(Object.fromEntries(a)).toEqual(Object.fromEntries(b));
    expect(a.get('home.announcement.btn-apk')).toBe('announcement 01 - Nút APK');

    const top: Record<string, number> = { 'home.announcement.btn-pc': 10, 'home.announcement.btn-ios.mb': 50, 'home.announcement.btn-ios': 400 };
    const byPos = assignSlotNames(slots, (s) => (top[s.key] === undefined ? null : { top: top[s.key]!, left: 0 }));
    expect(byPos.get('home.announcement.btn-pc')).toBe('announcement 01 - Nút PC');
    // Cặp lấy vị trí sớm nhất của hai bản
    expect(byPos.get('home.announcement.btn-ios')).toBe('announcement 02 - Nút iOS');
    expect(byPos.get('home.announcement.btn-ios.mb')).toBe('announcement 02 - Nút iOS (MB)');
    // Không có vị trí thì xếp sau, theo key
    expect(byPos.get('home.announcement.btn-apk')).toBe('announcement 03 - Nút APK');
  });

  it('cặp PC/MB dùng chung phần tên gốc ≤ 15 ký tự; slot không có cặp dùng đủ 20', () => {
    const names = assignSlotNames([
      { ...slot('news.news-list.frame-news-list', 'assets/images/news-list/news-list/frame-news-list.png'), section: 'news-list' },
      { ...slot('news.news-list.frame-news-list.mb', 'assets/images/news-list/news-list/frame-news-list--mb.png'), section: 'news-list' },
      { ...slot('news.news-list.bg-news-list-title', 'assets/images/news-list/news-list/bg-news-list-title.png'), section: 'news-list' },
      slot('home.characters.nguy.character-01.art', 'assets/images/home/characters/nguy/character-01/art.png', { group: 'nguy/character-01' }),
      slot('home.characters.nguy.character-01.art.mb', 'assets/images/home/characters/nguy/character-01/art--mb.png', { group: 'nguy/character-01' }),
      slot('home.hero.bg-hero.pc', 'assets/images/home/hero/bg-hero--pc.jpg'),
      slot('home.hero.bg-hero', 'assets/images/home/hero/bg-hero.jpg'),
    ]);
    // Không còn "Khung (MB)" trong khi bản PC là "Khung danh sách tin"
    expect(names.get('news.news-list.frame-news-list')).toBe('news-list 02 - Khung danh sách');
    expect(names.get('news.news-list.frame-news-list.mb')).toBe('news-list 02 - Khung danh sách (MB)');
    expect(names.get('news.news-list.bg-news-list-title')).toBe('news-list 01 - Nền tiêu đề');
    expect(names.get('home.characters.nguy.character-01.art')).toBe('characters 01 - Ngụy NV1');
    expect(names.get('home.characters.nguy.character-01.art.mb')).toBe('characters 01 - Ngụy NV1 (MB)');
    // pc + all: bản pc thêm (PC), bản all dùng cùng phần tên gốc
    expect(names.get('home.hero.bg-hero')).toBe('hero 01 - Nền hero');
    expect(names.get('home.hero.bg-hero.pc')).toBe('hero 01 - Nền hero (PC)');
    for (const n of names.values()) expect(slotNameLength(assetPartOf(n))).toBeLessThanOrEqual(SLOT_NAME_ASSET_MAX_CHARS);
  });

  it('tên phe t023 viết đúng tiếng Việt', () => {
    const phe = (g: string) => assetShortName({ file: `assets/images/home/characters/${g}/faction.png`, kind: 'image', group: g, sectionLabel: 'characters' });
    expect(['ma', 'ngo', 'nguy', 'than', 'thuc'].map(phe)).toEqual(['Phe Ma', 'Phe Ngô', 'Phe Ngụy', 'Phe Thần', 'Phe Thục']);
    expect(assetShortName({ file: 'assets/images/home/characters/thuc/character-02/art.png', kind: 'image', group: 'thuc/character-02', sectionLabel: 'characters' })).toBe('Thục NV2 Ảnh lớn');
  });

  it('decor (t025): hoa văn tiêu đề trái/phải và phân trang trái/phải không trùng phần tên', () => {
    const files = ['decor-pagination-left', 'decor-pagination-right', 'decor-title-left', 'decor-title-right', 'decor-arrow'];
    const names = assignSlotNames(files.map((f) => slot(`home.features.${f}`, `assets/images/home/features/${f}.png`)));
    const parts = files.map((f) => assetPartOf(names.get(`home.features.${f}`)!));
    expect(parts).toEqual(['Hoa văn trái', 'Hoa văn phải', 'Hoa văn tiêu đề trái', 'Hoa văn tiêu đề phải', 'Hoa văn mũi tên']);
  });

  it('section trùng tên ở hai trang dùng chung dãy số (tên không trùng)', () => {
    const names = assignSlotNames([
      slot('home.ranking.bg-ranking', 'assets/images/home/ranking/bg-ranking.png'),
      { ...slot('ranking.ranking.bg-ranking', 'assets/images/ranking/bg-ranking.png'), section: 'ranking' },
    ]);
    expect(new Set(names.values()).size).toBe(2);
  });
});
