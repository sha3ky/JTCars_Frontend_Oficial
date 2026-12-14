import api from "./privateApi";
import apiLink from "./apiLink";
import store from "../store";

export default async function updatePasswordUser(current_password, new_password) {
   try {
      await api.post(`${apiLink}api/changePassword`, { current_password, new_password });
      store.commit("clearSessionData");
      return true;
   } catch {
      return false;
   }
}
