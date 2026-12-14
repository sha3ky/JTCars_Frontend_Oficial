import axios from "axios";
import store from "../store";
import apiLink from "./apiLink";

const api = axios.create();
const pending = new Map();
// Identificador local para descartar respuestas de una cuenta anterior.
let epoch = 1;
let active = store.state.refresh_token;
function currentSession() {
   if (active !== store.state.refresh_token) {
      active = store.state.refresh_token;
      epoch++;
   }
   return epoch;
}

async function renew(refresh) {
   if (!pending.has(refresh)) {
      pending.set(refresh, axios.post(`${apiLink}api/renovar/`, { refresh })
         .then(({ data }) => data.access)
         .finally(() => pending.delete(refresh)));
   }
   return pending.get(refresh);
}

function authorize(config) {
   const { access_token } = store.state;
   const url = new URL(config.url, apiLink);
   if (!access_token || url.origin !== new URL(apiLink).origin ||
       !url.pathname.startsWith("/api/") ||
       (config.session && config.session !== currentSession())) {
      throw new Error("Solicitud privada no autorizada");
   }
   config.session = currentSession();
   config.headers.Authorization = `Bearer ${access_token}`;
   return config;
}
api.interceptors.request.use(authorize, (error) => { throw error; }, { synchronous: true });

api.interceptors.response.use((response) => {
   if (response.config.session !== currentSession()) {
      throw new Error("La sesión ha cambiado");
   }
   return response;
}, async (error) => {
   const config = error.config;
   if (!config || error.response?.status !== 401 || config.retried ||
       !config.session || config.session !== currentSession()) throw error;
   config.retried = true;
   try {
      const access = await renew(store.state.refresh_token);
      if (config.session !== currentSession()) throw error;
      store.commit("updateTokens", { access_token: access });
      return api(config);
   } catch (failure) {
      if (config.session === currentSession() && [400, 401, 403].includes(failure.response?.status)) {
         store.commit("clearSessionData");
      }
      throw failure;
   }
});

export default api;
