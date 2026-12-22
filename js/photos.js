/* =========================================
   PRECISION - Photo management
========================================= */

export function validatePhoto(file) {
    if (!(file instanceof File)) {
        return false;
    }

    return file.type.startsWith("image/");
}

export function createPhotoPreview(file) {
    if (!validatePhoto(file)) {
        return null;
    }

    return URL.createObjectURL(file);
}

export function revokePhotoPreview(url) {
    if (url) {
        URL.revokeObjectURL(url);
    }
}