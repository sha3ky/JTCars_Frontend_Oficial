<template>
   <div class="inventario">
      <div v-if="error" class="empty" role="alert">
         <q-icon name="cloud_off" size="44px" />
         <p>No se pudo cargar el garaje</p>
         <q-btn outline no-caps label="Reintentar" icon="refresh" @click="$emit('reintentar')" />
      </div>
      <div v-else-if="!coches.length" class="empty welcome">
         <div class="garage-icon"><q-icon name="directions_car" size="56px" /></div>
         <p>Tu garaje está vacío</p>
         <span>Añade tu primer coche con sus fotos, precio y características.</span>
         <q-btn class="gold" no-caps unelevated icon="add" label="Añadir mi primer coche"
                @click="$emit('nuevo')" />
      </div>
      <template v-else>
         <div class="toolbar">
            <q-input v-model="search" outlined dense dark clearable
                     placeholder="Marca, modelo o matrícula" aria-label="Buscar coche">
               <template #prepend><q-icon name="search" /></template>
            </q-input>
            <q-btn class="gold" no-caps unelevated icon="add" aria-label="Añadir coche"
                   :label="$q.screen.xs ? undefined : 'Añadir coche'" @click="$emit('nuevo')" />
         </div>
         <div class="controls">
            <span class="count" aria-live="polite">{{ filtered.length }} {{ filtered.length === 1 ? 'vehículo' : 'vehículos' }}</span>
            <q-btn flat no-caps dense class="sort" icon="sort" aria-label="Ordenar vehículos"
                   :label="selectedOrder.label">
               <q-menu dark>
                  <q-list>
                     <q-item v-for="option in orders" :key="option.label" v-close-popup clickable
                             :active="option === selectedOrder" @click="sortBy(option)">
                        <q-item-section>{{ option.label }}</q-item-section>
                     </q-item>
                  </q-list>
               </q-menu>
            </q-btn>
            <q-btn flat dense class="mode" :icon="cards ? 'view_list' : 'grid_view'"
                   :aria-label="cards ? 'Ver lista' : 'Ver tarjetas'" @click="cards = !cards">
               <q-tooltip>{{ cards ? 'Ver lista' : 'Ver tarjetas' }}</q-tooltip>
            </q-btn>
         </div>
         <div v-if="!filtered.length" class="empty">
            <q-icon name="search_off" size="42px" />
            <p>No hay coincidencias</p>
            <q-btn flat no-caps label="Borrar búsqueda" @click="search = ''" />
         </div>
         <q-table v-else v-model:pagination="pagination" row-key="id"
               :rows="filtered" :columns="columns" :grid="cards || $q.screen.lt.md"
               :class="{ compact: !cards && $q.screen.lt.md }"
               :rows-per-page-options="[6, 12, 24]" rows-per-page-label="Por página"
               :hide-bottom="filtered.length <= 6" dark flat
               @row-click="(_, row) => $emit('editar', row)">
         <template #body-cell-vehiculo="props">
            <q-td :props="props">
               <div class="vehicle">
                  <q-img v-if="props.row.photo" :src="props.row.photo" class="thumb" fit="contain" />
                  <div v-else class="thumb fallback"><q-icon name="directions_car" size="26px" /></div>
                  <div><strong>{{ props.row.title }}</strong><small>{{ props.row.matricula || 'Sin matrícula' }}</small></div>
               </div>
            </q-td>
         </template>
         <template #body-cell-acciones="props">
            <q-td :props="props">
               <q-btn round flat icon="edit" :aria-label="'Editar ' + props.row.title"
                      @click.stop="$emit('editar', props.row)" />
               <q-btn round flat class="danger" icon="delete_outline" :aria-label="'Eliminar ' + props.row.title"
                      @click.stop="$emit('eliminar', props.row)" />
            </q-td>
         </template>
         <template #item="{ row }">
            <article v-if="!cards" :key="row.id" class="compact-row">
               <button type="button" class="quick-edit" :aria-label="'Editar ' + row.title"
                       @click="$emit('editar', row)">
                  <q-img v-if="row.photo" :src="row.photo" fit="contain" class="thumb" />
                  <span v-else class="thumb fallback"><q-icon name="directions_car" size="28px" /></span>
                  <span class="summary">
                     <strong>{{ row.title }}</strong>
                     <small>{{ row.matricula || 'Sin matrícula' }}</small>
                     <span class="price">{{ price(row.precio) }}</span>
                     <small>{{ distance(row.km) }}</small>
                  </span>
                  <q-icon name="edit" size="18px" />
               </button>
               <q-btn flat round class="danger" icon="delete_outline" :aria-label="'Eliminar ' + row.title"
                      @click="$emit('eliminar', row)" />
            </article>
            <article v-else :key="'card-' + row.id" class="car">
               <FotosGaraje :photos="row.photos" :title="row.title" :promotion="row.promocion" />
               <div class="details">
                  <div class="heading">
                     <strong>{{ row.title }}</strong>
                     <span class="price">{{ price(row.precio) }}</span>
                  </div>
                  <small>{{ row.matricula || 'Sin matrícula' }}</small>
                  <div class="specs">
                     <span><q-icon name="calendar_today" /> {{ row.ano || 'Sin año' }}</span>
                     <span><q-icon name="speed" /> {{ distance(row.km) }}</span>
                     <span><q-icon name="local_gas_station" /> {{ row.combustible || 'Sin combustible indicado' }}</span>
                  </div>
                  <div class="actions">
                     <q-btn no-caps outline icon="edit" label="Editar" @click="$emit('editar', row)" />
                     <q-btn flat class="danger" icon="delete_outline" :aria-label="'Eliminar ' + row.title"
                            @click="$emit('eliminar', row)" />
                  </div>
               </div>
            </article>
         </template>
      </q-table>
      </template>
   </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useQuasar } from "quasar";
