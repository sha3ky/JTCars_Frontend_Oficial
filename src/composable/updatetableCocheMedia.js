import api from "./privateApi";
import apiLink from "./apiLink";
import saveMedia from "./saveMedia";

export default async function updateTables(coche, media, removed = []) {
   const { data, config } = await api.post(`${apiLink}api/updateCoche`, coche);
   return saveMedia(data.media_files, media, removed, config.session);
}
