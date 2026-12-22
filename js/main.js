

/* =========================================
   PRECISION - Aplicación principal
========================================= */

import {
    initializeStorage,
    getTechnician,
    saveTechnician
} from "./storage.js";

import { initializeNavigation } from "./navigation.js";
import { reporte } from "./data.js";
// Crear campo de texto, fecha o número
function crearCampo(id, etiqueta, tipo = "text", valor = "") {
    const grupo = document.createElement("div");
    grupo.className = "form-group";

    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = etiqueta;

    const input = document.createElement("input");
    input.id = id;
    input.name = id;
    input.type = tipo;
    input.className = "form-control";
    input.value = valor;

    grupo.append(label, input);

    return { grupo, input };
}

// Crear campo de selección
function crearSelector(id, etiqueta, opciones) {
    const grupo = document.createElement("div");
    grupo.className = "form-group";

    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = etiqueta;

    const selector = document.createElement("select");
    selector.id = id;
    selector.name = id;
    selector.className = "form-control";

    const inicial = document.createElement("option");
    inicial.value = "";
    inicial.textContent = "Seleccione una opción";
    inicial.selected = true;

    selector.appendChild(inicial);

    opciones.forEach(texto => {
        const opcion = document.createElement("option");
        opcion.value = texto;
        opcion.textContent = texto;
        selector.appendChild(opcion);
    });

    grupo.append(label, selector);

    return { grupo, selector };
}

// Crear sección de información general
function crearSeccionInformacionGeneral() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "informacion-general";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "1. Información general";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Datos del equipo UPS y del mantenimiento.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    // Empresa
    const empresa = crearCampo(
        "empresa",
        "Empresa",
        "text",
        "Vertiv"
    );
    empresa.input.readOnly = true;

    // Cliente
    const cliente = crearCampo(
        "cliente",
        "Cliente",
        "text",
        "Cencosud"
    );
    cliente.input.readOnly = true;

    // Local
    const local = crearCampo(
        "local",
        "Local"
    );

    // Fecha
    const fecha = crearCampo(
        "fecha",
        "Fecha de mantenimiento",
        "date"
    );

    // TAG del equipo
    const tagEquipo = crearSelector(
        "tag-equipo",
        "TAG del equipo",
        ["UPS-01", "UPS-02", "UPS-03"]
    );

    // Carga conectada
    const carga = crearCampo(
        "carga-conectada",
        "Carga conectada"
    );

    // Modelo
    const modelo = crearCampo(
        "modelo",
        "Modelo"
    );

    // Número de serie
    const serie = crearCampo(
        "serie",
        "Número de serie"
    );

    // Tipo de instalación
    const instalacion = crearSelector(
        "tipo-instalacion",
        "Tipo de instalación",
        ["Rack", "Torre", "Otro"]
    );

    // Técnico
    const tecnico = crearCampo(
        "tecnico",
        "Nombre del técnico",
        "text",
        getTechnician()
    );

    tecnico.input.addEventListener("change", () => {
        saveTechnician(tecnico.input.value);
    });

    // Incorporar campos
    contenido.append(
        empresa.grupo,
        cliente.grupo,
        local.grupo,
        fecha.grupo,
        tagEquipo.grupo,
        carga.grupo,
        modelo.grupo,
        serie.grupo,
        instalacion.grupo,
        tecnico.grupo
    );

    seccion.append(encabezado, contenido);

    return seccion;
}

// Inicializar aplicación
function inicializarAplicacion() {
    console.log("PRECISION: Iniciando aplicación...");

    initializeStorage();
    initializeNavigation();

    const formulario = document.getElementById(
        "maintenance-report-form"
    );

    if (!formulario) {
        console.error("PRECISION: No se encontró el formulario.");
        return;
    }

    formulario.appendChild(
        crearSeccionInformacionGeneral()
    );

    console.log("PRECISION: Aplicación lista.");
    window.reporte = reporte;
    console.log("Datos actuales del reporte:", window.reporte);
}

// Arrancar cuando el documento esté cargado
document.addEventListener(
    "DOMContentLoaded",
    inicializarAplicacion
);

