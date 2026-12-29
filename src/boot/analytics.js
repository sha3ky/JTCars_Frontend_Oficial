import { boot } from "quasar/wrappers";
import { ref } from "vue";

// Vite incorpora el identificador público al compilar. En desarrollo no enviamos tráfico.
const id = import.meta.env.VITE_GA_ID?.trim();
const disponible = process.env.PROD && /^G-[A-Z0-9]+$/.test(id);
const clave = "jtcars.analitica.v1";
const duracion = 180 * 24 * 60 * 60;
export const mostrarCookies = ref(false);
export const decision = ref(null);
let iniciada = false;

function leerDecision() {
   try {
      const dato = JSON.parse(localStorage.getItem(clave));
      if (dato?.hasta > Date.now() && typeof dato.acepta === "boolean") return dato.acepta;
   } catch {
      // Si el navegador bloquea el almacenamiento, pedimos permiso de nuevo.
   }
   return null;
}

function borrarCookies() {
   // Solo eliminamos las dos cookies de esta propiedad en el host de JT Cars.
   for (const nombre of ["_ga", "_ga_" + id.slice(2)]) {
      document.cookie = nombre + "=; Max-Age=0; Path=/";
   }
}

function aplicar() {
   const activa = mostrarCookies.value && decision.value === true;
   window["ga-disable-" + id] = !activa;
   if (!activa || iniciada) return;

   // Solo tras aceptar se descarga Google y se registra la primera visita.
   iniciada = true;
   window.dataLayer = window.dataLayer || [];
   window.gtag = function () { window.dataLayer.push(arguments); };
   window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
   });
   window.gtag("js", new Date());
   window.gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // Evitamos compartir identificadores con otras aplicaciones del dominio.
      cookie_domain: "none",
      cookie_expires: duracion,
      cookie_update: false,
      page_location: location.origin + location.pathname,
   });
   const script = document.createElement("script");
   script.async = true;
   script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
   document.head.appendChild(script);
}

export function elegir(acepta) {
   decision.value = acepta;
   try {
      localStorage.setItem(clave, JSON.stringify({ acepta, hasta: Date.now() + duracion * 1000 }));
   } catch {
      // La decisión seguirá vigente en memoria durante esta visita.
   }
   aplicar();
   if (!acepta) borrarCookies();
}

export default boot(({ router }) => {
   if (!disponible || typeof window === "undefined") return;
   decision.value = leerDecision();
   router.afterEach((ruta, anterior, fallo) => {
      if (fallo) return;
      // El garaje y las demás pantallas privadas quedan fuera de la medición.
      mostrarCookies.value = ["/home", "/como-funciona", "/contacto"].includes(ruta.path);
      aplicar();
   });
   // Respetamos también la retirada del permiso desde otra pestaña.
   window.addEventListener("storage", (evento) => {
      if (evento.key !== clave && evento.key !== null) return;
      decision.value = leerDecision();
      aplicar();
      if (!decision.value) borrarCookies();
   });
});
