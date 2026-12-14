<template>
   <div class="fondos" role="group" aria-label="Fondo del escaparate">
      <button v-for="opcion in opciones" :key="opcion.valor" type="button"
              :aria-pressed="modelValue === opcion.valor"
              @click="$emit('update:modelValue', opcion.valor)">
         <img v-if="opcion.imagen" :src="opcion.imagen" alt="" />
         <q-icon v-else :name="opcion.icono" size="25px" />
         <span>{{ opcion.nombre }}</span>
         <q-icon v-if="modelValue === opcion.valor" name="check_circle" class="marca" size="19px" />
      </button>
   </div>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({ config: Object, modelValue: String, individual: Boolean });
defineEmits(["update:modelValue"]);

// Los fondos nuevos de la carpeta también se muestran aunque no tengan un título personalizado.
const nombres = {
   "empty-car-parking-lot.jpg": "Estudio gris",
   "emptyCarBuilding.jpg": "Aparcamiento",
   "new-car-repair-center-empty-interior.jpg": "Taller luminoso",
};
const opciones = computed(() => {
   const items = [];
   if (props.individual) items.push({ valor: "tienda", nombre: "De la tienda", icono: "storefront" });
   if (props.config.tiene_local) items.push({ valor: "local", nombre: "Mi local", icono: "home_work" });
   for (const valor of props.config.fondos) {
      items.push({ valor, imagen: "/fondos/" + encodeURIComponent(valor),
         nombre: nombres[valor] || valor.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ") });
   }
   if (props.config.fondos.length) items.push({ valor: "aleatorio", nombre: "Aleatorio", icono: "shuffle" });
   items.push({ valor: "transparente", nombre: "Transparente", icono: "texture" });
   return items;
});
</script>

<style scoped>
.fondos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(126px, 100%), 1fr)); gap: 10px; }
button { position: relative; display: grid; justify-items: center; grid-template-rows: 76px auto; align-items: center;
   background: #182531; border: 1px solid #43505f; color: #e6ecf2; border-radius: 10px; padding: 0; overflow: hidden; cursor: pointer; }
button[aria-pressed="true"] { border-color: #efcb7a; color: #efcb7a; box-shadow: 0 0 0 1px #efcb7a; }
img { width: 100%; height: 100%; object-fit: cover; }
span { padding: 8px 4px; font-size: 13px; overflow-wrap: anywhere; }
.marca { position: absolute; top: 5px; right: 5px; background: #111b26; border-radius: 50%; }
</style>
