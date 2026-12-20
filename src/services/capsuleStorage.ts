import { File, Paths, UploadType } from 'expo-file-system';
import {
  isSupabaseConfigured,
  supabase,
  supabaseAnonKey,
  supabaseUrl,
} from './supabase';

const CAPSULES_BUCKET = 'capsules';

export interface UploadCapsuleMediaResult {
  ok: boolean;
  url: string;
  error?: string;
}

export function isRemoteMediaUrl(uri?: string | null): boolean {
  return Boolean(
    uri && (uri.startsWith('https://') || uri.startsWith('http://'))
  );
}

export function localFileExists(uri?: string | null): boolean {
  if (!uri || isRemoteMediaUrl(uri)) return false;
  try {
    const file = new File(uri);
    return file.exists && (typeof file.size !== 'number' || file.size > 0);
  } catch {
    return false;
  }
}

async function readUriAsBytes(localUri: string): Promise<Uint8Array> {
  try {
    const file = new File(localUri);
    const bytes = await file.bytes();
    if (bytes && bytes.byteLength > 0) {
      return bytes;
    }
  } catch {
    // Fallback to fetch(uri) for Android content:// or older URIs
  }
  const response = await fetch(localUri);
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

function resolveMediaMeta(localUri: string, kind: 'photo' | 'audio'): {
  ext: string;
  contentType: string;
} {
  if (kind === 'audio') {
    return { ext: 'm4a', contentType: 'audio/mp4' };
  }
  const clean = localUri.split('?')[0].toLowerCase();
  if (clean.endsWith('.png')) {
    return { ext: 'png', contentType: 'image/png' };
  }
  if (clean.endsWith('.webp')) {
    return { ext: 'webp', contentType: 'image/webp' };
  }
  return { ext: 'jpg', contentType: 'image/jpeg' };
}

function hashUriKey(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export async function persistRecordedAudioLocally(
  tempUri: string
): Promise<string> {
  if (!tempUri) return '';
  try {
    const srcFile = new File(tempUri);
    const destFile = new File(
      Paths.document,
      `ikimiz_voice_${Date.now()}.m4a`
    );
    await srcFile.copy(destFile);
    return destFile.uri;
  } catch {
    return tempUri;
  }
}

export function clearCachedAudioUri(audioUri?: string): void {
  if (!isRemoteMediaUrl(audioUri) || !audioUri) return;
  try {
    const target = new File(Paths.cache, `voice_${hashUriKey(audioUri)}.m4a`);
    if (target.exists) {
      target.delete();
    }
  } catch {
    // Ignore cache delete failures
  }
}

export async function resolvePlayableAudioUri(
  audioUri?: string
): Promise<string | null> {
  if (!audioUri) return null;

  if (isRemoteMediaUrl(audioUri)) {
    const target = new File(Paths.cache, `voice_${hashUriKey(audioUri)}.m4a`);
    try {
      if (target.exists) {
        if (target.size >= 512) {
          return target.uri;
        }
        try {
          target.delete();
        } catch {
          // Ignore stale corrupt cache cleanup
        }
      }
      const downloaded = await File.downloadFileAsync(audioUri, target, {
        idempotent: true,
      });
      if (downloaded.exists && downloaded.size >= 512) {
        return downloaded.uri;
      }
      try {
        if (downloaded.exists) downloaded.delete();
      } catch {
        // Ignore cleanup failure
      }
      return audioUri;
    } catch {
      return audioUri;
    }
  }

  try {
    const localFile = new File(audioUri);
    if (!localFile.exists) return null;
    if (typeof localFile.size === 'number' && localFile.size < 128) return null;
    return localFile.uri;
  } catch {
    return null;
  }
}

async function ensureStorageAuthToken(): Promise<string> {
  if (!supabase) return supabaseAnonKey;
  const sessionRes = await supabase.auth.getSession();
  if (sessionRes.data.session?.access_token) {
    return sessionRes.data.session.access_token;
  }
  const anonRes = await supabase.auth.signInAnonymously();
  return anonRes.data.session?.access_token ?? supabaseAnonKey;
}

export async function uploadCapsuleMedia(
  coupleId: string | null,
  localUri: string,
  kind: 'photo' | 'audio'
): Promise<UploadCapsuleMediaResult> {
  if (!localUri) {
    return { ok: false, url: '', error: 'empty_uri' };
  }
  if (isRemoteMediaUrl(localUri)) {
    return { ok: true, url: localUri };
  }
  if (!isSupabaseConfigured || !supabase || !coupleId) {
    return { ok: false, url: '', error: 'couple_not_ready' };
  }

  const { ext, contentType } = resolveMediaMeta(localUri, kind);
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const storagePath = `${coupleId}/${Date.now()}-${randomSuffix}.${ext}`;

  let accessToken = supabaseAnonKey;
  try {
    accessToken = await ensureStorageAuthToken();
  } catch {
    // Proceed with anon key fallback if auth lookup failed
  }

  // Path 1: Byte upload via Supabase Storage SDK
  try {
    const bytes = await readUriAsBytes(localUri);
    if (bytes.byteLength > 0) {
      const { error } = await supabase.storage
        .from(CAPSULES_BUCKET)
        .upload(storagePath, bytes, {
          contentType,
          upsert: true,
        });

      if (!error) {
        const { data } = supabase.storage
          .from(CAPSULES_BUCKET)
          .getPublicUrl(storagePath);
        if (isRemoteMediaUrl(data?.publicUrl)) {
          return { ok: true, url: data.publicUrl };
        }
      }
    }
  } catch {
    // Fall through to native expo-file-system binary upload
  }

  // Path 2: Native Expo FileSystem binary upload (more reliable for larger files / Android URIs)
  let tempCopy: File | null = null;
  try {
    let uploadFile = new File(localUri);
    if (!localUri.startsWith('file://')) {
      tempCopy = new File(
        Paths.cache,
        `upload_${Date.now()}_${randomSuffix}.${ext}`
      );
      await uploadFile.copy(tempCopy);
      uploadFile = tempCopy;
    }

    const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/${CAPSULES_BUCKET}/${storagePath}`;
    const res = await uploadFile.upload(endpoint, {
      httpMethod: 'POST',
      uploadType: UploadType.BINARY_CONTENT,
      mimeType: contentType,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        'x-upsert': 'true',
        'Content-Type': contentType,
      },
    });

    if (res.status >= 200 && res.status < 300) {
      const { data } = supabase.storage
        .from(CAPSULES_BUCKET)
        .getPublicUrl(storagePath);
      if (isRemoteMediaUrl(data?.publicUrl)) {
        return { ok: true, url: data.publicUrl };
      }
    }
    return {
      ok: false,
      url: '',
      error: `storage_http_${res.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      url: '',
      error: err instanceof Error ? err.message : 'upload_failed',
    };
  } finally {
    try {
      if (tempCopy?.exists) tempCopy.delete();
    } catch {
      // Ignore temp cleanup failures
    }
  }
}
