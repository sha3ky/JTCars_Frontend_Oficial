import api from "./privateApi";
import apiLink from "./apiLink";

export default async function deleteCar(id) {
   await api.post(`${apiLink}api/deletecar`, { id });
}
