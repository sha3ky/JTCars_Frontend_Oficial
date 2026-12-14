import api from "./privateApi";
import apiLink from "./apiLink";
import saveMedia from "./saveMedia";

export default async function insertCocheNuevo(coche, media, alCrear) {
   const { data, config } = await api.post(`${apiLink}api/createcoche`, coche);
   // El identificador ya existe aunque la publicación de los archivos falle después.
   alCrear(data);
   return saveMedia(data.media_files_id, media, [], config.session);
}
