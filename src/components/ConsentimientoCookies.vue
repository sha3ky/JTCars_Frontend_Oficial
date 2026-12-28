<template>
   <!-- El acceso del pie permite retirar el permiso con la misma facilidad que darlo. -->
   <q-btn v-if="mostrarCookies" flat dense no-caps label="Cookies" class="q-ml-sm"
          @click="editar = true" />
   <q-dialog :model-value="mostrarCookies && (decision === null || editar)"
             position="bottom" :persistent="decision === null" @hide="editar = false">
      <q-card class="aviso text-white q-pa-lg" role="region" aria-label="Cookies de análisis">
         <h2 class="text-h6 q-ma-none">Cookies de análisis</h2>
         <p class="q-my-sm">
            JT Cars utiliza cookies opcionales de Google Analytics para estimar cuántas personas
            visitan la web y con qué frecuencia vuelven. Si aceptas, Google recibirá datos de
            la visita, del navegador y del dispositivo.
         </p>
         <p>
            Puedes seguir usando la web si rechazas. Recordaremos tu elección en este navegador
            durante 180 días. Puedes cambiarla en «Cookies», al pie de página.
            <a href="https://policies.google.com/technologies/partner-sites?hl=es"
               target="_blank" rel="noopener noreferrer">Cómo usa Google los datos</a>
         </p>
         <p v-if="decision !== null">Estado actual: {{ decision ? "aceptadas" : "rechazadas" }}.</p>
         <div class="row q-gutter-x-sm">
            <q-btn class="col" outline no-caps label="Rechazar" @click="guardar(false)" />
            <q-btn class="col" outline no-caps label="Aceptar" @click="guardar(true)" />
         </div>
      </q-card>
   </q-dialog>
</template>

<script setup>
import { ref } from "vue";
import { decision, elegir, mostrarCookies } from "src/boot/analytics";

const editar = ref(false);
function guardar(acepta) {
   elegir(acepta);
   editar.value = false;
}
</script>

<style scoped>
.aviso { width: 560px; max-width: 100%; background: #142231; border-radius: 16px 16px 0 0; }
.aviso a { color: #a7d6ff; }
</style>
