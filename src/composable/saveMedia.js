import api from "./privateApi";
import apiLink from "./apiLink";

export default async function saveMedia(id, media, removed, session) {
   const form = new FormData();
   form.append("id", id);
   // Los ajustes se envían por posición, separados de los archivos originales.
   if (media.escenas) form.append("escenas", JSON.stringify(media.escenas));
   for (const [field, file] of Object.entries(media)) {
      // Django verifica que el recorte pertenece a la tienda antes de publicarlo.
      if (/^recorte_imagen[1-8]$/.test(field) && Number.isInteger(file)) {
         form.append(field, file);
      } else if (/^(imagen[1-8]|pdf)$/.test(field) && file instanceof File) {
         form.append(field, file);
      }
   }
   for (const { imagenNum } of removed) {
      if (/^imagen[1-8]$/.test(imagenNum) && !form.has(imagenNum) && !form.has("recorte_" + imagenNum)) {
         form.append(imagenNum, "null");
      }
   }
   if (media.pdf === null) form.append("pdf", "null");
   await api.post(`${apiLink}api/updateMedia`, form, { session });
   return true;
}