import FotosGaraje from "./FotosGaraje.vue";
import apiLink from "src/composable/apiLink";

const props = defineProps({ error: Boolean, coches: { type: Array, required: true } });
defineEmits(["nuevo", "editar", "eliminar", "reintentar"]);
const $q = useQuasar();
const cards = ref($q.screen.lt.md);
watch(() => $q.screen.lt.md, small => { cards.value = small; });
const pagination = ref({ page: 1, rowsPerPage: 12 });
const search = ref("");
const orders = [
   { label: "Orden inicial", field: null, descending: false },
   { label: "Precio ↑", field: "precio", descending: false },
   { label: "Precio ↓", field: "precio", descending: true },
   { label: "Menos km", field: "km", descending: false },
   { label: "Más nuevos", field: "ano", descending: true },
   { label: "Marca A–Z", field: "vehiculo", descending: false },
];
const selectedOrder = computed(() => {
   const { sortBy, descending } = pagination.value;
   if (!sortBy) return orders[0];
   return orders.find(order => order.field === sortBy && order.descending === descending)
      || { label: "Ordenar" };
});
function sortBy(option) {
   pagination.value = { ...pagination.value, page: 1, sortBy: option.field, descending: option.descending };
}
const number = new Intl.NumberFormat("es-ES", { useGrouping: true });
const price = value => value == null ? "Sin precio" : number.format(value) + " €";
const distance = value => value == null ? "Sin kilometraje" : number.format(value) + " km";
const columns = [
   { name: "vehiculo", label: "Vehículo", field: "title", align: "left", sortable: true },
   { name: "ano", label: "Año", field: "ano", sortable: true },
   { name: "km", label: "Kilómetros", field: "km", format: distance, sortable: true },
   { name: "combustible", label: "Combustible", field: "combustible", sortable: true },
   { name: "precio", label: "Precio", field: "precio", format: price, sortable: true },
   { name: "acciones", label: "Acciones", field: "id" },
];
const normalize = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const vehicles = computed(() => props.coches.map(car => {
   const title = [car.marca, car.modelo].filter(Boolean).join(" ") || "Sin marca ni modelo";
   const photos = Array.from({ length: 8 }, (_, i) => car["imagen" + (i + 1)]).filter(Boolean)
      .map(image => new URL(image, apiLink).href);
   return { ...car, title, photos, photo: photos[0] };
}));
const filtered = computed(() => {
   const terms = normalize(search.value || "").trim().split(/\s+/);
   return vehicles.value.filter(car => {
      const text = normalize([car.title, car.matricula, car.matricula?.replace(/[-\s]/g, ""), car.combustible, car.ano, car.tipo, car.promocion,
         car.km, car.precio, car.etiqueta, car.colorBanner].join(" "));
      return terms.every(term => text.includes(term));
   });
});
watch(search, () => { pagination.value.page = 1; });
watch(() => filtered.value.length, count => {
   const last = Math.max(1, Math.ceil(count / pagination.value.rowsPerPage));
   pagination.value.page = Math.min(last, pagination.value.page);
});
</script>

