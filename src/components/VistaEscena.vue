<template>
   <div class="escena">
      <img v-if="src" :src="src" alt="Vista previa del escaparate" />
      <q-spinner v-if="cargando" class="absolute-center" size="24px" color="amber" />
      <span v-else-if="error">Vista previa no disponible</span>
   </div>
</template>

<script setup>
import { ref, watch } from "vue";
import api from "src/composable/privateApi";
import apiLink from "src/composable/apiLink";

const props = defineProps({ recorte: Number, ajustes: Object, version: Number });
const src = ref("");
const cargando = ref(false);
const error = ref(false);

// Agrupar cambios del deslizador y descartar respuestas de ajustes anteriores.
// La vista previa nunca llama al servicio de IA ni modifica el saldo.
watch(() => [props.recorte, props.ajustes, props.version], (_, anterior, alLimpiar) => {
   let vigente = true;
   cargando.value = true;
   error.value = false;
   const timer = setTimeout(async () => {
      try {
         const { data } = await api.post(`${apiLink}api/escaparate/previa/`, {
            ...props.ajustes, id: props.recorte,
         });
         if (vigente) src.value = data.webp ? "data:image/webp;base64," + data.webp : "";
      } catch {
         if (vigente) { src.value = ""; error.value = true; }
      } finally {
         if (vigente) cargando.value = false;
      }
   }, 180);
   alLimpiar(() => { vigente = false; clearTimeout(timer); });
}, { deep: true, immediate: true });
</script>

<style scoped>
.escena { position: relative; overflow: hidden; border-radius: 10px; display: grid; place-items: center;
   aspect-ratio: 16/9; width: 100%; background: repeating-conic-gradient(#cfd5dc 0 25%, #f5f7fa 0 50%) 0 0/24px 24px; }
img { position: absolute; width: 100%; height: 100%; object-fit: contain; }
span { background: #101923; color: white; font-size: 12px; padding: 5px; }
</style>
