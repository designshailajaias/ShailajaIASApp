import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import AdmZip from 'adm-zip';
import { uploadToS3 } from './s3.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_STUDY_MEDIA_DIR = path.resolve(__dirname, '../../uploads/study-media');

const MIME_BY_EXT: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
};

function getMimeType(fileName: string): string {
    const ext = path.extname(fileName).toLowerCase();
    return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function sanitizeFileName(name: string): string {
    return (name || 'asset.png').replace(/[^a-zA-Z0-9._-]+/g, '_');
}

function isS3Configured(): boolean {
    return Boolean(
        process.env.AWS_BUCKET_NAME &&
        process.env.AWS_ACCESS_KEY_ID &&
        process.env.AWS_SECRET_ACCESS_KEY
    );
}

export async function storeStudyMediaBuffer(
    buffer: Buffer,
    mediaId: string,
    fileName: string
): Promise<{ storedUrl: string; storedKey: string }> {
    const cleanName = sanitizeFileName(fileName || `${mediaId}.png`);
    const key = `study-media/${mediaId}-${cleanName}`;

    if (isS3Configured()) {
        const res = await uploadToS3(buffer, key, getMimeType(cleanName));
        return { storedUrl: res.url, storedKey: res.key };
    }

    fs.mkdirSync(LOCAL_STUDY_MEDIA_DIR, { recursive: true });
    const localFile = `${mediaId}-${cleanName}`;
    fs.writeFileSync(path.join(LOCAL_STUDY_MEDIA_DIR, localFile), buffer);
    return {
        storedUrl: `/uploads/study-media/${localFile}`,
        storedKey: key,
    };
}

export function extractZipMediaMap(zipBuffer: Buffer): Map<string, { buffer: Buffer; fileName: string }> {
    const zip = new AdmZip(zipBuffer);
    const map = new Map<string, { buffer: Buffer; fileName: string }>();
    for (const entry of zip.getEntries()) {
        if (entry.isDirectory) continue;
        const base = path.basename(entry.entryName);
        if (!base || base.startsWith('._') || base === '.DS_Store') continue;
        const data = entry.getData();
        map.set(base.toLowerCase(), { buffer: data, fileName: base });
        const stem = path.parse(base).name.toLowerCase();
        if (!map.has(stem)) {
            map.set(stem, { buffer: data, fileName: base });
        }
    }
    return map;
}

function isValidDriveId(id?: string): boolean {
    if (!id) return false;
    const trimmed = id.trim();
    if (!trimmed || /^\(.*\)$/.test(trimmed) || /^\[.*\]$/.test(trimmed)) return false;
    return /^[a-zA-Z0-9_-]{12,}$/.test(trimmed);
}

export async function fetchFromGoogleDrive(driveFileId: string): Promise<Buffer | null> {
    if (!isValidDriveId(driveFileId)) return null;
    const id = driveFileId.trim();
    const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
    const url = apiKey
        ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&key=${encodeURIComponent(apiKey)}`
        : `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;

    try {
        const res = await fetch(url, { redirect: 'follow' });
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('text/html')) {
            // Google Drive virus-scan / auth interstitial page
            return null;
        }
        const arrayBuf = await res.arrayBuffer();
        return Buffer.from(arrayBuf);
    } catch {
        return null;
    }
}
