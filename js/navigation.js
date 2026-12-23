/* =========================================
   PRECISION - Navigation
========================================= */

export function initializeNavigation() {

    const botonInicio = document.getElementById("btn-inicio");

    if (botonInicio) {
        botonInicio.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    const enlaces = document.querySelectorAll(
        ".report-navigation a"
    );

    enlaces.forEach(enlace => {
        enlace.addEventListener("click", evento => {
            const destino = document.querySelector(
                enlace.getAttribute("href")
            );

            if (destino) {
                evento.preventDefault();

                destino.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });

    console.log("PRECISION: Navegación inicializada.");
}