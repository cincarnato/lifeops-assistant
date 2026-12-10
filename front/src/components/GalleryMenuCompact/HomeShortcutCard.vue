<script setup lang="ts">
import {useI18n} from 'vue-i18n'
import {useMenu} from '@/composables/useMenu'
import type {HomeShortcut} from '@/modules/base/pages/home/home-menu'

defineProps<{shortcut: HomeShortcut; pinned: boolean; featured?: boolean; disabled: boolean}>()
defineEmits<{togglePin: []}>()

const {t} = useI18n()
const {itemText} = useMenu()
</script>

<template>
  <v-card variant="flat" rounded="lg" class="home-shortcut h-100" :class="{'home-shortcut--featured': featured}">
    <router-link
      :to="shortcut.link"
      class="home-shortcut__link d-flex align-center ga-3 pa-3 text-decoration-none text-high-emphasis"
    >
      <v-avatar color="primary" variant="tonal" :size="featured ? 44 : 36" class="flex-shrink-0">
        <v-icon :icon="shortcut.icon" :size="featured ? 23 : 20" />
      </v-avatar>
      <span class="font-weight-medium">{{ itemText(shortcut) }}</span>
    </router-link>

    <v-btn
      :icon="pinned ? 'mdi-star' : 'mdi-star-outline'"
      :color="pinned ? 'primary' : undefined"
      :aria-label="t(pinned ? 'homeMenu.unpin' : 'homeMenu.pin', {item: itemText(shortcut)})"
      :aria-pressed="pinned"
      :title="t(pinned ? 'homeMenu.unpin' : 'homeMenu.pin', {item: itemText(shortcut)})"
      :disabled="disabled"
      variant="text"
      size="small"
      class="home-shortcut__star ma-1 align-self-center flex-shrink-0"
      @click="$emit('togglePin')"
    />
  </v-card>
</template>

<style scoped>
.home-shortcut {
  display: flex;
  border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgb(var(--v-theme-surface));
  transition: border-color 150ms ease, background-color 150ms ease;
}

.home-shortcut:focus-within,
.home-shortcut:hover {
  border-color: rgba(var(--v-theme-primary), .6);
  background: color-mix(in srgb, rgb(var(--v-theme-surface)), rgb(var(--v-theme-primary)) 6%);
}

.home-shortcut__link {
  flex: 1;
  min-width: 0;
  min-height: 74px;
  overflow-wrap: anywhere;
  line-height: 1.3;
}

.home-shortcut__link:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -3px;
  border-radius: inherit;
}

.home-shortcut--featured .home-shortcut__link {
  flex-direction: column;
  align-items: flex-start !important;
  justify-content: flex-start;
  min-height: 108px;
}

.home-shortcut--featured .home-shortcut__star {
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: 0;
}
</style>
