/* =========================================
   PRECISION - Local storage
========================================= */

const STORAGE_KEYS = {
    technician: "precision_technician"
};

export function initializeStorage() {
    console.log("PRECISION: Storage initialized.");
}

export function saveTechnician(name) {
    localStorage.setItem(
        STORAGE_KEYS.technician,
        name.trim()
    );
}

export function getTechnician() {
    return localStorage.getItem(
        STORAGE_KEYS.technician
    ) || "";
}