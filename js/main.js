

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

function vincularCampo(elemento, objeto, propiedad) {
    elemento.value = objeto[propiedad] ?? "";

    elemento.addEventListener("input", () => {
        objeto[propiedad] = elemento.value;
    });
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


// =========================================
// 2. INSPECCIÓN DEL UPS
// =========================================

function crearSeccionInspeccionUPS() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "inspeccion-ups";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "2. Inspección del UPS";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Seleccione el estado correspondiente a cada punto inspeccionado.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const datos = reporte.inspeccionUPS;

    const puntos = [
        ["equipoOperativo", "Equipo operativo y sin alarmas al inicio del mantenimiento"],
        ["estadoFisico", "Estado físico del UPS"],
        ["ventilador", "Ventilador operativo"],
        ["display", "Display operativo"],
        ["fechaHora", "Fecha y hora actualizados"],
        ["tarjetaMonitoreo", "Tarjeta de monitoreo"],
        ["ambienteClimatizado", "Ambiente climatizado"],
        ["altaPolucion", "Alta polución"]
    ];

    puntos.forEach(([propiedad, etiqueta]) => {
        const campo = crearSelector(
            `inspeccion-${propiedad}`,
            etiqueta,
            ["OK", "NO OK", "N.A."]
        );

        campo.selector.value = datos[propiedad];

        campo.selector.addEventListener("change", () => {
            datos[propiedad] = campo.selector.value;
        });

        contenido.appendChild(campo.grupo);
    });

    seccion.append(encabezado, contenido);

    return seccion;
}

function crearSeccionMedicionesIniciales() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "mediciones-iniciales";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "3. Mediciones iniciales del UPS";

    const descripcion = document.createElement("p");
    descripcion.textContent = "Registre los valores medidos antes de realizar el mantenimiento.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const datos = reporte.medicionesIniciales;

    const campos = [
        ["tensionIngreso", "Tensión de ingreso (V AC)"],
        ["tensionSalida", "Tensión de salida (V AC)"],
        ["porcentajeCarga", "Porcentaje de carga (%)"],
        ["corrienteIngreso", "Corriente de ingreso (A)"],
        ["corrienteSalida", "Corriente de salida (A)"]
    ];

    campos.forEach(([propiedad, etiqueta]) => {
        const campo = crearCampo(
            `inicial-${propiedad}`,
            etiqueta,
            "number"
        );

        campo.input.step = "any";

        vincularCampo(campo.input, datos, propiedad);
        contenido.appendChild(campo.grupo);
    });

    seccion.append(encabezado, contenido);

    return seccion;
}


function crearSeccionMedicionesFinales() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "mediciones-finales";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "4. Mediciones finales del UPS";

    const descripcion = document.createElement("p");
    descripcion.textContent = "Registre los valores medidos al finalizar el mantenimiento.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const datos = reporte.medicionesFinales;

    const campos = [
        ["tensionIngreso", "Tensión de ingreso (V AC)"],
        ["tensionSalida", "Tensión de salida (V AC)"],
        ["porcentajeCarga", "Porcentaje de carga (%)"],
        ["corrienteIngreso", "Corriente de ingreso (A)"],
        ["corrienteSalida", "Corriente de salida (A)"]
    ];

    campos.forEach(([propiedad, etiqueta]) => {
        const campo = crearCampo(
            `final-${propiedad}`,
            etiqueta,
            "number"
        );

        campo.input.step = "any";

        vincularCampo(campo.input, datos, propiedad);
        contenido.appendChild(campo.grupo);
    });

    seccion.append(encabezado, contenido);

    return seccion;
}

function crearSeccionBancosBaterias() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "bancos-baterias";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "5. Inspección de bancos de baterías";

    const descripcion = document.createElement("p");
    descripcion.textContent = "Seleccione los bancos de baterías que tiene la instalación.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const datos = reporte.bancosBaterias;

    const selectorBanco = crearSelector(
        "tipo-banco",
        "¿Qué bancos tiene el UPS?",
        [
            "Solo banco interno",
            "Solo banco externo",
            "Ambos",
            "No requiere inspección"
        ]
    );

    selectorBanco.selector.value = datos.tipoBanco;

    contenido.appendChild(selectorBanco.grupo);

    const camposBanco = (nombre, objeto, prefijo) => {
        const grupo = document.createElement("div");
        grupo.className = "battery-bank-fields";

        const subtitulo = document.createElement("h3");
        subtitulo.textContent = nombre;
        grupo.appendChild(subtitulo);

        const campos = [
            ["cantidad", "Cantidad de baterías", "number"],
            ["anioFabricacion", "Año de fabricación", "number"],
            ["capacidad", "Capacidad (Ah)", "number"],
            ["temperatura", "Temperatura (°C)", "number"],
            ["estadoFisico", "Estado físico", "text"]
        ];

        const entradas = [];

        campos.forEach(([propiedad, etiqueta, tipo]) => {
            const campo = crearCampo(
                `${prefijo}-${propiedad}`,
                etiqueta,
                tipo
            );

            if (tipo === "number") {
                campo.input.step = "any";
            }

            vincularCampo(campo.input, objeto, propiedad);

            entradas.push(campo.input);
            grupo.appendChild(campo.grupo);
        });

        return { grupo, entradas };
    };

    const interno = camposBanco(
        "Banco interno",
        datos.bancoInterno,
        "interno"
    );

    const externo = camposBanco(
        "Banco externo",
        datos.bancoExterno,
        "externo"
    );

    contenido.append(interno.grupo, externo.grupo);

    function actualizarBancos() {
        const seleccion = selectorBanco.selector.value;

        datos.tipoBanco = seleccion;

        const mostrarInterno =
            seleccion === "Solo banco interno" ||
            seleccion === "Ambos";

        const mostrarExterno =
            seleccion === "Solo banco externo" ||
            seleccion === "Ambos";

        interno.grupo.hidden = !mostrarInterno;
        externo.grupo.hidden = !mostrarExterno;

        interno.entradas.forEach(campo => {
            campo.disabled = !mostrarInterno;
        });

        externo.entradas.forEach(campo => {
            campo.disabled = !mostrarExterno;
        });
    }

    selectorBanco.selector.addEventListener(
        "change",
        actualizarBancos
    );

    actualizarBancos();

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

    formulario.appendChild(
    crearSeccionInspeccionUPS()
);

formulario.appendChild(crearSeccionMedicionesIniciales());
formulario.appendChild(crearSeccionMedicionesFinales());
formulario.appendChild(crearSeccionBancosBaterias());

    console.log("PRECISION: Aplicación lista.");
    window.reporte = reporte;
    console.log("Datos actuales del reporte:", window.reporte);
}

// Arrancar cuando el documento esté cargado
document.addEventListener(
    "DOMContentLoaded",
    inicializarAplicacion
);

