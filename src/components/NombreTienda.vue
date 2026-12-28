<template>
   <!-- La portada reutiliza la misma consulta. En contacto solo se inserta el nombre. -->
   <slot :nombre="identidad.nombre || 'nuestro concesionario'" :frase="identidad.frase_personal"
         :estilo="estilo">
      <span :style="estilo">{{ identidad.nombre || "nuestro concesionario" }}</span>
   </slot>
</template>

<script>
import axios from "axios";
import apiLink from "src/composable/apiLink";

export default {
   name: "NombreTienda",
   data: () => ({ identidad: { color: "#FFFFFF", fuente: "Arial" } }),
   computed: {
      estilo() {
         return { color: this.identidad.color, fontFamily: this.identidad.fuente };
      },
   },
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
