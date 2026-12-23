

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
import {
    validatePhoto,
    createPhotoPreview,
    revokePhotoPreview
} from "./photos.js";
import { exportPDF } from "./export/pdf.js";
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

    // Validar estado de Información general
const camposObligatorios = [
    empresa.input,
    cliente.input,
    local.input,
    fecha.input,
    tagEquipo.selector,
    carga.input,
    modelo.input,
    serie.input,
    instalacion.selector,
    tecnico.input
];

seccion.actualizarEstado = function () {
    const completa = camposObligatorios.every(
        campo => campo.value.trim() !== ""
    );

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute(
        "aria-label",
        indicador.title
    );
};

camposObligatorios.forEach(campo => {
    campo.addEventListener("input", seccion.actualizarEstado);
    campo.addEventListener("change", seccion.actualizarEstado);
});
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

   // Validar estado de Inspección UPS
const camposObligatorios = contenido.querySelectorAll("select");

seccion.actualizarEstado = function () {
    const completa = Array.from(camposObligatorios).every(
        campo => campo.value !== ""
    );

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

camposObligatorios.forEach(campo => {
    campo.addEventListener("change", seccion.actualizarEstado);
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

// Validar estado de Mediciones iniciales
const camposObligatorios = contenido.querySelectorAll('input[type="number"]');

seccion.actualizarEstado = function () {
    const completa = Array.from(camposObligatorios).every(
        campo => campo.value.trim() !== ""
    );

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

camposObligatorios.forEach(campo => {
    campo.addEventListener("input", seccion.actualizarEstado);
    campo.addEventListener("change", seccion.actualizarEstado);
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

// Validar estado de Mediciones finales
const camposObligatorios = contenido.querySelectorAll('input[type="number"]');

seccion.actualizarEstado = function () {
    const completa = Array.from(camposObligatorios).every(
        campo => campo.value.trim() !== ""
    );

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

camposObligatorios.forEach(campo => {
    campo.addEventListener("input", seccion.actualizarEstado);
    campo.addEventListener("change", seccion.actualizarEstado);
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
            if (propiedad === "cantidad") {
            campo.input.addEventListener("input", () => {
            document.dispatchEvent(
            new Event("bancosBateriasActualizados")
                        );
                    });
            }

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

        document.dispatchEvent(
        new Event("bancosBateriasActualizados")
            );
        }

    selectorBanco.selector.addEventListener(
        "change",
        actualizarBancos
    );

    actualizarBancos();

// Validar estado de bancos de baterías
seccion.actualizarEstado = function () {
    const seleccion = selectorBanco.selector.value;

    let completa = false;

    if (seleccion === "No requiere inspección") {
        completa = true;
    } else if (
        seleccion === "Solo banco interno" ||
        seleccion === "Solo banco externo" ||
        seleccion === "Ambos"
    ) {
        const bancosSeleccionados = [];

        if (
            seleccion === "Solo banco interno" ||
            seleccion === "Ambos"
        ) {
            bancosSeleccionados.push(interno.entradas);
        }

        if (
            seleccion === "Solo banco externo" ||
            seleccion === "Ambos"
        ) {
            bancosSeleccionados.push(externo.entradas);
        }

        completa = bancosSeleccionados.every(entradas =>
            entradas.every(campo => campo.value.trim() !== "")
        );
    }

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

selectorBanco.selector.addEventListener(
    "change",
    seccion.actualizarEstado
);

[...interno.entradas, ...externo.entradas].forEach(campo => {
    campo.addEventListener("input", seccion.actualizarEstado);
    campo.addEventListener("change", seccion.actualizarEstado);
});

seccion.append(encabezado, contenido);

return seccion;
}

function crearSeccionTransformador() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "inspeccion-transformador";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "Inspección del transformador";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Registre las condiciones del transformador.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const selector = crearSelector(
        "transformador-existe",
        "¿El equipo tiene transformador?",
        ["Sí", "No"]
    );

    contenido.appendChild(selector.grupo);

    const campos = document.createElement("div");

    function agregarCampo(id, etiqueta, propiedad) {
        const campo = crearCampo(id, etiqueta);

        campo.input.addEventListener("input", () => {
            reporte.transformador[propiedad] = campo.input.value;
        });

        campos.appendChild(campo.grupo);
    }

    agregarCampo("transformador-operativo", "Estado operativo", "operativo");
    agregarCampo("transformador-fisico", "Estado físico", "estadoFisico");
    agregarCampo("transformador-marca", "Marca", "marca");
    agregarCampo("transformador-modelo", "Modelo", "modelo");
    agregarCampo("transformador-serie", "Número de serie", "serie");
    agregarCampo("transformador-potencia", "Potencia", "potencia");
    agregarCampo("transformador-temperatura", "Temperatura (°C)", "temperatura");

    contenido.appendChild(campos);

// Actualizar visibilidad y estado del transformador
function actualizarTransformador() {
    const existe = selector.selector.value === "Sí";

    reporte.transformador.existe =
        selector.selector.value === ""
            ? null
            : existe;

    campos.hidden = !existe;

    seccion.actualizarEstado();

    document.dispatchEvent(
        new Event("transformadorActualizado")
    );
}

seccion.actualizarEstado = function () {
    const existe = selector.selector.value === "Sí";
    const noExiste = selector.selector.value === "No";

    const entradas = campos.querySelectorAll("input");

    const completa = noExiste || (
        existe &&
        Array.from(entradas).every(
            campo => campo.value.trim() !== ""
        )
    );

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

selector.selector.addEventListener(
    "change",
    actualizarTransformador
);

campos.querySelectorAll("input").forEach(campo => {
    campo.addEventListener("input", seccion.actualizarEstado);
});

campos.hidden = true;

seccion.append(encabezado, contenido);

return seccion;
}

function crearSeccionConclusiones() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "conclusiones";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "Conclusiones y observaciones";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Registre las conclusiones y observaciones del mantenimiento.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const grupo = document.createElement("div");
    grupo.className = "form-group";

    const etiqueta = document.createElement("label");
    etiqueta.htmlFor = "conclusiones-texto";
    etiqueta.textContent = "Conclusiones y observaciones";

    const textarea = document.createElement("textarea");
    textarea.id = "conclusiones-texto";
    textarea.name = "conclusiones";
    textarea.className = "form-control";
    textarea.rows = 6;
    textarea.maxLength = 5000;
    textarea.placeholder =
        "Escriba aquí las conclusiones y observaciones del mantenimiento...";

    vincularCampo(textarea, reporte, "conclusiones");

    grupo.append(etiqueta, textarea);
    contenido.appendChild(grupo);

  // Validar estado de Conclusiones
seccion.actualizarEstado = function () {
    const completa = textarea.value.trim() !== "";

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

textarea.addEventListener("input", seccion.actualizarEstado);

seccion.append(encabezado, contenido);

return seccion;
}

function crearSeccionRecomendaciones() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "recomendaciones";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "Recomendaciones";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Registre las recomendaciones para el cliente.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    const grupo = document.createElement("div");
    grupo.className = "form-group";

    const etiqueta = document.createElement("label");
    etiqueta.htmlFor = "recomendaciones-texto";
    etiqueta.textContent = "Recomendaciones";

    const textarea = document.createElement("textarea");
    textarea.id = "recomendaciones-texto";
    textarea.name = "recomendaciones";
    textarea.className = "form-control";
    textarea.rows = 6;
    textarea.maxLength = 5000;
    textarea.placeholder =
        "Escriba aquí las recomendaciones para el cliente...";

    vincularCampo(textarea, reporte, "recomendaciones");

    grupo.append(etiqueta, textarea);
    contenido.appendChild(grupo);

 // Validar estado de Recomendaciones
seccion.actualizarEstado = function () {
    const completa = textarea.value.trim() !== "";

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

textarea.addEventListener("input", seccion.actualizarEstado);

seccion.append(encabezado, contenido);

return seccion;
}

function crearSeccionFotografias() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "registro-fotografico";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "Registro fotográfico";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Adjunte las fotografías correspondientes al mantenimiento.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    const grupoUPSInicial = document.createElement("div");
grupoUPSInicial.className = "photo-group";

const tituloUPSInicial = document.createElement("h3");
tituloUPSInicial.textContent = "UPS inicial";

grupoUPSInicial.appendChild(tituloUPSInicial);

const fotosIniciales = [
    { clave: "placa", nombre: "Placa del UPS" },
    { clave: "panoramica", nombre: "Panorámica del UPS" },
    { clave: "pantallaGeneral", nombre: "Pantalla general del UPS" },
    { clave: "pantallaValores", nombre: "Pantalla de valores del UPS" }
];

fotosIniciales.forEach(foto => {
    const campo = crearCampo(
        `foto-inicial-${foto.clave}`,
        foto.nombre,
        "file"
    );

    campo.input.accept = "image/*";
    campo.input.addEventListener("change", () => {
        const archivo = campo.input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            campo.input.value = "";
            return;
        }

        reporte.fotografias.iniciales[foto.clave] = archivo;
    });

    grupoUPSInicial.appendChild(campo.grupo);
});

contenido.appendChild(grupoUPSInicial);
// Fotografías del UPS final
const grupoUPSFinal = document.createElement("div");
grupoUPSFinal.className = "photo-group";

const tituloUPSFinal = document.createElement("h3");
tituloUPSFinal.textContent = "UPS final";

grupoUPSFinal.appendChild(tituloUPSFinal);

const fotosFinales = [
    { clave: "panoramica", nombre: "Panorámica del UPS" },
    { clave: "pantallaGeneral", nombre: "Pantalla general del UPS" },
    { clave: "pantallaValores", nombre: "Pantalla de valores del UPS" }
];

fotosFinales.forEach(foto => {
    const campo = crearCampo(
        `foto-final-${foto.clave}`,
        foto.nombre,
        "file"
    );

    campo.input.accept = "image/*";

    campo.input.addEventListener("change", () => {
        const archivo = campo.input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            campo.input.value = "";
            return;
        }

        reporte.fotografias.finales[
            foto.clave
        ] = archivo;
    });

    grupoUPSFinal.appendChild(campo.grupo);
});



contenido.appendChild(grupoUPSFinal);
// Fotografías de baterías internas
const grupoBateriasInternas = document.createElement("div");
grupoBateriasInternas.className = "photo-group";

const tituloBateriasInternas = document.createElement("h3");
tituloBateriasInternas.textContent = "Baterías internas";

grupoBateriasInternas.appendChild(tituloBateriasInternas);

const fotosInternas = [
    { clave: "fabricacion", nombre: "Año de fabricación" },
    { clave: "placa", nombre: "Placa de datos" },
    { clave: "panoramica", nombre: "Panorámica del banco" }
];

fotosInternas.forEach(foto => {
    const campo = crearCampo(
        `foto-bateria-interna-${foto.clave}`,
        foto.nombre,
        "file"
    );

    campo.input.accept = "image/*";

    campo.input.addEventListener("change", () => {
        const archivo = campo.input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            campo.input.value = "";
            return;
        }

        reporte.fotografias.bateriasInternas[
            foto.clave
        ] = archivo;
    });

    grupoBateriasInternas.appendChild(campo.grupo);
});

contenido.appendChild(grupoBateriasInternas);
// Fotografías de baterías externas
const grupoBateriasExternas = document.createElement("div");
grupoBateriasExternas.className = "photo-group";

const tituloBateriasExternas = document.createElement("h3");
tituloBateriasExternas.textContent = "Baterías externas";

grupoBateriasExternas.appendChild(tituloBateriasExternas);

const fotosExternas = [
    { clave: "fabricacion", nombre: "Año de fabricación" },
    { clave: "placa", nombre: "Placa de datos" },
    { clave: "panoramica", nombre: "Panorámica del banco" }
];

fotosExternas.forEach(foto => {
    const campo = crearCampo(
        `foto-bateria-externa-${foto.clave}`,
        foto.nombre,
        "file"
    );

    campo.input.accept = "image/*";

    campo.input.addEventListener("change", () => {
        const archivo = campo.input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            campo.input.value = "";
            return;
        }

        reporte.fotografias.bateriasExternas[foto.clave] = archivo;
    });

    grupoBateriasExternas.appendChild(campo.grupo);
});

contenido.appendChild(grupoBateriasExternas);
// Mostrar fotografías según los bancos seleccionados
function actualizarFotosBaterias() {
    const seleccion = reporte.bancosBaterias.tipoBanco;

    grupoBateriasInternas.hidden = !(
        seleccion === "Solo banco interno" ||
        seleccion === "Ambos"
    );

    grupoBateriasExternas.hidden = !(
        seleccion === "Solo banco externo" ||
        seleccion === "Ambos"
    );
}

document.addEventListener(
    "bancosBateriasActualizados",
    actualizarFotosBaterias
);

actualizarFotosBaterias();
// Fotografías del transformador
const grupoTransformador = document.createElement("div");
grupoTransformador.className = "photo-group";

const tituloTransformador = document.createElement("h3");
tituloTransformador.textContent = "Transformador";

grupoTransformador.appendChild(tituloTransformador);

const fotosTransformador = [
    { clave: "placa", nombre: "Placa de datos" },
    { clave: "panoramica", nombre: "Panorámica del transformador" }
];

fotosTransformador.forEach(foto => {
    const campo = crearCampo(
        `foto-transformador-${foto.clave}`,
        foto.nombre,
        "file"
    );

    campo.input.accept = "image/*";

    campo.input.addEventListener("change", () => {
        const archivo = campo.input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            campo.input.value = "";
            return;
        }

        reporte.fotografias.transformador[foto.clave] = archivo;
    });

    grupoTransformador.appendChild(campo.grupo);
});

contenido.appendChild(grupoTransformador);
// Mostrar fotos según existencia del transformador
function actualizarFotosTransformador() {
    grupoTransformador.hidden =
        reporte.transformador.existe !== true;
}

document.addEventListener(
    "transformadorActualizado",
    actualizarFotosTransformador
);

actualizarFotosTransformador();
// Fotografías complementarias
const grupoComplementarias = document.createElement("div");
grupoComplementarias.className = "photo-group";

const tituloComplementarias = document.createElement("h3");
tituloComplementarias.textContent = "Fotografías complementarias";

const listaComplementarias = document.createElement("div");

const botonAgregarFoto = document.createElement("button");
botonAgregarFoto.type = "button";
botonAgregarFoto.textContent = "Agregar fotografía";

grupoComplementarias.append(
    tituloComplementarias,
    listaComplementarias,
    botonAgregarFoto
);

function agregarFotoComplementaria() {
    if (reporte.fotografias.complementarias.length >= 10) return;

    const foto = {
        archivo: null,
        comentario: ""
    };

    reporte.fotografias.complementarias.push(foto);

    const grupo = document.createElement("div");
    grupo.className = "form-group";

    const campoArchivo = crearCampo(
        `foto-complementaria-${reporte.fotografias.complementarias.length}`,
        "Fotografía",
        "file"
    );

    campoArchivo.input.accept = "image/*";

    campoArchivo.input.addEventListener("change", () => {
        const archivo = campoArchivo.input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            campoArchivo.input.value = "";
            return;
        }

        foto.archivo = archivo;
    });

    const etiqueta = document.createElement("label");
    etiqueta.textContent = "Comentario";

    const comentario = document.createElement("textarea");
    comentario.maxLength = 500;
    comentario.placeholder = "Describa la fotografía...";

    comentario.addEventListener("input", () => {
        foto.comentario = comentario.value;
    });

    grupo.append(
        campoArchivo.grupo,
        etiqueta,
        comentario
    );

    listaComplementarias.appendChild(grupo);
    const vistaPrevia = document.createElement("img");

vistaPrevia.style.maxWidth = "180px";
vistaPrevia.style.display = "none";
vistaPrevia.style.marginTop = "10px";
vistaPrevia.style.borderRadius = "8px";

campoArchivo.grupo.appendChild(vistaPrevia);

campoArchivo.input.addEventListener("change", () => {
    const archivo = campoArchivo.input.files[0];

    if (!archivo || !validatePhoto(archivo)) {
        vistaPrevia.style.display = "none";
        return;
    }

    const url = createPhotoPreview(archivo);

    vistaPrevia.src = url;
    vistaPrevia.style.display = "block";
});

    botonAgregarFoto.disabled =
        reporte.fotografias.complementarias.length >= 10;
}

botonAgregarFoto.addEventListener(
    "click",
    agregarFotoComplementaria
);

agregarFotoComplementaria();

contenido.appendChild(grupoComplementarias);
grupoUPSInicial.querySelectorAll('input[type="file"]').forEach(input => {
    const vistaPrevia = document.createElement("img");

    vistaPrevia.style.maxWidth = "180px";
    vistaPrevia.style.display = "none";
    vistaPrevia.style.marginTop = "10px";
    vistaPrevia.style.borderRadius = "8px";

    input.parentElement.appendChild(vistaPrevia);

    input.addEventListener("change", () => {
        const archivo = input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            vistaPrevia.style.display = "none";
            return;
        }

        const url = createPhotoPreview(archivo);

        vistaPrevia.src = url;
        vistaPrevia.style.display = "block";
    });
});

grupoUPSFinal.querySelectorAll('input[type="file"]').forEach(input => {
    const vistaPrevia = document.createElement("img");

    vistaPrevia.style.maxWidth = "180px";
    vistaPrevia.style.display = "none";
    vistaPrevia.style.marginTop = "10px";
    vistaPrevia.style.borderRadius = "8px";

    input.parentElement.appendChild(vistaPrevia);

    input.addEventListener("change", () => {
        const archivo = input.files[0];

        if (!archivo || !validatePhoto(archivo)) {
            vistaPrevia.style.display = "none";
            return;
        }

        const url = createPhotoPreview(archivo);

        vistaPrevia.src = url;
        vistaPrevia.style.display = "block";
    });
});
    contenido.className = "report-section-content";

// Validar estado del registro fotográfico
seccion.actualizarEstado = function () {
    const fotos = reporte.fotografias;

    // UPS inicial: 4 fotografías obligatorias
    const inicialCompleto = Object.values(fotos.iniciales)
        .every(archivo => archivo instanceof File);

    // UPS final: 3 fotografías obligatorias
    const finalCompleto = Object.values(fotos.finales)
        .every(archivo => archivo instanceof File);

    // Bancos de baterías según selección
    const seleccion = reporte.bancosBaterias.tipoBanco;

    const seleccionValida = [
        "Solo banco interno",
        "Solo banco externo",
        "Ambos",
        "No requiere inspección"
    ].includes(seleccion);

    let bateriasCompleto = false;

    if (seleccion === "No requiere inspección") {
        bateriasCompleto = true;
    } else if (seleccionValida) {
        const internoCompleto =
            seleccion === "Solo banco externo" ||
            Object.values(fotos.bateriasInternas)
                .every(archivo => archivo instanceof File);

        const externoCompleto =
            seleccion === "Solo banco interno" ||
            Object.values(fotos.bateriasExternas)
                .every(archivo => archivo instanceof File);

        bateriasCompleto =
            internoCompleto && externoCompleto;
    }

    // Transformador
    let transformadorCompleto = false;

    if (reporte.transformador.existe === false) {
        transformadorCompleto = true;
    } else if (reporte.transformador.existe === true) {
        transformadorCompleto =
            Object.values(fotos.transformador)
                .every(archivo => archivo instanceof File);
    }

    // Fotografías complementarias
    const complementariasCompleto =
        fotos.complementarias.length >= 1 &&
        fotos.complementarias.every(foto =>
            foto.archivo instanceof File &&
            foto.comentario.trim() !== ""
        );

    const completa =
        inicialCompleto &&
        finalCompleto &&
        seleccionValida &&
        bateriasCompleto &&
        transformadorCompleto &&
        complementariasCompleto;

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Registro fotográfico completo"
        : "Registro fotográfico pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

// Actualizar validación al cargar archivos o comentarios
contenido.addEventListener("change", seccion.actualizarEstado);
contenido.addEventListener("input", seccion.actualizarEstado);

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
formulario.appendChild(crearSeccionMedicionesBaterias());
formulario.appendChild(crearSeccionTransformador());
formulario.appendChild(crearSeccionConclusiones());
formulario.appendChild(crearSeccionRecomendaciones());
formulario.appendChild(crearSeccionFotografias());
// Botón para generar el reporte
const botonGenerar = document.createElement("button");

botonGenerar.type = "button";
botonGenerar.textContent = "Generar reporte";
botonGenerar.className = "btn-generate-report";
botonGenerar.disabled = true;

formulario.appendChild(botonGenerar);
botonGenerar.addEventListener("click", () => {
    exportPDF(reporte);
});
// Configurar secciones como acordeones
const secciones = formulario.querySelectorAll(".report-section");

secciones.forEach(seccion => {
    const encabezado = seccion.querySelector(
        ".report-section-header"
    );
// Validar todas las secciones para habilitar el botón
function actualizarEstadoBoton() {
    const indicadores = formulario.querySelectorAll(
        ".report-section .section-status"
    );

    const todasCompletas =
        indicadores.length === 10 &&
        [...indicadores].every(indicador =>
            indicador.classList.contains("completa")
        );

    botonGenerar.disabled = !todasCompletas;
}

formulario.addEventListener("input", actualizarEstadoBoton);
formulario.addEventListener("change", actualizarEstadoBoton);

actualizarEstadoBoton();


    const contenido = seccion.querySelector(
        ".report-section-content"
    );

    if (!encabezado || !contenido) return;

    // Indicador de estado de la sección
const indicador = document.createElement("span");

indicador.className = "section-status pendiente";
indicador.textContent = "●";
indicador.title = "Sección pendiente";
indicador.setAttribute("aria-label", "Sección pendiente");

encabezado.appendChild(indicador);
// Actualizar estado inicial de la sección
if (typeof seccion.actualizarEstado === "function") {
    seccion.actualizarEstado();
}

    contenido.hidden = true;

    encabezado.style.cursor = "pointer";
    encabezado.setAttribute("role", "button");
    encabezado.setAttribute("tabindex", "0");
    encabezado.setAttribute("aria-expanded", "false");

    function alternarSeccion() {
        const estaAbierta = !contenido.hidden;

        contenido.hidden = estaAbierta;

        encabezado.setAttribute(
            "aria-expanded",
            String(!estaAbierta)
        );
    }

    encabezado.addEventListener("click", alternarSeccion);

    encabezado.addEventListener("keydown", evento => {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            alternarSeccion();
        }
    });
});

function crearSeccionMedicionesBaterias() {
    const seccion = document.createElement("section");
    seccion.className = "report-section";
    seccion.id = "mediciones-baterias";

    const encabezado = document.createElement("div");
    encabezado.className = "report-section-header";

    const titulo = document.createElement("h2");
    titulo.textContent = "6. Mediciones de voltaje de baterías";

    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Registre el voltaje individual de cada batería.";

    encabezado.append(titulo, descripcion);

    const contenido = document.createElement("div");
    contenido.className = "report-section-content";

    function generarMediciones() {
        const medicionesAnteriores = reporte.medicionesBaterias;

        const valoresAnteriores = new Map(
            medicionesAnteriores.map(medicion => [
                `${medicion.banco}-${medicion.numero}`,
                medicion.voltaje
            ])
        );

        contenido.innerHTML = "";

        const bancos = reporte.bancosBaterias;
        const mediciones = [];

        const seleccion = bancos.tipoBanco;

        const grupos = [];

        if (
            seleccion === "Solo banco interno" ||
            seleccion === "Ambos"
        ) {
            grupos.push({
                nombre: "Banco interno",
                clave: "interno",
                cantidad: Number(bancos.bancoInterno.cantidad) || 0
            });
        }

        if (
            seleccion === "Solo banco externo" ||
            seleccion === "Ambos"
        ) {
            grupos.push({
                nombre: "Banco externo",
                clave: "externo",
                cantidad: Number(bancos.bancoExterno.cantidad) || 0
            });
        }

        grupos.forEach(grupo => {
            const subtitulo = document.createElement("h3");
            subtitulo.textContent = grupo.nombre;
            contenido.appendChild(subtitulo);

            for (let i = 1; i <= grupo.cantidad; i++) {
                const clave = `${grupo.clave}-${i}`;

                const medicion = {
                    banco: grupo.clave,
                    numero: i,
                    voltaje: valoresAnteriores.get(clave) ?? ""
                };

                mediciones.push(medicion);

                const campo = crearCampo(
                    `voltaje-${clave}`,
                    `Batería ${i} - Voltaje (V)`,
                    "number"
                );

                campo.input.step = "any";
                campo.input.value = medicion.voltaje;

                campo.input.addEventListener("input", () => {
                    medicion.voltaje = campo.input.value;
                });

                contenido.appendChild(campo.grupo);
            }
        });

        reporte.medicionesBaterias = mediciones;

        if (grupos.length === 0) {
            const mensaje = document.createElement("p");
            mensaje.textContent =
                "Seleccione los bancos de baterías en la sección 5.";
            contenido.appendChild(mensaje);
        }
    }

    document.addEventListener(
        "bancosBateriasActualizados",
        generarMediciones
    );

    generarMediciones();

  // Validar estado de mediciones de baterías
seccion.actualizarEstado = function () {
    const seleccion = reporte.bancosBaterias.tipoBanco;

    let completa = false;

    if (seleccion === "No requiere inspección") {
        completa = true;
    } else if (
        seleccion === "Solo banco interno" ||
        seleccion === "Solo banco externo" ||
        seleccion === "Ambos"
    ) {
        const mediciones = reporte.medicionesBaterias;

        const cantidadEsperada =
            (seleccion === "Solo banco interno" ||
             seleccion === "Ambos"
                ? Number(reporte.bancosBaterias.bancoInterno.cantidad) || 0
                : 0) +
            (seleccion === "Solo banco externo" ||
             seleccion === "Ambos"
                ? Number(reporte.bancosBaterias.bancoExterno.cantidad) || 0
                : 0);

        completa =
            cantidadEsperada > 0 &&
            mediciones.length === cantidadEsperada &&
            mediciones.every(medicion =>
                String(medicion.voltaje).trim() !== ""
            );
    }

    const indicador = encabezado.querySelector(".section-status");

    if (!indicador) return;

    indicador.classList.toggle("completa", completa);
    indicador.classList.toggle("pendiente", !completa);

    indicador.title = completa
        ? "Sección completa"
        : "Sección pendiente";

    indicador.setAttribute("aria-label", indicador.title);
};

contenido.addEventListener("input", seccion.actualizarEstado);

document.addEventListener(
    "bancosBateriasActualizados",
    seccion.actualizarEstado
);

seccion.append(encabezado, contenido);

return seccion;
}

    console.log("PRECISION: Aplicación lista.");
    window.reporte = reporte;
    console.log("Datos actuales del reporte:", window.reporte);
}

// Arrancar cuando el documento esté cargado
document.addEventListener(
    "DOMContentLoaded",
    inicializarAplicacion
);