<style scoped>
.inventario { color: #ecf1f5; }
.toolbar, .actions, .vehicle, .heading, .specs { display: flex; align-items: center; gap: 12px; }
.toolbar { justify-content: space-between; }
.toolbar .q-field { width: min(390px, 60%); }
.gold { background: #e6c877; color: #111b26; font-weight: 650; }
.gold, .actions .q-btn { min-height: 44px; border-radius: 9px; }
.count { margin-right: auto; font-size: 13px; color: #bbc7d1; }
.empty { padding: 48px 12px; text-align: center; color: #b7c5d0; }
.empty p { font: 24px Georgia, serif; margin: 14px 0 8px; color: #f5e6a8; }
.empty .q-icon, .actions { color: #e6c877; }
:deep(.q-table__container) { background: transparent; }
:deep(.q-table__grid-content) { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; }
:deep(.q-table__bottom) { padding: 14px 0; color: #ccd6de; }
:deep(.q-table th) { color: #e6c877; background: #101923; }
:deep(.q-table tbody tr) { cursor: pointer; }
:deep(.q-table td) { padding: 10px 12px; }
.thumb { width: 84px; height: 54px; flex: none; border-radius: 7px; background: #233346; }
.vehicle strong { white-space: normal; overflow-wrap: anywhere; }
small { display: block; font-size: 12px; letter-spacing: 1px; margin-top: 4px; color: #abbac9; }
.car { overflow: hidden; border-radius: 14px; background: #182431; border: 1px solid #334456; }
.fallback { display: flex; align-items: center; justify-content: center; flex-direction: column; color: #bcc9d5; }
.details { padding: 16px; }
.heading { justify-content: space-between; flex-wrap: wrap; font-size: 18px; gap: 6px; overflow-wrap: anywhere; }
.price { color: #f5d986; font-weight: 600; white-space: nowrap; }
.specs { flex-wrap: wrap; margin: 16px 0; gap: 6px 12px; color: #d3dee6; font-size: 13px; }
.actions { border-top: 1px solid #354354; padding-top: 12px; }
.actions .q-btn:first-child { flex: 1; }
.danger { color: #ff9999; }
.actions .danger { background: #ff777714; }
@media (max-width: 599px) {
   .toolbar .gold { width: 44px; padding: 0; flex: none; }
   .toolbar .q-field { min-width: 0; flex: 1; }
   :deep(.q-table__grid-content) { grid-template-columns: minmax(0,1fr); }
   :deep(.q-table__bottom) { justify-content: center; }
}

.toolbar :deep(.q-field__control) { border-radius: 9px; min-height: 44px; }
.controls, .compact-row, .quick-edit { display: flex; align-items: center; }
.controls { gap: 8px; padding: 10px 0; }
.controls .q-btn { min-height: 44px; font-size: 13px; }
.mode { width: 44px; color: #f3d288; background: #ffffff08; border-radius: 10px; }
.compact :deep(.q-table__grid-content) { display: block; }
.compact-row { padding: 12px 0; border-top: 1px solid #ffffff20; }
.quick-edit { flex: 1; min-width: 0; padding: 0; gap: 10px; color: inherit; background: none; border: 0; text-align: left; cursor: pointer; }
.quick-edit .thumb { width: clamp(68px, 22vw, 124px); height: 76px; }
.summary { flex: 1; overflow-wrap: anywhere; min-width: 0; }
.summary .price { display: inline-block; margin: 4px 8px 0 0; }
.summary small:last-child { display: inline-block; letter-spacing: 0; }
.car { display: flex; flex-direction: column; }
.details { display: flex; flex-direction: column; flex: 1; }
.actions { margin-top: auto; }
.specs .q-icon { color: #c6ad76; font-size: 16px; }
.price, .inventario :deep(td) { font-variant-numeric: tabular-nums; }
.inventario :deep(td:nth-child(5)) { color: #f5d986; font-weight: 600; font-size: 15px; }
.inventario :deep(tbody tr:hover) { background: #e6c8770a; }
.welcome { display: grid; justify-items: center; background: radial-gradient(ellipse at top, #32435566, transparent 70%); border: 1px dashed #e6c87744; border-radius: 14px; }
.welcome span { max-width: 300px; line-height: 1.6; }
.welcome .gold { margin-top: 24px; }
.garage-icon { display: grid; place-items: center; width: 94px; height: 94px; border: 1px solid #e6c87755; border-radius: 50%; background: #e6c8770c; }
@media (min-width: 1024px) {
   :deep(.q-table__grid-content) { grid-template-columns: repeat(3, minmax(0,1fr)); }
}
@media (max-width: 359px) {
   .count, .controls .q-btn { font-size: 12px; }
   .controls { gap: 2px; }
   .details { padding: 12px; }
}
</style>
