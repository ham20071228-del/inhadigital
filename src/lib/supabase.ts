import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://pqdoewnnsuginlurbeau.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_7R9VrmK6exObBTqBHd_hTw_qwGZcw35';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Exact schema of public.listings:
 * - id (uuid)
 * - title (text)
 * - price_krw (integer)
 * - category (text)
 * - seller_name (text)
 * - campus_zone (text)
 * - urgency_badge (text | null)
 * - image_url (text | null)
 * - created_at (timestamptz)
 */
export interface ListingRecord {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export type NewListingInput = {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
};

export const LISTING_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at';

export async function fetchListings(): Promise<{
  data: ListingRecord[];
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(LISTING_COLUMNS)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }
    return { data: (data as ListingRecord[]) ?? [], error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function createListing(
  input: NewListingInput
): Promise<{ data: ListingRecord | null; error: string | null }> {
  try {
    const payload: NewListingInput = {
      title: input.title,
      price_krw: Math.max(0, Math.round(input.price_krw)),
      category: input.category,
      seller_name: input.seller_name,
      campus_zone: input.campus_zone,
      urgency_badge: input.urgency_badge || null,
      image_url: input.image_url || null,
    };

    const { data, error } = await supabase
      .from('listings')
      .insert([payload])
      .select(LISTING_COLUMNS)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as ListingRecord, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Insert error',
    };
  }
}

/**
 * Compress image File/Blob to lightweight JPEG Data URL for reliable fallback
 * when Supabase Storage bucket `listing-images` is unavailable or offline.
 */
export async function fileToCompressedDataUrl(
  file: Blob,
  maxWidth = 960,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (e) {
        URL.revokeObjectURL(objectUrl);
        reject(e);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Attempts upload to Supabase Storage bucket `listing-images`.
 * Falls back cleanly to a compressed Base64 Data URL (or ObjectURL) so
 * image_url is always saved and rendered without blocking on bucket setup.
 */
export async function uploadListingImage(file: File | Blob): Promise<{
  url: string;
  storageUploaded: boolean;
}> {
  const ext = file instanceof File && file.name.includes('.')
    ? file.name.split('.').pop()?.toLowerCase() || 'jpg'
    : 'jpg';
  const fileName = `listing_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const { data, error } = await supabase.storage
      .from('listing-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      });

    if (!error && data?.path) {
      const { data: publicData } = supabase.storage
        .from('listing-images')
        .getPublicUrl(data.path);

      if (publicData?.publicUrl) {
        return { url: publicData.publicUrl, storageUploaded: true };
      }
    }
  } catch {
    // Silent fallback to data URL below
  }

  try {
    const dataUrl = await fileToCompressedDataUrl(file);
    return { url: dataUrl, storageUploaded: false };
  } catch {
    const fallbackUrl = URL.createObjectURL(file);
    return { url: fallbackUrl, storageUploaded: false };
  }
}
