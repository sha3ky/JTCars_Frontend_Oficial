<template>
   <section class="recortes" aria-label="Eliminación de fondo">
      <div class="cabecera">
         <q-toggle v-model="activo" label="Quitar fondo con IA" color="amber"
                   :disable="ocupado" @update:model-value="cambiarModo" />
         <span class="prueba">Prueba · Sin cobros reales</span>
      </div>
      <template v-if="activo">
         <div v-if="tarifa" class="saldo">
            <span>{{ euros(tarifa.centimos) }} por foto · 1 crédito</span>
            <strong>{{ tarifa.creditos }} créditos disponibles</strong>
         </div>
         <q-btn v-else flat no-caps label="Consultar saldo" icon="refresh" @click="consultar" />
         <p>{{ fotos.length ? "Selecciona las fotos a las que quieres quitar el fondo." : "Añade una foto para empezar." }}</p>
      </template>

      <!-- El tablero gris solo sirve de referencia visual. No se graba en el WebP. -->
      <div v-if="fotos.length" class="cuadricula">
         <div v-for="(foto, i) in fotos" :key="foto.imagenNum" class="miniatura">
            <!-- Los recortes guardados ya llegan compuestos desde el catálogo. -->
            <VistaEscena v-if="foto.aplicar && (!foto.guardada || foto.modificada)"
                         :recorte="foto.recorte.id" :ajustes="foto.escena" />
            <q-img v-else :src="foto.ruta" :alt="'Foto ' + (i + 1)"
                   fit="contain" class="tablero" :ratio="16/9" />
            <q-btn v-if="foto.aplicar" flat no-caps icon="wallpaper" label="Fondo"
                   color="amber" class="full-width" :disable="ocupado" @click="abrirEscena(foto)" />
            <template v-if="activo">
               <q-checkbox v-if="!foto.recorte" :model-value="seleccion.includes(foto)"
                           :label="'Foto ' + (i + 1)" color="amber" dark :disable="ocupado"
                           @update:model-value="seleccionar(foto, $event)" />
               <q-toggle v-else-if="!foto.guardada" :model-value="foto.aplicar" label="Usar recorte" color="amber"
                         :disable="ocupado" @update:model-value="aplicar(foto, $event)" />
            </template>
            <div class="acciones">
               <q-btn v-if="foto.recorte" flat round icon="download" aria-label="Descargar original"
                      :disable="ocupado" @click="descargar(foto.recorte.id)">
                  <q-tooltip>Descargar original</q-tooltip>
               </q-btn>
               <q-btn flat round icon="edit" aria-label="Cambiar foto" :disable="ocupado" @click="editar(foto)" />
               <q-btn flat round icon="delete_outline" aria-label="Eliminar foto" color="red-3"
                      :disable="ocupado" @click="eliminar(foto)" />
            </div>
         </div>
      </div>

      <div v-if="activo && tarifa && fotos.length" class="resumen">
         <div class="saldo">
            <span>{{ pendientes.length }} seleccionadas</span>
            <strong>Máximo {{ euros(pendientes.length * tarifa.centimos) }}</strong>
         </div>
         <p>Solo gastas créditos al procesar con éxito. Repetir la misma foto es gratis.
            Cancelar la edición no devuelve los créditos consumidos.</p>
         <q-btn class="procesar" no-caps unelevated icon="auto_fix_high"
                :label="ocupado ? progreso : 'Procesar selección'" :disable="ocupado || !pendientes.length"
                @click="confirmar" />
         <div v-if="mensaje" role="status" class="resultado">{{ mensaje }}</div>
      </div>
      <q-dialog v-model="editor" :maximized="$q.screen.xs">
         <q-card v-if="elegida" dark class="editor-escena">
            <q-card-section class="row items-center">
               <strong class="text-h6">Fondo de la foto</strong>
               <q-space />
               <q-btn flat round icon="close" aria-label="Cerrar" v-close-popup />
            </q-card-section>
            <q-card-section class="q-pt-none">
               <VistaEscena :recorte="elegida.recorte.id" :ajustes="borrador" />
               <p>Solo cambia esta foto. No se consumen créditos.</p>
               <SelectorFondos v-model="borrador.fondo" :config="config" individual />
               <template v-if="borrador.fondo !== 'transparente'">
                  <q-toggle v-model="borrador.mostrar_nombre" color="amber"
                            :label="config.nombre ? 'Mostrar ' + config.nombre : 'Nombre pendiente de asignación'"
                            :disable="!config.nombre" />
                  <div>Tamaño del vehículo · {{ borrador.escala }} %</div>
                  <q-slider v-model="borrador.escala" :min="50" :max="115" color="amber" aria-label="Tamaño" />
                  <div>Posición vertical · {{ borrador.altura }} %</div>
                  <q-slider v-model="borrador.altura" :min="65" :max="98" color="amber" aria-label="Posición vertical" />
               </template>
            </q-card-section>
            <q-card-actions align="right" class="pie">
               <q-btn flat no-caps label="Cancelar" v-close-popup />
               <q-btn no-caps color="amber" text-color="black" label="Aplicar a esta foto" @click="aceptarEscena" />
            </q-card-actions>
         </q-card>
      </q-dialog>
   </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { useQuasar } from "quasar";
