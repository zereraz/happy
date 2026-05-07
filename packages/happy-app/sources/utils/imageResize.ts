import type { ImageContent } from '@slopus/happy-wire';

const MAX_DIMENSION = 2000;
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

/** Web: resize via canvas, return base64 */
export async function resizeImageForUpload(file: File): Promise<ImageContent | null> {
    if (!SUPPORTED_MIME_TYPES.includes(file.type)) return null;

    const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = dataUrl;
    });

    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
    }

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    for (const quality of [0.85, 0.7, 0.55, 0.4]) {
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL(outputType, quality).split(',')[1];
        if ((base64.length * 3) / 4 <= MAX_FILE_SIZE) {
            return { type: 'image', mimeType: outputType, data: base64 };
        }
    }
    // Last resort: halve dimensions
    width = Math.round(width * 0.5);
    height = Math.round(height * 0.5);
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
    const base64 = canvas.toDataURL(outputType, 0.4).split(',')[1];
    return { type: 'image', mimeType: outputType, data: base64 };
}

/** Native: resize via expo-image-manipulator */
export async function resizeNativeImageForUpload(
    uri: string, originalWidth: number, originalHeight: number, mimeType: string,
): Promise<ImageContent | null> {
    const ImageManipulator = await import('expo-image-manipulator');

    let width = originalWidth, height = originalHeight;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
    }

    const format = mimeType === 'image/png' ? ImageManipulator.SaveFormat.PNG : ImageManipulator.SaveFormat.JPEG;

    for (const quality of [0.85, 0.7, 0.55, 0.4]) {
        const actions: ImageManipulator.Action[] = [];
        if (width !== originalWidth || height !== originalHeight) actions.push({ resize: { width, height } });
        const result = await ImageManipulator.manipulateAsync(uri, actions, { compress: quality, format, base64: true });
        if (result.base64 && (result.base64.length * 3) / 4 <= MAX_FILE_SIZE) {
            return { type: 'image', mimeType: mimeType === 'image/png' ? 'image/png' : 'image/jpeg', data: result.base64 };
        }
    }
    return null;
}
