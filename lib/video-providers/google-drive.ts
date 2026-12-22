import type { VideoMetadata, VideoProvider } from './types';

const DRIVE_HOSTS = new Set(['drive.google.com', 'drive.usercontent.google.com']);
const DRIVE_FILE_ID = /^[a-zA-Z0-9_-]{10,}$/;

function getDriveFileId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || !DRIVE_HOSTS.has(url.hostname.toLowerCase())) return null;

    const pathMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const fileId = pathMatch?.[1] || url.searchParams.get('id');
    return fileId && DRIVE_FILE_ID.test(fileId) ? fileId : null;
  } catch {
    return null;
  }
}

export function getGoogleDriveMediaUrl(fileId: string, originalUrl?: string): string {
  const params = new URLSearchParams({ export: 'download', id: fileId });
  if (originalUrl) {
    try {
      const resourceKey = new URL(originalUrl).searchParams.get('resourcekey');
      if (resourceKey) params.set('resourcekey', resourceKey);
    } catch {
      // A malformed original URL is ignored; fileId is validated by the provider.
    }
  }
  return `https://drive.google.com/uc?${params.toString()}`;
}

export function getGoogleDrivePreviewUrl(fileId: string, originalUrl?: string): string {
  const params = new URLSearchParams();
  if (originalUrl) {
    try {
      const resourceKey = new URL(originalUrl).searchParams.get('resourcekey');
      if (resourceKey) params.set('resourcekey', resourceKey);
    } catch {
      // A malformed original URL is ignored; fileId is validated by the provider.
    }
  }
  const query = params.size ? `?${params.toString()}` : '';
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview${query}`;
}

export const googleDriveProvider: VideoProvider = {
  id: 'google-drive',
  name: 'Google Drive',
  icon: 'HardDrive',

  canHandle(url: string): boolean {
    return getDriveFileId(url) !== null;
  },

  extractVideoId(url: string): string | null {
    return getDriveFileId(url);
  },

  getEmbedUrl(videoId: string): string {
    return getGoogleDriveMediaUrl(videoId);
  },

  getThumbnailUrl(videoId: string): string {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(videoId)}&sz=w1000`;
  },

  async getMetadata(videoId: string): Promise<VideoMetadata> {
    return {
      title: 'Google Drive 影片',
      thumbnailUrl: this.getThumbnailUrl(videoId),
    };
  },
};
