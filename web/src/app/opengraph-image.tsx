import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/lib/brand';

/** Link preview (Facebook, Messenger, Twitter …). Latin text only: the built-in font has no CJK glyphs. */
export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f3f1ee',
          color: '#111111',
          border: '16px solid #111111',
        }}
      >
        <div style={{ display: 'flex', fontSize: 168, letterSpacing: 4 }}>{SITE_NAME}</div>
        <div style={{ display: 'flex', width: 220, height: 8, background: '#c41212', margin: '12px 0 36px' }} />
        <div style={{ display: 'flex', fontSize: 40, letterSpacing: 8 }}>ENGLISH · JAPANESE · CODE</div>
      </div>
    ),
    size
  );
}
