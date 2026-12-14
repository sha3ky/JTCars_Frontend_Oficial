<template>
   <q-layout view="lHh Lpr lFf" v-if="isAuthenticated()">
      <HeaderLayout
         :is-authenticated="isAuthenticated()"
         :usuario-logineado="usuarioLogineado"
         @login="loginearUsuario"
         @logout="logOut"
      />
      <Footer_Layout />

      <q-page-container>
         <div class="admin-page">
            <!-- ✨ Glow radial superior -->
            <div class="admin-page__glow" aria-hidden="true"></div>

            <!-- CABECERA -->
            <header class="admin-hero">
               <div class="admin-hero__eyebrow">
                  <span class="luxe-dot"></span>
                  <span>Panel de administración</span>
                  <span class="luxe-dot"></span>
               </div>
               <h1 class="admin-hero__title">Mi <em>Garaje</em></h1>
            </header>

            <!-- TARJETA PRINCIPAL -->
            <section class="luxe-card admin-card">
               <div class="luxe-card__glow" aria-hidden="true"></div>
               <div class="luxe-card__top-line" aria-hidden="true"></div>

               <q-tabs
                  v-model="tab"
                  dense
                  class="luxe-tabs"
                  active-color="primary"
                  indicator-color="primary"
                  align="justify"
                  narrow-indicator
               >
                  <q-tab name="coches" label="Garaje" class="luxe-tab" />
                  <q-tab name="personas" label="Interesados" class="luxe-tab" />
                  <q-tab name="estilo" label="Estilo" class="luxe-tab" />
               </q-tabs>

               <div class="luxe-tab-separator" aria-hidden="true"></div>

               <q-tab-panels v-model="tab" animated class="luxe-panels">
                  <!-- ============================================================
                       PANEL: COCHES
                       ============================================================ -->
                  <q-tab-panel name="coches" class="luxe-panel">
                     <InventarioGaraje
                        :coches="rowsCoches"
                        :error="garageError"
                        @reintentar="reloadData"
                        @nuevo="resetDataCar"
                        @editar="abrirEditar"
                        @eliminar="confirmDeleteCar"
                     />
                  </q-tab-panel>

                  <!-- ============================================================
                       PANEL: PERSONAS
                       ============================================================ -->
                  <q-tab-panel name="personas" class="luxe-panel">
                     <div class="luxe-panel__actions">
                        <h3 class="luxe-subtitle">Interesados</h3>
                     </div>

                     <div class="luxe-table-wrapper">
                        <q-table
                           title="Personas"
                           :rows="rowsPersonas"
                           :columns="columnsPersonas"
                           row-key="email"
                           dense
                           :rows-per-page="10"
                           :filter="filterPersonas"
                           @row-click="handlePersonRowClick"
                           class="luxe-table"
                           flat
                           bordered
                        >
                           <template v-slot:top-right>
                              <q-input
                                 borderless
                                 dense
                                 debounce="300"
                                 v-model="filterPersonas"
                                 placeholder="Buscar"
                                 class="luxe-search"
                              >
                                 <template v-slot:append>
                                    <q-icon name="search" />
                                 </template>
                              </q-input>
                           </template>
                        </q-table>
                     </div>
                  </q-tab-panel>
                  <q-tab-panel name="estilo" class="luxe-panel">
                     <EstiloTienda />
                  </q-tab-panel>
               </q-tab-panels>
            </section>

            <!-- ============================================================
                 DIÁLOGO COCHES
                 ============================================================ -->
            <q-dialog v-model="dialogCoches" :maximized="$q.screen.lt.md" persistent>
               <q-card class="luxe-dialog vehicle-editor">
                  <div class="luxe-dialog__top-line" aria-hidden="true"></div>
                  <div class="luxe-dialog__glow" aria-hidden="true"></div>

                  <header class="luxe-dialog__header">
                     <div class="luxe-eyebrow">
                        <span class="luxe-dot"></span>
                        <span>Configuración</span>
                        <span class="luxe-dot"></span>
                     </div>
                     <h2 class="luxe-dialog__title">
                        {{ newCar ? "Añadir coche" : "Editar coche" }}
                     </h2>
                  </header>

                  <q-card-section class="luxe-dialog__body">
                     <!-- Fila 1 -->
                     <div class="luxe-row luxe-row--3">
                        <q-input
                           v-model="datosCoches.matricula"
                           label="Matrícula"
                           dense
                           type="text"
                           maxlength="10"
                           hint="9245 NHG o B-3456-HC"
                           :rules="[
                              (val) => !!val || 'La matrícula es obligatoria',
                              (val) =>
                                 /^[A-Z0-9\s-]{6,10}$/i.test(val) ||
                                 'Formato inválido',
                           ]"
                           hide-bottom-space
                           @input="limpiarYFormatearMatricula"
                           class="luxe-input"
                           filled
                           borderless
                        />
                        <q-input
                           v-model="datosCoches.marca"
                           label="Marca"
                           dense
                           type="text"
                           class="luxe-input"
                           filled
                           borderless
                        />
                        <q-input
                           v-model="datosCoches.modelo"
                           label="Modelo"
                           dense
                           type="text"
                           class="luxe-input"
                           filled
                           borderless
                        />
                     </div>

                     <!-- Fila 2 -->
                     <div class="luxe-row luxe-row--2">
                        <q-select
                           v-model="datosCoches.ano"
                           :options="optionsAno"
                           label="Año"
                           dense
                           class="luxe-input"
                           filled
                           borderless
                           behavior="menu"
                        />
                        <q-input
                           v-model="datosCoches.km"
                           type="number"
                           label="KM"
                           min="0"
                           max="1000000"
                           step="1"
                           dense
                           @keypress="soloNumerosYPuntos"
                           input-class="no-arrows"
                           class="luxe-input"
                           filled
                           borderless
                        />
                     </div>

                     <!-- Fila 3 -->
                     <div class="luxe-row luxe-row--3">
                        <q-select
                           v-model="datosCoches.etiqueta"
                           :options="optionsEtiqueta"
                           label="Etiqueta"
                           dense
                           class="luxe-input"
                           filled
                           borderless
                           behavior="menu"
                        />
                        <q-select
                           v-model="datosCoches.tipo"
                           :options="optionsTipo"
                           label="Tipo"
                           dense
                           class="luxe-input"
                           filled
                           borderless
                           behavior="menu"
                        />
                        <q-select
                           v-model="datosCoches.promocion"
                           :options="optionsPromotion"
                           label="Promoción"
                           dense
                           class="luxe-input"
                           filled
                           borderless
                           behavior="menu"
                        />
                     </div>

                     <!-- Fila 4 -->
                     <div class="luxe-row luxe-row--3">
                        <q-select
                           v-model="datosCoches.combustible"
                           :options="optionsCombustible"
                           label="Combustible"
                           dense
                           class="luxe-input"
                           filled
                           borderless
                           behavior="menu"
                        />
                        <q-input
                           dense
                           v-model.number="datosCoches.precio"
                           type="number"
                           label="Precio"
                           @keypress="soloNumerosYPuntos"
                           input-class="no-arrows"
                           class="luxe-input"
                           filled
                           borderless
                        />
                        <q-select
                           v-model="datosCoches.colorBanner"
                           :options="coloresBanners"
                           label="Color Banner"
                           dense
                           class="luxe-input"
                           filled
                           borderless
                           behavior="menu"
                        />
                     </div>

                     <!-- Descripción -->
                     <div class="luxe-row">
                        <q-input
                           v-model="datosCoches.descripcion"
                           label="Descripción"
                           dense
                           type="textarea"
                           maxlength="150"
                           counter
                           :rules="reglasDescripcion"
                           autogrow
                           class="luxe-input"
                           filled
                           borderless
                        >
                           <template v-slot:append>
                              <q-icon
                                 name="smart_toy"
                                 class="cursor-pointer luxe-ai-icon"
                                 @click="generarDescripcionIA"
                              >
                                 <q-tooltip class="tooltip-luxe">
                                    Generar descripción con IA
                                 </q-tooltip>
                              </q-icon>
                           </template>

                           <template v-slot:counter>
                              <span :class="contadorClass">
                                 {{
                                    datosCoches.descripcion
                                       ? datosCoches.descripcion.length
                                       : 0
                                 }}/150
                              </span>
                           </template>
                        </q-input>
                     </div>

                     <!-- Imágenes -->
                     <div class="row q-col-gutter-md">
                        <div class="luxe-row col-12 col-md-8">
                           <q-file
                              :disable="procesandoFotos"
                        v-model="nuevaImagen"
                              label="Añadir imagen"
                              dense
                              accept="image/*"
                              max-files="1"
                              class="luxe-input luxe-file"
                              filled
                              borderless
                           >
                              <template v-slot:prepend>
                                 <q-icon name="image" class="luxe-file-icon" />
                              </template>
                           </q-file>
                        </div>
                        <div class="col-12 col-md-4">
                           <q-file v-model="inputPdf" accept=".pdf,application/pdf" dense filled
                                   class="luxe-input" :label="existPdf ? 'Sustituir PDF' : 'Añadir PDF'">
                              <template #append v-if="existPdf">
                                 <q-btn flat round icon="delete_outline" aria-label="Quitar PDF"
                                        @click.stop.prevent="deletePdf" />
                              </template>
                           </q-file>
                        </div>
                     </div>
                     <!-- Solo se publica la versión que se ve al guardar. -->
                     <RecorteFotos
                        v-if="dialogCoches"
                        :fotos="imagenesArray"
                        :media-id="datosCoches.media_files"
                        @editar="modImg"
                        @eliminar="deleteImage"
                        @cambiar="actualizarFoto"
                        @ocupado="procesandoFotos = $event"
                     />
                  </q-card-section>

                  <q-card-actions class="luxe-dialog__actions">
                     <q-btn
                        v-if="!newCar"
                        label="Eliminar"
                        icon="delete_outline"
                        :disable="procesandoFotos"
                        @click="confirmDeleteCar(datosCoches)"
                        no-caps
                        flat
                        class="luxe-btn luxe-btn--danger"
                     />
                     <q-space />
                     <q-btn
                        label="Cancelar"
                        :disable="procesandoFotos"
                        @click="cancelInputCarDialog"
                        no-caps
                        flat
                        class="luxe-btn luxe-btn--ghost"
                     />
                     <q-btn
                        label="Guardar"
                        :disable="procesandoFotos"
                        @click="aceptarCambios"
                        no-caps
                        unelevated
                        class="luxe-btn luxe-btn--primary"
                     />
                  </q-card-actions>
               </q-card>
            </q-dialog>

            <!-- ============================================================
                 DIÁLOGO CAMBIAR IMAGEN
                 ============================================================ -->
            <q-dialog v-model="anadirImagenDialog">
               <q-card class="luxe-dialog luxe-dialog--small">
                  <div class="luxe-dialog__top-line" aria-hidden="true"></div>

                  <q-card-section class="luxe-dialog__header-row">
                     <div class="luxe-eyebrow">
                        <span class="luxe-dot"></span>
                        <span>Cambiar imagen</span>
                        <span class="luxe-dot"></span>
                     </div>
                     <q-space />
                     <q-btn
                        icon="close"
                        flat
                        round
                        dense
                        v-close-popup
                        class="luxe-icon-btn"
                     />
                  </q-card-section>

                  <q-card-section class="luxe-dialog__body">
                     <q-file
                        v-model="inputImagen"
                        accept="image/*"
                        @update:model-value="sustituirFoto"
                        label="Seleccionar imagen"
                        filled
                        borderless
                        class="luxe-input luxe-file"
                     >
                        <template v-slot:prepend>
                           <q-icon name="image" class="luxe-file-icon" />
                        </template>
                     </q-file>
                  </q-card-section>
               </q-card>
            </q-dialog>

            <!-- CONTACTO DIRECTO -->
            <ContactoDirecto
               :showContactDialog="showDialog"
               :arrayDatos="personaIndividual"
               @close-dialog-contact="showDialog = false"
            />
         </div>
      </q-page-container>

      <InputUser
         :inputUserDialog="showInputUser"
         @close-dialog-newuser="handleDialogClose"
      />
      <loginUser
         :loginUserDialog="showLoginUser"
         @close-dialog-loginuser="handleDialogClose"
      />
      <router-view />
   </q-layout>

   <!-- ============================================================
        SIN AUTENTICACIÓN
        ============================================================ -->
   <q-layout v-else>
      <div class="luxe-404">
         <div class="luxe-404__bg" aria-hidden="true"></div>
         <div class="luxe-404__content">
            <div class="luxe-404__code">404</div>
            <div class="luxe-404__msg">Oops. No hay nada que ver aquí...</div>
            <q-btn
               to="/"
               no-caps
               unelevated
               label="Primera página"
               class="luxe-btn luxe-btn--primary q-mt-xl"
            />
         </div>
      </div>
   </q-layout>

   <!-- ============================================================
        WAIT DIALOG
        ============================================================ -->
   <q-dialog v-model="waitDialog" persistent>
      <q-card class="luxe-wait">
         <div class="luxe-wait__bar" aria-hidden="true"></div>
         <p class="luxe-wait__text">Espere por favor...</p>
         <q-circular-progress
            indeterminate
            size="28px"
            :thickness="1"
            color="primary"
            track-color="grey-8"
            class="q-ml-md"
         />
      </q-card>
   </q-dialog>