import SelectorFondos from "./SelectorFondos.vue";
import VistaEscena from "./VistaEscena.vue";
import api from "src/composable/privateApi";
import apiLink from "src/composable/apiLink";

const props = defineProps({ fotos: { type: Array, required: true }, mediaId: Number });
const emit = defineEmits(["cambiar", "editar", "eliminar", "ocupado"]);
const $q = useQuasar();
const activo = ref(false);
const editor = ref(false);
const elegida = ref(null);
const borrador = ref(null);
const config = ref(null);

// Mantener el mismo sorteo para todas las fotos del vehículo, incluidas las nuevas.
const semilla = props.fotos.find(f => f.escena)?.escena.semilla ?? Math.floor(Math.random() * 2147483647);
function escenaInicial() {
   return { fondo: "tienda", mostrar_nombre: true, escala: 90, altura: 91, semilla };
}

async function abrirEscena(foto) {
   try {
      config.value = (await api.get(`${apiLink}api/configuracion/`)).data;
      elegida.value = foto;
      borrador.value = { ...foto.escena };
      editor.value = true;
   } catch {
      $q.notify({ type: "negative", message: "No se pudieron cargar los fondos." });
   }
}

function aceptarEscena() {
   // Cancelar el diálogo no altera las preferencias que ya estaban guardadas.
   emit("cambiar", elegida.value, { escena: { ...borrador.value }, modificada: true });
   editor.value = false;
}
const ocupado = ref(false);
const tarifa = ref(null);
const seleccion = ref([]);
const progreso = ref("");
const mensaje = ref("");
const url = `${apiLink}api/recortes/`;
const moneda = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const euros = centimos => moneda.format(centimos / 100);

// La selección se vincula al objeto y no al hueco: sustituir una foto invalida su selección.
const pendientes = computed(() => props.fotos.filter(f => seleccion.value.includes(f) && !f.recorte));
function seleccionar(foto, incluir) {
   seleccion.value = seleccion.value.filter(f => f !== foto);
   if (incluir) seleccion.value.push(foto);
   mensaje.value = "";
}
function editar(foto) { emit("editar", foto); }
function eliminar(foto) { emit("eliminar", foto); }
function aplicar(foto, valor) {
   emit("cambiar", foto, { aplicar: valor });
}

async function consultar() {
   try {
      const { data } = await api.get(url);
      if (data.modo !== "prueba") throw new Error();
      tarifa.value = data;
   } catch {
      tarifa.value = null;
      $q.notify({ type: "negative", message: "No se pudo consultar el saldo de prueba." });
   }
}

function cambiarModo(valor) {
   seleccion.value = [];
   mensaje.value = "";
   if (valor) consultar();
   // Desactivar vuelve a mostrar los originales sin perder los recortes ya pagados.
   else props.fotos.forEach(f => { if (f.aplicar && !f.guardada) aplicar(f, false); });
}

