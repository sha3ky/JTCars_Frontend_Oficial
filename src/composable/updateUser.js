import api from "./privateApi";
import apiLink from "./apiLink";

export default async function updateUser(username, email) {
   try {
      await api.post(`${apiLink}api/updateUserProfile`, { username, email });
      return true;
   } catch {
      return false;
   }
}