</template>

<style>
body.body--dark {
   background: #0c0c0c;
}
</style>

<!-- Estilos del componente -->
<style scoped>
/* ============================================================
   PÁGINA ADMIN
   ============================================================ */
.admin-page {
   position: relative;
   min-height: 100vh;
   padding: 40px 20px 80px;
   background: linear-gradient(160deg, #0a0f16 0%, #0f1720 50%, #0a0f16 100%);
   overflow: hidden;
}

.admin-page__glow {
   position: absolute;
   inset: 0;
   background: radial-gradient(
      ellipse at top center,
      rgba(212, 175, 55, 0.09),
      transparent 55%
   );
   pointer-events: none;
   z-index: 0;
}

.admin-page > *:not(.admin-page__glow) {
   position: relative;
   z-index: 1;
}

/* ============================================================
   HERO
   ============================================================ */
.admin-hero {
   text-align: center;
   margin-bottom: 36px;
}

.admin-hero__eyebrow {
   display: inline-flex;
   align-items: center;
   gap: 10px;
   color: #d4af37;
   font-size: 11px;
   font-weight: 600;
   letter-spacing: 4px;
   text-transform: uppercase;
   margin-bottom: 14px;
   opacity: 0.9;
}

.luxe-dot {
   width: 4px;
   height: 4px;
   border-radius: 50%;
   background: #d4af37;
   box-shadow: 0 0 10px #d4af37;
}

.admin-hero__title {
   margin: 0;
   font-family: "Playfair Display", "Times New Roman", serif;
   font-style: italic;
   font-weight: 500;
   font-size: clamp(28px, 4vw, 46px);
   line-height: 1.1;
   color: #f5e6a8;
   letter-spacing: -0.5px;
   text-shadow: 0 4px 30px rgba(212, 175, 55, 0.35);
}

.admin-hero__title em {
   background: linear-gradient(90deg, #d4af37 0%, #f5e6a8 50%, #d4af37 100%);
   background-size: 200% auto;
   -webkit-background-clip: text;
   background-clip: text;
   -webkit-text-fill-color: transparent;
   animation: goldShimmer 5s linear infinite;
}

@keyframes goldShimmer {
   0% {
      background-position: 0% center;
   }
   100% {
      background-position: 200% center;
   }
}

/* ============================================================
   TARJETA LUXE
   ============================================================ */
.luxe-card {
   position: relative;
   max-width: 1400px;
   margin: 0 auto;
   background: linear-gradient(160deg, #0f1720 0%, #1a2332 100%);
   border: 1px solid rgba(212, 175, 55, 0.35);
   border-radius: 14px;
   padding: 8px 0 20px;
   color: #e0e6ed;
   box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6),
      inset 0 0 0 1px rgba(212, 175, 55, 0.08);
   overflow: hidden;
}

.luxe-card__glow {
   position: absolute;
   inset: 0;
   background: radial-gradient(
      ellipse at top center,
      rgba(212, 175, 55, 0.08),
      transparent 55%
   );
   pointer-events: none;
   z-index: 0;
}

.luxe-card__top-line {
   position: absolute;
   top: 0;
   left: 0;
   right: 0;
   height: 2px;
   background: linear-gradient(
      90deg,
      transparent,
      rgba(212, 175, 55, 0.7),
      rgba(245, 230, 168, 1),
      rgba(212, 175, 55, 0.7),
      transparent
   );
   background-size: 200% 100%;
   animation: goldFlow 6s ease-in-out infinite;
   z-index: 3;
   pointer-events: none;
}

@keyframes goldFlow {
   0%,
   100% {
      background-position: 0% 50%;
   }
   50% {
      background-position: 100% 50%;
   }
}

.luxe-card > *:not(.luxe-card__glow):not(.luxe-card__top-line) {
   position: relative;
   z-index: 2;
}

/* ============================================================
   TABS LUXE
   ============================================================ */
.luxe-tabs {
   color: rgba(207, 216, 220, 0.6) !important;
}

:deep(.luxe-tab) {
   font-family: inherit;
   font-weight: 600;
   letter-spacing: 3px;
   text-transform: uppercase;
   font-size: 11px;
   color: rgba(207, 216, 220, 0.6) !important;
   transition: all 0.35s ease;
}

:deep(.luxe-tab.q-tab--active) {
   color: #d4af37 !important;
}

:deep(.luxe-tab:hover) {
   color: #f5e6a8 !important;
}

:deep(.luxe-tabs .q-tab__indicator) {
   background: linear-gradient(
      90deg,
      transparent,
      #d4af37,
      transparent
   ) !important;
   height: 2px;
}

.luxe-tab-separator {
   height: 1px;
   background: linear-gradient(
      90deg,
      transparent,
      rgba(212, 175, 55, 0.35),
      transparent
   );
   margin: 0;
}

/* ============================================================
   PANELES
   ============================================================ */
.luxe-panels {
   background: transparent !important;
}

.luxe-panel {
   padding: 26px 28px !important;
}

.luxe-panel__actions {
   display: flex;
   align-items: center;
   justify-content: space-between;
   margin-bottom: 20px;
   gap: 12px;
   flex-wrap: wrap;
}

.luxe-subtitle {
   margin: 0;
   font-family: "Playfair Display", "Times New Roman", serif;
   font-style: italic;
   font-weight: 500;
   font-size: 22px;
   color: #f5e6a8;
   letter-spacing: -0.3px;
}

/* ============================================================
   TABLA LUXE
   ============================================================ */
.luxe-table-wrapper {
   border-radius: 10px;
   overflow: hidden;
   border: 1px solid rgba(212, 175, 55, 0.2);
}

:deep(.luxe-table) {
   background: transparent !important;
   color: #e0e6ed !important;
}

:deep(.luxe-table .q-table__title) {
   font-family: "Playfair Display", "Times New Roman", serif;
   font-style: italic;
   color: #f5e6a8 !important;
   font-weight: 500;
   font-size: 20px;
   letter-spacing: 0.3px;
}

:deep(.luxe-table thead tr) {
   background: rgba(212, 175, 55, 0.08) !important;
}

:deep(.luxe-table thead th) {
   color: #d4af37 !important;
   font-weight: 600 !important;
   letter-spacing: 2px;
   text-transform: uppercase;
   font-size: 10px !important;
   border-bottom: 1px solid rgba(212, 175, 55, 0.25) !important;
}

:deep(.luxe-table tbody tr) {
   transition: all 0.25s ease;
   border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

:deep(.luxe-table tbody tr:hover) {
   background: rgba(212, 175, 55, 0.07) !important;
   cursor: pointer;
   transform: scale(1.001);
}

:deep(.luxe-table tbody td) {
   color: #cfd8dc !important;
   font-size: 13px !important;
   border-bottom: none !important;
}

:deep(.luxe-table .q-table__bottom) {
   background: rgba(0, 0, 0, 0.15) !important;
   color: rgba(212, 175, 55, 0.7) !important;
   border-top: 1px solid rgba(212, 175, 55, 0.15) !important;
}

:deep(.luxe-table .q-table__bottom .q-btn) {
   color: #d4af37 !important;
}

/* Búsqueda luxe */
:deep(.luxe-search .q-field__control) {
   background: rgba(255, 255, 255, 0.03) !important;
   border: 1px solid rgba(212, 175, 55, 0.25) !important;
   border-radius: 6px !important;
   padding: 0 10px;
   min-height: 34px;
}

:deep(.luxe-search .q-field__native),
:deep(.luxe-search input) {
   color: #e0e6ed !important;
   font-size: 12px;
}

:deep(.luxe-search input::placeholder) {
   color: rgba(207, 216, 220, 0.4) !important;
}

:deep(.luxe-search .q-icon) {
   color: #d4af37 !important;
}

/* ============================================================
   DIÁLOGOS
   ============================================================ */
.luxe-dialog {
   position: relative;
   width: 92vw;
   max-width: 900px;
   max-height: 90vh;
   display: flex;
   flex-direction: column;
   background: linear-gradient(160deg, #0f1720 0%, #1a2332 100%);
   border: 1px solid rgba(212, 175, 55, 0.35);
   border-radius: 14px;
   color: #e0e6ed;
   box-shadow: 0 30px 80px rgba(0, 0, 0, 0.75),
      inset 0 0 0 1px rgba(212, 175, 55, 0.08);
   overflow: hidden;
}

.luxe-dialog--small {
   max-width: 480px;
}

.luxe-dialog__top-line {
   position: absolute;
   top: 0;
   left: 0;
   right: 0;
   height: 2px;
   background: linear-gradient(
      90deg,
      transparent,
      rgba(212, 175, 55, 0.7),
      rgba(245, 230, 168, 1),
      rgba(212, 175, 55, 0.7),
      transparent
   );
   background-size: 200% 100%;
   animation: goldFlow 6s ease-in-out infinite;
   z-index: 3;
   pointer-events: none;
}

.luxe-dialog__glow {
   position: absolute;
   inset: 0;
   background: radial-gradient(
      ellipse at top center,
      rgba(212, 175, 55, 0.09),
      transparent 55%
   );
   pointer-events: none;
   z-index: 0;
}

.luxe-dialog > *:not(.luxe-dialog__top-line):not(.luxe-dialog__glow) {
   position: relative;
   z-index: 2;
}

.luxe-dialog__header {
   padding: 26px 30px 12px;
   text-align: center;
}

.luxe-dialog__header-row {
   display: flex;
   align-items: center;
   padding: 20px 24px 10px;
}

.luxe-eyebrow {
   display: inline-flex;
   align-items: center;
   gap: 10px;
   color: #d4af37;
   font-size: 10px;
   font-weight: 600;
   letter-spacing: 4px;
   text-transform: uppercase;
   opacity: 0.9;
}

.luxe-dialog__title {
   margin: 8px 0 0;
   font-family: "Playfair Display", "Times New Roman", serif;
   font-style: italic;
   font-weight: 500;
   font-size: clamp(20px, 2.5vw, 28px);
   color: #f5e6a8;
   letter-spacing: -0.3px;
   text-shadow: 0 2px 20px rgba(212, 175, 55, 0.25);
}

.luxe-dialog__body {
   overflow-y: auto;
   flex-grow: 1;
}

.luxe-dialog__body::-webkit-scrollbar {
   width: 6px;
}
.luxe-dialog__body::-webkit-scrollbar-thumb {
   background: rgba(212, 175, 55, 0.3);
   border-radius: 3px;
}

/* ============================================================
   FILAS Y INPUTS LUXE
   ============================================================ */
.luxe-row {
   margin-bottom: 14px;
}

.luxe-row--2,
.luxe-row--3 {
   display: grid;
   gap: 12px;
}

.luxe-row--2 {
   grid-template-columns: 1fr 1fr;
}

.luxe-row--3 {
   grid-template-columns: repeat(3, 1fr);
}

/* Inputs */
:deep(.luxe-input .q-field__control) {
   background: rgba(255, 255, 255, 0.03) !important;
   border: 1px solid rgba(212, 175, 55, 0.25) !important;
   border-radius: 8px !important;
   color: #e0e6ed !important;
   transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
   padding: 0 14px;
   min-height: 38px;
}

:deep(.luxe-input .q-field__control:hover) {
   border-color: rgba(212, 175, 55, 0.5) !important;
}

:deep(.luxe-input.q-field--focused .q-field__control) {
   border-color: #d4af37 !important;
   box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.15),
      inset 0 0 12px rgba(212, 175, 55, 0.05);
}

:deep(.luxe-input .q-field__native),
:deep(.luxe-input .q-field__input),
:deep(.luxe-input textarea) {
   color: #e0e6ed !important;
   font-size: 13px;
}

:deep(.luxe-input .q-field__label) {
   color: rgba(212, 175, 55, 0.75) !important;
   font-size: 10px;
   font-weight: 600;
   letter-spacing: 2px;
   text-transform: uppercase;
}

:deep(.luxe-input.q-field--focused .q-field__label) {
   color: #d4af37 !important;
}

:deep(.luxe-input .q-field__native::placeholder),
:deep(.luxe-input textarea::placeholder) {
   color: rgba(207, 216, 220, 0.35) !important;
   font-style: italic;
}

:deep(.luxe-input .q-field__bottom) {
   color: rgba(212, 175, 55, 0.6) !important;
   font-size: 10px;
   letter-spacing: 1.5px;
   text-transform: uppercase;
   padding-top: 4px;
}

:deep(.luxe-input .q-field__append .q-icon),
:deep(.luxe-input .q-field__control .q-icon) {
   color: #d4af37 !important;
}

:deep(.luxe-input .q-field__counter) {
   color: rgba(212, 175, 55, 0.7) !important;
   font-size: 10px;
   letter-spacing: 1.5px;
}

:deep(.luxe-input .q-field__messages) {
   color: #e57373 !important;
   font-size: 11px;
}

.luxe-ai-icon {
   color: #d4af37 !important;
   transition: transform 0.3s ease;
}

.luxe-ai-icon:hover {
   transform: scale(1.15) rotate(-8deg);
   color: #f5e6a8 !important;
}

/* File input */
:deep(.luxe-file .q-field__control) {
   padding: 0 14px;
}

.luxe-file-icon {
   color: #d4af37 !important;
}

/* Select dropdown luxe */
:deep(.q-menu .q-item--active),
:deep(.q-item.q-item--active) {
   color: #d4af37 !important;
}

/* ============================================================
   IMÁGENES
   ============================================================ */
.luxe-icon-btn {
   color: #d4af37 !important;
   transition: all 0.3s ease;
}

.luxe-icon-btn:hover {
   background: rgba(212, 175, 55, 0.15) !important;
   transform: scale(1.1);
}

.luxe-icon-btn--danger {
   color: #e57373 !important;
}

.luxe-icon-btn--danger:hover {
   background: rgba(229, 115, 115, 0.15) !important;
}

/* ============================================================
   BOTONES LUXE
   ============================================================ */
:deep(.luxe-btn) {
   position: relative;
   border-radius: 6px;
   font-weight: 600;
   letter-spacing: 2px;
   text-transform: uppercase;
   font-size: 11px;
   padding: 8px 22px;
   min-height: 40px;
   overflow: hidden;
   transition: all 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

:deep(.luxe-btn::before) {
   content: "";
   position: absolute;
   inset: 0;
   transform: translateY(101%);
   transition: transform 0;
}

.vehicle-editor .luxe-dialog__body { min-height: 0; overscroll-behavior: contain; }
.vehicle-editor .luxe-dialog__header,
.vehicle-editor .luxe-dialog__actions { flex-shrink: 0; }
.vehicle-editor .luxe-dialog__actions {
   border-top: 1px solid #ffffff20;
   padding: 14px 22px calc(14px + env(safe-area-inset-bottom));
   background: #101923;
   flex-wrap: nowrap;
}
.vehicle-editor .luxe-dialog__actions .q-btn { min-height: 44px; }
.vehicle-editor .luxe-btn--danger { color: #ff9999; }
.vehicle-editor .luxe-btn--primary { background: #e6c877; color: #101923; }
.vehicle-editor .luxe-row > * { min-width: 0; }
@media (max-width: 1023px) {
   .admin-page { padding: 22px 14px 68px; }
   .admin-hero { margin-bottom: 20px; }
   .luxe-panel { padding: 16px !important; }
   .vehicle-editor.luxe-dialog {
      max-height: 100dvh;
      max-width: 100vw;
      border-radius: 0;
      border: none;
   }
   .vehicle-editor .luxe-dialog__header { padding: 14px 16px; }
   .vehicle-editor .luxe-dialog__title { font-size: 24px; }
   .vehicle-editor .luxe-row--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 599px) {
   .admin-page { padding: 18px 8px 70px; }
   .admin-hero__eyebrow { display: none; }
   .admin-hero { margin-bottom: 14px; }
   .admin-hero__title { font-size: 30px; }
   .admin-card { padding-bottom: 0; }
   .luxe-panel { padding: 12px !important; }
   .luxe-tabs :deep(.q-tab) { padding: 0 6px; min-height: 46px; }
   .luxe-tabs :deep(.q-tab__label) { font-size: 11px; letter-spacing: 0.4px; }
   .vehicle-editor .luxe-row--2, .vehicle-editor .luxe-row--3 { grid-template-columns: minmax(0,1fr); gap: 16px; }
   .vehicle-editor .luxe-dialog__actions { padding: 10px 8px calc(10px + env(safe-area-inset-bottom)); }
   .vehicle-editor .luxe-dialog__actions .q-btn {
      padding: 8px; font-size: 13px; letter-spacing: 0; text-transform: none;
   }
   .vehicle-editor .luxe-dialog__actions :deep(.q-icon) { margin-right: 3px; }
   .vehicle-editor :deep(.q-field__native) { font-size: 16px; }
}
@media (max-width: 359px) {
   .vehicle-editor .luxe-dialog__actions :deep(.q-icon) { display: none; }
}
</style>

<script>
import RecorteFotos from "src/components/RecorteFotos.vue";
import InventarioGaraje from "src/components/InventarioGaraje.vue";
import EstiloTienda from "src/components/EstiloTienda.vue";
import Footer_Layout from "src/layouts/Footer_Layout.vue";
import { defineComponent, ref, computed } from "vue";
import store from "../../src/store";
import ContactoDirecto from "../components/ContactoDirecto.vue";
import InputUser from "components/InputUser.vue";
import loginUser from "src/components/loginUser.vue";
import { Notify } from "quasar";
import { getGarage } from "src/composable/loadAllData";
import getAllusers from "src/composable/getUsersContact";
import deleteCar from "src/composable/deleteCar";
import HeaderLayout from "components/HeaderComponent.vue";
import updateTables from "src/composable/updatetableCocheMedia";
import insertCocheNuevo from "src/composable/insertarCocheNuevo";
import generarContenidoIA from "src/composable/generarContenidoIA";
import { colorsEn_Es } from "src/composable/translateColorEn_Es";
import { colorsEs_En } from "src/composable/translateColorEs_En";
import {
   etiquetaCoche,
   tipoCoche,
   tipoPromocion,
   tipoCombustible,
   coloresBanners,
   cocheAno,
} from "src/composable/dataSelectores";
import { authMixin } from "../mixins/authMixin";
import apiLink from "../composable/apiLink";
import axios from "axios";
export default defineComponent({
   name: "AdminPage",
   mixins: [authMixin],
   data() {
      return {
         link: apiLink,
         procesandoFotos: false,
         anadirImagenDialog: false,
         dialogCoches: false,
         showInputUser: false,
         showLoginUser: false,
         userId: null,
         modelSelectedMenu: ref("coches"),
         tab: "coches",
         rowsCoches: [],
         garageError: false,
         rowsPersonas: [],
         columnsPersonas: [
            {
               name: "username",
               label: "Nombre",
               align: "center",
               field: "username",
               sortable: true,
            },
            {
               name: "email",
               align: "center",
               label: "Email",
               field: "email",
               sortable: true,
            },
            {
               name: "mensaje",
               label: "Mensaje",
               field: "mensaje",
               sortable: true,
               classes: "message-truncate",
            },
            { name: "telefono", label: "Telefono", field: "telefono" },
            {
               name: "createdAt",
               label: "Fecha de Contacto",
               field: "created_at",
               sortable: true,
               format: (val) => {
                  const date = new Date(val);
                  const day = String(date.getUTCDate()).padStart(2, "0");
                  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
                  const year = date.getUTCFullYear();
                  const hours = String(date.getUTCHours()).padStart(2, "0");
                  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
                  return `${day}/${month}/${year} ${hours}:${minutes}`;
               },
               align: "left",
            },
         ],
         datosCoches: {},
         imagenesArray: [],
         imagenParaCambiar: "",
         inputImagen: null,
         inputPdf: null,
         mediaTable: {},
         optionsPromotion: tipoPromocion,
         optionsEtiqueta: etiquetaCoche,
         optionsTipo: tipoCoche,
         optionsAno: cocheAno,
         optionsCombustible: tipoCombustible,
         coloresBanners: coloresBanners,
         newCar: false,
         nuevaImagen: null,
         existPdf: null,
         fechaActual: new Date().getFullYear(),
         filterPersonas: "",
         waitDialog: false,
         imagenesParaEliminar: [],
         showDialog: false,
         personaIndividual: {},
         emailCliente: "",
         enviando: false,
         loadingAI: false,
      };
   },
   computed: {
      reglasDescripcion() {
         return [
            (val) =>
               (val && val.length > 0) ||
               "La descripción ayuda a mejorar las ventas",
            (val) => (val || "").length <= 150 || "Máximo 150 caracteres",
            (val) => (val || "").length >= 10 || "Minimo 10 caracteres",
         ];
      },

      contadorClass() {
         const length = this.datosCoches.descripcion
            ? this.datosCoches.descripcion.length
            : 0;
         if (length > 140) return "text-negative";
         if (length > 120) return "text-warning";
         return "text-grey";
      },
   },
   watch: {
      inputPdf(item) {
         if (item instanceof File) this.existPdf = item;
      },
      nuevaImagen: function (archivo) {
         if (archivo) {
            this.procesarNuevaImagen(archivo);
         }
      },
   },

   async mounted() {
      await this.reloadData();
   },

   methods: {
      //  !!!atencion
      async generarDescripcionIA() {
         if (this.loadingAI) return;

         // 1. Recoger datos clave del coche (AJUSTA ESTO a los datos que tengas disponibles)
         const datosParaIA = {
            marca: this.datosCoches.marca,
            modelo: this.datosCoches.modelo,
            ano: this.datosCoches.ano,
            km: this.datosCoches.km,
            combustible: this.datosCoches.combustible,
            precio: this.datosCoches.precio,
            promocion: this.datosCoches.promocion,
            tipo: this.datosCoches.tipo,
            etiqueta: this.datosCoches.etiqueta,
         };

         this.loadingAI = true;

         try {
            // 2. LLAMADA CORREGIDA: Llamamos a la función de servicio y esperamos el objeto de resultado
            const result = await generarContenidoIA(datosParaIA); // <--- Corrección

            if (result.success) {
               // El servicio devuelve { success: true, data: {...} }
               // 3. Éxito: Actualizar el campo de descripción
               this.datosCoches.descripcion = result.data.description.substring(
                  0,
                  150
               );
               this.$q.notify({
                  type: "positive",
                  message: "Descripción generada con éxito por IA.",
               });
            } else {
               // 4. Fallo: Mostrar error del servicio (result.error es el mensaje de error que definimos)
               this.$q.notify({
                  type: "negative",
                  message: `Error IA: ${
                     result.error || "No se pudo generar el texto."
                  }`,
               });
            }
         } catch (error) {
            // Este catch solo atrapará fallos de ejecución, el manejo de error 400/500 ya está en el servicio.
            this.$q.notify({
               type: "negative",
               message: "Fallo inesperado del sistema de IA.",
            });
            console.error("Error al llamar a la IA:", error);
         } finally {
            this.loadingAI = false;
         }
      },

      limpiarYFormatearMatricula(value) {
         let cleanValue = value ? value.toUpperCase() : "";
         cleanValue = cleanValue.replace(/[^A-Z0-9\s-]/g, "");
         this.datosCoches.matricula = cleanValue;
      },

      // ✅ Procesar nueva imagen sin base64
      procesarNuevaImagen(archivo) {
         if (!archivo.type.startsWith("image/")) {
            this.$q.notify({
               type: "negative",
               message: "Por favor, selecciona un archivo de imagen válido",
               timeout: 3000,
            });
            this.nuevaImagen = null;
            return;
         }

         if (archivo.size > 5 * 1024 * 1024) {
            this.$q.notify({
               type: "negative",
               message: "La imagen es demasiado grande (máximo 5MB)",
               timeout: 3000,
            });
            this.nuevaImagen = null;
            return;
         }

         const urlTemporal = URL.createObjectURL(archivo);
         /*  this.renumerarImagenes(); */
         this.agregarImagenAlArray(urlTemporal, archivo);
         this.nuevaImagen = null;
      },

      // ✅ Agregar imagen al array
      agregarImagenAlArray(urlImagen, archivo) {
         // 1. Verificar que no excedemos el límite de 8 imágenes
         if (this.imagenesArray.length >= 8) {
            this.$q.notify({
               type: "warning",
               message: "Máximo 8 imágenes permitidas",
               timeout: 3000,
            });
            URL.revokeObjectURL(urlImagen); // Liberar memoria de la URL temporal
            return; // Salir de la función
         }

         // 2. Encontrar qué números de imagen (1-8) están ya en uso
         // Mapeamos el array para extraer solo los números de cada imagenNum
         // Ejemplo: ["imagen1", "imagen3"] → [1, 3]
         const numerosUsados = this.imagenesArray.map(
            (img) => parseInt(img.imagenNum.replace("imagen", "")) // Convierte "imagen2" → 2
         );

         // 3. Buscar el primer número disponible empezando desde 1
         let nuevoNumero = 1;
         // Mientras el número esté usado y no hayamos superado el límite de 8
         while (numerosUsados.includes(nuevoNumero) && nuevoNumero <= 8) {
            nuevoNumero++; // Probamos con el siguiente número
         }

         // 4. Crear un ID único para la nueva imagen
         // Combina el número de imagen + timestamp para asegurar unicidad
         const nuevoId = `imagen_${nuevoNumero}_${Date.now()}`;

         // 5. Construir el objeto de la nueva imagen
         const nuevaImagen = {
            id: nuevoId, // ID único para identificar esta imagen
            imagen: urlImagen, // URL temporal blob para previsualización en el navegador
            archivo: archivo, // Objeto File real que se enviará al backend
            imagenNum: `imagen${nuevoNumero}`, // Campo que identifica la posición (imagen1, imagen2, etc.)
            nombreArchivo: archivo.name, // Nombre original del archivo
            esNueva: true, // Flag que indica que es una imagen nueva (no existente en BD)
            ruta: urlImagen, // URL temporal para mostrar en la interfaz
         };

         // 6. Agregar la nueva imagen al array
         this.imagenesArray.push(nuevaImagen);

         // 7. Notificar al usuario que la imagen se agregó correctamente
         this.$q.notify({
            type: "positive",
            message: `Imagen ${nuevoNumero} agregada correctamente`,
            timeout: 2000,
         });
      },

      // ✅ Eliminar imagen liberando memoria
      eliminarImagen(imagen) {
         const index = this.imagenesArray.findIndex(
            (img) => img.imagenNum === imagen.imagenNum
         );
         if (index !== -1) {
            if (imagen.esNueva) URL.revokeObjectURL(imagen.ruta);
            this.imagenesParaEliminar.push(
               this.imagenesArray.splice(index, 1)[0]
            );
         }
      },

      limpiarURLsTemporales() {
         this.imagenesArray.forEach((imagen) => {
            if (imagen.imagen && imagen.imagen.startsWith("blob:")) {
               URL.revokeObjectURL(imagen.imagen); // ✅ Libera memoria
            }
            // OPCIONAL: También limpiar ruta si es blob
            if (imagen.ruta && imagen.ruta.startsWith("blob:")) {
               URL.revokeObjectURL(imagen.ruta); // ✅ Libera memoria
            }
         });
      },

      // ✅ Confirmación para eliminar coche
      confirmDeleteCar(row) {
         const id = row.id;
         const car = [row.marca, row.modelo, row.matricula].filter(Boolean).join(" · ") || "este vehículo";
         this.$q.dialog({
            title: "Eliminar coche",
            message: `¿Eliminar ${car} y sus archivos? Esta acción no se puede deshacer.`,
            ok: { color: "negative", label: "Eliminar" },
            cancel: { flat: true, label: "Cancelar" },
            persistent: true,
         }).onOk(() => this.deleteCar(id));
      },

      // ✅ Confirmación para eliminar imagen
      deleteImage(image) {
         this.$q
            .dialog({
               title: "Confirmar",
               message: "¿Estás seguro de que quieres eliminar esta imagen?",
               cancel: true,
               persistent: true,
            })
            .onOk(() => {
               this.eliminarImagen(image);
               this.$q.notify({
                  type: "info",
                  message: "Imagen eliminada correctamente.",
               });
            })
            .onCancel(() => {
               console.log("Eliminación de imagen cancelada.");
            });
      },

      // ✅ Validación para solo números y puntos
      soloNumerosYPuntos(event) {
         const char = String.fromCharCode(event.which || event.keyCode);
         const currentValue = event.target.value; // El valor actual del input
         if (!/[0-9.]/.test(char)) {
            event.preventDefault();
            return false;
         }
         if (char !== ".") {
            // a. Simular el nuevo valor
            const newValue =
               currentValue.slice(0, event.target.selectionStart) +
               char +
               currentValue.slice(event.target.selectionEnd);
            const numericValue = parseFloat(newValue.replace(/,/g, "")); // Reemplazar comas si usas separador
            if (numericValue > 1000000) {
               event.preventDefault();
               return false;
            }
            if (currentValue.length >= 7 && numericValue < 1000000) {
               event.preventDefault();
               return false;
            }
         }

         return true;
      },

      // ✅ Recargar datos desde API
      async reloadData() {
         this.waitDialog = true;
         try {
            const [cars, contacts] = await Promise.allSettled([getGarage(), getAllusers()]);
            this.garageError = cars.status === "rejected";
            this.rowsCoches = cars.value || [];
            this.rowsPersonas = contacts.value || [];
            if (contacts.status === "rejected") {
               Notify.create({ type: "negative", message: "No se pudieron cargar los contactos." });
            }
         } finally {
            this.waitDialog = false;
         }
      },

      async deleteCar(id) {
         if (!id || this.waitDialog) return;
         this.waitDialog = true;
         try {
            await deleteCar(id);
            if (this.datosCoches.id === id) this.cancelInputCarDialog();
            Notify.create({ type: "positive", message: "Coche eliminado correctamente." });
            await this.reloadData();
         } catch {
            Notify.create({ type: "negative", message: "No se pudo eliminar el vehículo." });
         } finally {
            this.waitDialog = false;
         }
      },

      deletePdf() {
         this.inputPdf = null;
         this.existPdf = null;
      },

      resetDataCar() {
         this.newCar = true;
         this.dialogCoches = true;

         this.datosCoches = {};
         this.imagenesParaEliminar = [];
         this.imagenesArray = [];
         this.existPdf = null;
         this.inputPdf = null;
      },

      async aceptarCambios() {
         if (this.procesandoFotos || this.waitDialog) return;
         // Conservamos el formulario y sus vistas previas si falla la subida.
         const coche = { ...this.datosCoches };
         if (coche.colorBanner) coche.colorBanner = colorsEs_En(coche.colorBanner);
         // Para un recorte confirmado basta con enviar su identificador privado.
         this.mediaTable = { pdf: this.existPdf, escenas: {} };
         for (const foto of this.imagenesArray) {
            if (foto.aplicar && foto.recorte) {
               // Cambiar el fondo de un recorte existente no sustituye el archivo.
               if (!foto.guardada) this.mediaTable["recorte_" + foto.imagenNum] = foto.recorte.id;
               if (!foto.guardada || foto.modificada) this.mediaTable.escenas[foto.imagenNum] = foto.escena;
            } else if (foto.esNueva) {
               this.mediaTable[foto.imagenNum] = foto.archivo;
            }
         }
         this.waitDialog = true;
         try {
            if (this.newCar) {
               await insertCocheNuevo(coche, this.mediaTable, (creado) => {
                  // Si falla la segunda petición, reintentar edita el mismo vehículo.
                  this.datosCoches.id = creado.id;
                  this.datosCoches.media_files = creado.media_files_id;
                  this.newCar = false;
               });
            } else {
               await updateTables(coche, this.mediaTable, this.imagenesParaEliminar);
            }
            this.cancelInputCarDialog();
            await this.reloadData();
         } catch {
            Notify.create({ type: "negative", message: "No se completó el guardado. Puedes reintentarlo sin procesar las fotos otra vez." });
         } finally {
            this.waitDialog = false;
         }
      },

      cancelInputCarDialog() {
         this.limpiarURLsTemporales();
         this.imagenesArray = [];
         this.imagenesParaEliminar = [];
         this.datosCoches = {};
         this.inputImagen = null;
         this.nuevaImagen = null;
         this.inputPdf = null;
         this.existPdf = null;
         this.newCar = false;
         this.dialogCoches = false;
      },

      abrirEditar(row) {
         this.newCar = false;
         this.inputPdf = null;
         this.datosCoches = {};
         this.dialogCoches = true;
         this.imagenesParaEliminar = [];
         this.datosCoches.matricula = row.matricula;
         this.datosCoches.marca = row.marca;
         this.datosCoches.modelo = row.modelo;
         this.datosCoches.ano = row.ano;
         this.datosCoches.km = row.km;
         this.datosCoches.descripcion = row.descripcion;
         this.datosCoches.etiqueta = row.etiqueta;
         this.datosCoches.tipo = row.tipo;
         this.datosCoches.promocion = row.promocion;
         this.datosCoches.combustible = row.combustible;
         this.datosCoches.precio = row.precio;
         this.datosCoches.media_files = row.media_files;
         const color = colorsEn_Es(row.colorBanner);
         this.datosCoches.colorBanner = color;
         this.datosCoches.id = row.id;
         this.existPdf = row.pdf;
         this.extrerImagenes(row);
      },

      handlePersonRowClick(evt, row) {
         this.showDialog = true;
         const { email, mensaje, username, telefono } = row;
         this.personaIndividual = { email, mensaje, username, telefono };
      },
      // Necesitarás este método en tu sección 'methods'
      // En tu componente Vue/Quasar

      // Los recortes son temporales hasta que el usuario guarda el vehículo.
      actualizarFoto(foto, cambios) {
         if (this.imagenesArray.includes(foto)) Object.assign(foto, cambios);
      },

      sustituirFoto(archivo) {
         if (!archivo) return;
         if (!archivo.type.startsWith("image/") || archivo.size > 5 * 1024 * 1024) {
            Notify.create({ type: "negative", message: "Elige una imagen de hasta 5 MB." });
            return;
         }
         const anterior = this.imagenParaCambiar;
         const index = this.imagenesArray.indexOf(anterior);
         if (index < 0) return;
         if (anterior.esNueva) URL.revokeObjectURL(anterior.ruta);
         const ruta = URL.createObjectURL(archivo);
         // Nuevo objeto para no heredar el recorte ni la selección de la foto anterior.
         this.imagenesArray[index] = {
            imagenNum: anterior.imagenNum, imagen: ruta, ruta, archivo, esNueva: true,
         };
         this.anadirImagenDialog = false;
      },

      modImg(item) {
         this.inputImagen = null;
         this.imagenParaCambiar = item;
         this.anadirImagenDialog = true;
      },

      extrerImagenes(row) {
         this.imagenesArray = [];
         for (let img = 1; img <= 8; img++) {
            const propertyName = "imagen" + img;
            if (row[propertyName]) {
               // Usa URL para evitar problemas con barras
               const rutaCompleta = new URL(row[propertyName], this.link).href;

               let imgObj = {
                  imagen: row[propertyName],
                  imagenNum: propertyName,
                  id: row.media_files,
                  esNueva: false,
                  ruta: rutaCompleta, // ← URL correcta
               };

               // La API privada distingue recortes de fotografías de interior sin procesar.
               if (row.escenas?.[propertyName]) {
                  const { recorte, ...escena } = row.escenas[propertyName];
                  Object.assign(imgObj, { recorte: { id: recorte }, escena, aplicar: true, guardada: true });
               }
               this.imagenesArray.push(imgObj);
            }
         }
      },

      handleDialogClose() {
         this.showLoginUser = false;
         this.showInputUser = false;
      },

      loginearUsuario() {
         this.showLoginUser = true;
      },

      logOut() {
         store.dispatch("logout");
         Notify.create({ type: "positive", message: "Adios." });
         this.$router.push({ name: "principal-coches" });
      },
   },

   components: {
      EstiloTienda,
      RecorteFotos,
      InventarioGaraje,
      InputUser,
      loginUser,
      Footer_Layout,
      HeaderLayout,
      ContactoDirecto,
   },
});
</script>
