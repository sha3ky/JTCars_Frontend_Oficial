<template>
   <q-form v-if="config" class="estilo" @submit="guardar">
      <div>
         <h3>Fondo del escaparate</h3>
         <p>Solo para fotos recortadas. El modo aleatorio elige un fondo estable por vehículo.</p>
         <SelectorFondos v-model="config.fondo" :config="config" />
         <q-file v-model="archivo" accept="image/jpeg,image/png,image/webp" outlined dark dense
                 label="Foto de mi local · hasta 5 MB" clearable class="q-mt-md">
            <template #prepend><q-icon name="add_photo_alternate" /></template>
         </q-file>
         <p v-if="archivo">Al guardar se sustituirá la foto del local y se usará como fondo.</p>
         <h3>Nombre comercial</h3>
         <p>{{ config.nombre || "Pendiente de asignación por el administrador." }}</p>
         <!-- La frase se publica en la portada, sin modificar las fotografías. -->
         <q-input v-model="config.frase_personal" label="Frase personal (opcional)" dark outlined
                  autogrow maxlength="255" counter class="q-mb-md"
                  hint="Se muestra bajo el nombre en la portada. Déjala vacía para usar el texto original." />
         <div class="row q-col-gutter-sm">
            <q-input class="col-5" v-model="config.color" type="color" label="Color" dark outlined />
            <q-select class="col-7" v-model="config.fuente" label="Fuente" dark outlined
                      :options="['Arial', 'Georgia', 'Verdana', 'Trebuchet MS']" />
         </div>
      </div>
      <div>
         <h3>Vista previa</h3>
         <div class="muestra">
            <img v-if="localUrl" :src="localUrl" alt="Foto del local" />
            <VistaEscena v-else :ajustes="{ fondo: config.fondo, mostrar_nombre: false }" :version="version" />
            <strong v-if="config.nombre && (localUrl || config.fondo !== 'transparente')"
                    :style="{ color: config.color, fontFamily: config.fuente }">{{ config.nombre }}</strong>
         </div>
         <p v-if="config.frase_personal?.trim()" class="text-center frase"
            :style="{ color: config.color, fontFamily: config.fuente }">{{ config.frase_personal }}</p>
         <p>El fondo, el color y la fuente se pueden cambiar sin gastar créditos.</p>
         <q-btn type="submit" :loading="guardando" label="Guardar estilo" color="primary" no-caps />
         <q-btn :to="{ name: 'principal-coches', query: { tienda: config.slug } }"
                flat label="Ver mi catálogo" no-caps />
      </div>
   </q-form>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useQuasar } from "quasar";
import api from "src/composable/privateApi";
import apiLink from "src/composable/apiLink";
import SelectorFondos from "./SelectorFondos.vue";
import VistaEscena from "./VistaEscena.vue";

const $q = useQuasar();
const config = ref(null);
const archivo = ref(null);
const localUrl = ref("");
const version = ref(0);
const guardando = ref(false);
const url = `${apiLink}api/configuracion/`;

// Mostrar la foto propia antes de publicarla sin subirla hasta pulsar Guardar.
watch(archivo, (file, previo, limpiar) => {
   localUrl.value = "";
   if (!file) return;
   if (file.size > 5 * 1024 * 1024) {
      archivo.value = null;
      $q.notify({ type: "negative", message: "El archivo supera los 5 MB." });
      return;
   }
   const temporal = URL.createObjectURL(file);
   localUrl.value = temporal;
   limpiar(() => URL.revokeObjectURL(temporal));
});

onMounted(async () => {
   try {
      config.value = (await api.get(url)).data;
   } catch {
      $q.notify({ type: "negative", message: "No se pudo cargar el estilo de la tienda." });
   }
});

async function guardar() {
   guardando.value = true;
   try {
      const { color, fuente, fondo, frase_personal = "" } = config.value;
      if (archivo.value) {
         const form = new FormData();
         form.append("local", archivo.value);
         form.append("color", color);
         form.append("fuente", fuente);
         form.append("frase_personal", frase_personal);
         config.value = (await api.post(`${apiLink}api/escaparate/local/`, form)).data;
         archivo.value = null;
      } else {
         config.value = (await api.patch(url, { color, fuente, fondo, frase_personal })).data;
      }
      version.value++;
      $q.notify({ type: "positive", message: "Estilo guardado." });
   } catch {
      $q.notify({ type: "negative", message: "No se pudo guardar el estilo. Revisa la imagen y los ajustes." });
   } finally {
      guardando.value = false;
   }
}
</script>

<style scoped>
.estilo { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; }
h3 { font: 23px Georgia, serif; color: #efd184; margin: 16px 0; }
p { color: #bac9d7; margin: 14px 0; }
.frase { overflow-wrap: anywhere; }
.muestra { container-type: inline-size; position: relative; overflow: hidden; border-radius: 10px; }
.muestra img { display: block; width: 100%; aspect-ratio: 16/9; object-fit: cover; }
.muestra strong { position: absolute; top: 9%; width: 100%; text-align: center; font-size: 5.7cqw; text-shadow: 0 2px 6px #000; overflow-wrap: anywhere; }
@media (max-width: 860px) { .estilo { grid-template-columns: minmax(0, 1fr); gap: 0; } }
</style>
