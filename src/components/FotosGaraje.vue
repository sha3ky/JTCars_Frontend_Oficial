<template>
   <div class="gallery">
      <q-carousel v-if="photos.length" v-model="index" animated swipeable
                  :arrows="photos.length > 1" height="100%" class="bg-transparent"
                  :aria-label="'Fotografías de ' + title">
         <q-carousel-slide v-for="(photo, i) in photos" :key="photo" :name="i" class="q-pa-none">
            <q-img :src="photo" :alt="title + ', foto ' + (i + 1)" fit="contain" class="full-height">
               <template #error><div class="absolute-full flex flex-center">Foto no disponible</div></template>
            </q-img>
         </q-carousel-slide>
      </q-carousel>
      <div v-else class="missing">
         <q-icon name="no_photography" size="32px" /> Sin fotos
      </div>
      <span v-if="promotion" class="promotion">{{ promotion }}</span>
      <span v-if="photos.length" class="counter">
         <q-icon name="photo_camera" size="15px" /> {{ index + 1 }} / {{ photos.length }}
      </span>
   </div>
</template>

<script setup>
import { ref, watch } from "vue";
const props = defineProps({
   photos: { type: Array, required: true },
   title: { type: String, required: true },
   promotion: String,
});
const index = ref(0);
watch(() => props.photos.join("|"), () => { index.value = 0; });
</script>

<style scoped>
.gallery {
   position: relative;
   aspect-ratio: 16/9;
   background: radial-gradient(ellipse at center, #465b70, #1d2c3b);
}
.gallery :deep(.q-carousel) { position: absolute; inset: 0; }
.gallery :deep(.q-carousel__arrow .q-btn) {
   background: #07101bb5;
   width: 40px;
   height: 40px;
   min-width: 40px;
   min-height: 40px;
}
.missing { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 6px; color: #ccd6e2; }
.counter, .promotion {
   position: absolute;
   display: inline-flex;
   align-items: center;
   gap: 6px;
   padding: 5px 10px;
   border-radius: 20px;
   pointer-events: none;
   font-size: 12px;
   font-weight: 600;
}
.counter { right: 12px; bottom: 12px; background: #08111dd9; color: white; }
.promotion { top: 12px; left: 12px; max-width: 90%; background: #f1d48b; color: #1b2533; overflow-wrap: anywhere; }
</style>
