import api from "./privateApi";
import apiLink from "./apiLink";

export default async function getAllusers() {
   return (await api.get(`${apiLink}api/contactUser/`)).data;
}
