<template>
  <router-view :key="$route.query.tienda || null" />
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'App'
})
</script>
