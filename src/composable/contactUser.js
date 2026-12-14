import axios from "axios";
import apiLink from "./apiLink";

const link = apiLink;

const contactUser = async (objeto, tienda) => {
   try {
      // Send a POST request to register the user
      const response = await axios.post(`${link}api/contactUser/`, {
         username: objeto.username, // Update to match the field names in the Django view
         email: objeto.email,
         telefono: objeto.mobileNumber,
         mensaje: objeto.textareaModel,
         notifications: objeto.notificaciones,
      }, { params: { tienda } });

      if (response.status == 201) {
         return true;
      } else {
         return false;
      }
   } catch (error) {
      return false;
   }
};

export default contactUser;
