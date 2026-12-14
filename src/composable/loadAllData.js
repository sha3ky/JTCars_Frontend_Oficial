import axios from "axios";
import api from "./privateApi";
import apiLink from "./apiLink";

export async function getGarage() {
   return (await api.get(`${apiLink}api/garaje/`)).data;
}

export default async function getAllData(tienda) {
   return (await axios.get(`${apiLink}api/getcoches`, { params: { tienda } })).data;
}
