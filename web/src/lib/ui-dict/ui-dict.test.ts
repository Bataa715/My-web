import { describe, expect, it } from 'vitest';
import { translateUi } from './index';

describe('UI dictionary', () => {
  it('translates the newer pages', () => {
    expect(translateUi('Засварын түүх', 'en')).toBe('Version history');
    expect(translateUi('Хянах самбар', 'ja')).toBe('ダッシュボード');
    expect(translateUi(' Офлайн ', 'en')).toBe(' Offline ');
  });

  it('fills placeholders', () => {
    expect(translateUi('3 үйл явдал нэмэгдлээ', 'en')).toBe('3 events added');
    expect(translateUi('Зорилго биелсэн: JLPT N5', 'ja')).toBe('目標達成：JLPT N5');
  });

  it('leaves unknown text and Mongolian alone', () => {
    expect(translateUi('Зорилго: тест', 'mn')).toBeNull();
    expect(translateUi('огт байхгүй мөр', 'en')).toBeNull();
  });
});

describe('UI dictionary — exams and writing', () => {
  it('translates the new learning pages', () => {
    expect(translateUi('Жишиг шалгалт', 'en')).toBeTruthy();
    expect(translateUi('AI-гүй шалгах', 'ja')).toBe('AIなしでチェック');
    expect(translateUi('Зурлагын дараалал', 'ja')).toBe('書き順');
    expect(translateUi('Бичих дасгал: Remote work', 'en')).toBe('Writing practice: Remote work');
  });
});
