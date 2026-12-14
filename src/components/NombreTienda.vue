<template>
   <span :style="{ color: identidad.color, fontFamily: identidad.fuente }">
      {{ identidad.nombre || "nuestro concesionario" }}
   </span>
</template>

<script>
import axios from "axios";
import apiLink from "src/composable/apiLink";

export default {
   name: "NombreTienda",
   data: () => ({ identidad: { color: "#FFFFFF", fuente: "Arial" } }),
   async mounted() {
      try {
         const { data } = await axios.get(`${apiLink}api/identidad/`, {
            params: { tienda: this.$route.query.tienda },
         });
         this.identidad = data;
      } catch {
         // Si no hay una tienda seleccionada, se mantiene la marca de la plataforma.
      }
   },
};
</script>
