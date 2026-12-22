/* =========================================
   PRECISION - Data validation
========================================= */

export function validateRequired(value) {
    return value !== null &&
           value !== undefined &&
           String(value).trim() !== "";
}

export function validateNumber(value) {
    return value !== "" &&
           value !== null &&
           Number.isFinite(Number(value));
}

export function validateRange(value, min, max) {
    const number = Number(value);

    return Number.isFinite(number) &&
           number >= min &&
           number <= max;
}

export function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}