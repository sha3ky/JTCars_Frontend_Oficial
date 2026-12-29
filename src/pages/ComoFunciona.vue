<template>
   <q-layout view="lHh Lpr lFf" class="guia">
      <HeaderLayout :is-authenticated="!!store.state.access_token" :usuario-logineado="store.state.name"
                    @login="acceso = true" @logout="salir" />
      <FooterLayout />
      <q-page-container>
         <q-page>
            <section class="portada">
               <div class="ancho">
                  <div class="etiqueta">JT Cars · Para concesionarios</div>
                  <h1>Tu concesionario,<br /><em>en línea.</em></h1>
                  <p>Publica tus coches, personaliza el catálogo y recibe las consultas de tus clientes desde un mismo lugar.</p>
                  <div class="acciones">
                     <q-btn no-caps unelevated class="dorado" label="Ver precios" icon-right="south"
                            @click="tarifas.scrollIntoView({ block: 'center' })" />
                     <!-- Hasta que haya vídeo, informamos de su estado sin abrir un enlace vacío. -->
                     <q-btn v-if="youtube" :href="youtube" target="_blank" rel="noopener noreferrer"
                            icon="play_circle_outline" no-caps outline label="Ver demo en YouTube" />
                     <span v-else class="video">
                        <q-icon name="play_circle_outline" size="24px" />
                        Demo en YouTube · Próximamente
                     </span>
                  </div>
               </div>
            </section>

            <div class="ancho contenido">
               <section aria-labelledby="pasos">
                  <h2 id="pasos">Cómo funciona</h2>
                  <ol>
                     <li v-for="(paso, i) in pasos" :key="paso.titulo">
                        <span class="numero" aria-hidden="true">0{{ i + 1 }}</span>
                        <div>
                           <h3>{{ paso.titulo }}</h3>
                           <p>{{ paso.texto }}</p>
                        </div>
                     </li>
                  </ol>
               </section>

               <section ref="tarifas" aria-labelledby="precios">
                  <h2 id="precios">Precios por concesionario</h2>
                  <p>La tarifa depende del orden de alta. El pago inicial se realiza una sola vez.</p>
                  <div class="tarifas">
                     <article v-for="tarifa in precios" :key="tarifa.nombre">
                        <div class="etiqueta">{{ tarifa.nombre }}</div>
                        <h3>{{ tarifa.destinatarios }}</h3>
                        <div class="importe">
                           <div><strong>{{ tarifa.alta }} €</strong>Pago inicial</div>
                           <span aria-hidden="true">+</span>
                           <div><strong>{{ tarifa.mes }} €</strong>Al mes</div>
                        </div>
                     </article>
                  </div>
                  <q-btn to="/home" no-caps flat class="catalogo" label="Explorar el catálogo" icon-right="east" />
               </section>
            </div>
         </q-page>
      </q-page-container>
      <LoginUser :loginUserDialog="acceso" @close-dialog-loginuser="acceso = false" />
   </q-layout>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import store from "src/store";
import HeaderLayout from "src/components/HeaderComponent.vue";
import FooterLayout from "src/layouts/Footer_Layout.vue";
import LoginUser from "src/components/loginUser.vue";

// El vídeo se abre en YouTube solo cuando el visitante pulsa el botón.
const youtube = "https://youtu.be/fouMEh4SHoI";
const acceso = ref(false);
const tarifas = ref(null);
const router = useRouter();

async function salir() {
   await store.dispatch("logout");
   router.push({ name: "principal-coches" });
}

const pasos = [
   { titulo: "Personaliza tu tienda", texto: "Elige el color, la tipografía y la frase que acompañará al nombre de tu concesionario." },
   { titulo: "Publica tus coches", texto: "Añade las fotos, el precio y los datos de cada vehículo. Cuando cambie el stock, actualízalo desde el garaje." },
   { titulo: "Recibe consultas", texto: "Comparte el enlace de tu catálogo. Los compradores pueden ver las fichas y escribirte desde el formulario de contacto." },
];

// Mostramos ambas condiciones de alta sin simular disponibilidad ni procesar cobros.
const precios = [
   { nombre: "Lanzamiento", destinatarios: "Los 10 primeros concesionarios", alta: "99", mes: "24,99" },
   { nombre: "Tarifa estándar", destinatarios: "Desde el concesionario número 11", alta: "199,99", mes: "29,99" },
];
</script>

<style scoped>
.guia { --oro: #efd184; background: #0e1620; color: #f7f8fa; }
.ancho { width: min(1120px, 90%); margin: auto; }
.portada {
   padding: clamp(42px, 5vw, 78px) 0;
   background: linear-gradient(90deg, #080f18 3%, #080f18ed 27%, #080f1826 88%),
               linear-gradient(0deg, #0e1620, transparent 38%), url("/backPrincipal.jpg") center 58% / cover;
}
.etiqueta { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: var(--oro); }
h1, h2, h3, p { margin: 0; letter-spacing: normal; }
h1 { margin: 18px 0; font: 500 clamp(40px, 5.3vw, 76px)/1.04 Georgia, serif; }
em, .numero, .catalogo { color: var(--oro); }
p { color: #bbc8d6; font-size: 16px; line-height: 1.6; }
.portada p { max-width: 485px; color: #edf2f7; font-size: 18px; }
.acciones, .video { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.acciones { margin-top: 28px; gap: 22px; }
.acciones .q-btn { border-radius: 9px; min-height: 46px; }
.dorado { color: #151d26; background: var(--oro); font-weight: 700; }
.video { color: #e0e6ec; }
.contenido { padding: 28px 0 46px; }
h2 { font: 400 clamp(29px, 3vw, 39px)/1.2 Georgia, serif; margin-bottom: 12px; }
ol, .tarifas { display: grid; gap: 24px; padding: 0; margin: 26px 0; list-style: none; }
ol { grid-template-columns: repeat(3, 1fr); margin-bottom: 54px; }
li { display: flex; gap: 16px; border-top: 1px solid #efd18455; padding-top: 20px; }
.numero { font: italic 28px/1 Georgia, serif; }
h3 { font-size: 19px; line-height: 1.35; font-weight: 600; margin-bottom: 8px; }
.tarifas { grid-template-columns: repeat(2, 1fr); }
article { background: #172330; border: 1px solid #394957; border-radius: 16px; padding: clamp(20px, 3vw, 34px); }
article:first-child { border-color: #dbb665; background: linear-gradient(125deg, #302c23, #18212b 90%); }
article:last-child .etiqueta { color: #b6cadd; }
article h3 { margin: 10px 0 24px; }
.importe { border-top: 1px solid #ffffff26; padding-top: 22px; display: flex; align-items: center; gap: 7%; color: #c1ccda; }
.importe span { font-size: 22px; }
strong { display: block; font-size: clamp(23px, 3vw, 38px); line-height: 1.3; color: white; white-space: nowrap; }
.catalogo { display: flex; width: fit-content; margin: auto; }
@media (max-width: 820px) {
   ol, .tarifas { grid-template-columns: 1fr; gap: 16px; }
   .portada { background-image: linear-gradient(90deg, #080f18fa, #080f188c), url("/backPrincipal.jpg"); }
   .portada p, p { font-size: 15px; }
   .importe { gap: 0; justify-content: space-between; }
}
</style>