function confirmar() {
   const maximo = euros(pendientes.value.length * tarifa.value.centimos);
   $q.dialog({
      title: "Confirmar prueba",
      message: `Procesar ${pendientes.value.length} foto(s) por un máximo simulado de ${maximo}. No se cargará dinero. Si se agota el saldo, las fotos restantes conservarán su fondo.`,
      ok: { label: "Procesar", color: "primary" },
      cancel: { label: "Cancelar", flat: true },
   }).onOk(procesar);
}

async function procesar() {
   if (ocupado.value) return;
   const lote = [...pendientes.value];
   const centimos = tarifa.value.centimos;
   let consumidos = 0;
   let completadas = 0;
   let aviso = "";
   ocupado.value = true;
   emit("ocupado", true);
   mensaje.value = "";
   try {
      // De una en una para no saturar el servidor. El saldo válido lo devuelve Django.
      for (const [i, foto] of lote.entries()) {
         progreso.value = `Procesando ${i + 1} de ${lote.length}…`;
         const form = new FormData();
         form.append("confirmar", "prueba");
         form.append("centimos", centimos);
         if (foto.esNueva) form.append("foto", foto.archivo);
         else {
            form.append("id", props.mediaId);
            form.append("campo", foto.imagenNum);
         }
         try {
            const { data } = await api.post(url, form);
            tarifa.value = { ...tarifa.value, creditos: data.creditos };
            consumidos += data.consumidos;
            completadas++;
            emit("cambiar", foto, { aplicar: true, escena: escenaInicial(), recorte: {
               id: data.id, url: "data:image/webp;base64," + data.webp,
            } });
         } catch (error) {
            const detalle = error.response?.data;
            aviso = detalle?.detail || detalle?.[0] || "No se pudo confirmar el resultado. Puedes reintentarlo.";
            if (error.response?.status !== 400) break;
         }
      }
      mensaje.value = `${completadas} de ${lote.length} listas · ${consumidos} créditos usados. ${aviso}`;
      if (aviso) await consultar();
   } finally {
      ocupado.value = false;
      emit("ocupado", false);
   }
}

// El original se descarga autenticado y nunca se publica su dirección en el catálogo.
async function descargar(id) {
   try {
      const response = await api.get(`${url}${id}/original/`, { responseType: "blob" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(response.data);
      link.download = response.headers["content-disposition"]?.match(/original\.\w+/)?.[0] || "original";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
   } catch {
      $q.notify({ message: "No se pudo descargar el original.", type: "negative" });
   }
}
</script>

<style scoped>
.editor-escena { width: 580px; max-width: 100%; background: #101923; }
.pie { position: sticky; bottom: 0; background: #101923; padding-bottom: max(12px, env(safe-area-inset-bottom)); }

.recortes { margin-top: 16px; padding: 14px; border: 1px solid #e6c87740; border-radius: 12px; background: #101923; }
.cabecera, .saldo, .acciones { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
.prueba { color: #f5d986; background: #e6c87712; padding: 5px 9px; border-radius: 12px; font-size: 12px; }
.saldo { margin-top: 12px; font-size: 14px; }
.saldo strong, .acciones { color: #e6c877; }
p { color: #c1ccda; font-size: 13px; margin: 8px 0 12px; }
.cuadricula { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(150px,100%), 1fr)); gap: 10px; margin-top: 12px; }
.miniatura { overflow: hidden; border-radius: 10px; background: #1c2a39; }
.tablero { background: repeating-conic-gradient(#cfd5dc 0 25%, #f5f7fa 0 50%) 0 0/24px 24px; max-height: 250px; }
.acciones { justify-content: center; gap: 0; }
.acciones .q-btn { min-height: 44px; min-width: 44px; }
.procesar { background: #e6c877; color: #101923; width: 100%; min-height: 44px; }
.resultado { margin-top: 12px; color: #fff; }
@media (max-width: 599px) {
   .recortes { padding: 10px; }
   .cuadricula { grid-template-columns: repeat(2, minmax(0, 1fr)); }
   .miniatura:only-child { grid-column: 1/-1; }
}
</style>
