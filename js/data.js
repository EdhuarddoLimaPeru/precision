/* =========================================
   PRECISION - Report data
========================================= */

export const reporte = {
    informacionGeneral: {
        empresa: "Vertiv",
        cliente: "Cencosud",
        local: "",
        fecha: "",
        tagEquipo: "",
        cargaConectada: "",
        modelo: "",
        serie: "",
        tipoInstalacion: "",
        tecnico: ""
    },

    inspeccionUPS: {
        equipoOperativo: "",
        estadoFisico: "",
        ventilador: "",
        display: "",
        fechaHora: "",
        tarjetaMonitoreo: "",
        ambienteClimatizado: "",
        altaPolucion: ""
    },

    medicionesIniciales: {
        tensionIngreso: "",
        tensionSalida: "",
        porcentajeCarga: "",
        corrienteIngreso: "",
        corrienteSalida: ""
    },

    medicionesFinales: {
        tensionIngreso: "",
        tensionSalida: "",
        porcentajeCarga: "",
        corrienteIngreso: "",
        corrienteSalida: ""
    },

   bancosBaterias: {
    tipoBanco: "",
    bancoInterno: {
        cantidad: "",
        anioFabricacion: "",
        capacidad: "",
        temperatura: "",
        estadoFisico: ""
    },
    bancoExterno: {
        cantidad: "",
        anioFabricacion: "",
        capacidad: "",
        temperatura: "",
        estadoFisico: ""
    }
},

    medicionesBaterias: [],

    transformador: {
        existe: null,
        operativo: "",
        estadoFisico: "",
        marca: "",
        modelo: "",
        serie: "",
        potencia: "",
        temperatura: ""
    },

    conclusiones: "",
    recomendaciones: "",

fotografias: {
    iniciales: {
        placa: null,
        panoramica: null,
        pantallaGeneral: null,
        pantallaValores: null
    },
    finales: {
    panoramica: null,
    pantallaGeneral: null,
    pantallaValores: null
},
    bateriasInternas: {
    fabricacion: null,
    placa: null,
    panoramica: null
},
    bateriasExternas: {
    fabricacion: null,
    placa: null,
    panoramica: null
},
    transformador: {
    placa: null,
    panoramica: null
},
    complementarias: []
}
};