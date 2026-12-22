const FALLBACK_SITE_URL = 'https://openframe.net';

function normalizeSiteUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    return FALLBACK_SITE_URL;
  }

  const trimmed = rawUrl.trim();

  if (!trimmed) {
    return FALLBACK_SITE_URL;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export function getSiteUrl(): string {
  return normalizeSiteUrl(process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXTAUTH_URL);
}

export const seoConfig = {
  name: '冒牌生審片工具',
  title: '共同審片與影片回饋平台',
  description:
    '冒牌生審片工具是影片協作與審片平台，讓團隊在影片時間點留下文字、語音與畫面回饋。',
  keywords: [
    '共同審片平台',
    '影片審片工具',
    '影片時間碼回饋',
    '影片協作',
    '影片畫面註記',
    '創作審片流程',
  ],
  url: getSiteUrl(),
  ogImage: '/meta.webp',
  logoPath: '/icon.svg',
  logo: '/icon.svg?v=2',
  githubUrl: 'https://github.com/yusufipk/OpenFrame',
} as const;
