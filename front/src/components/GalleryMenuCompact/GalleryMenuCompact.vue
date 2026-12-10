<script setup lang="ts">
import {computed, reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {useMenu} from '@/composables/useMenu'
import {useHomeMenuPreferences} from '@/modules/base/composables/useHomeMenuPreferences'
import {buildHomeMenu, defaultPinnedRoutes} from '@/modules/base/pages/home/home-menu'
import type {HomeMenuGroup} from '@/modules/base/pages/home/home-menu'
import type {MenuItem} from '@/types/menu'
import HomeMenuPreferencesDialog from './HomeMenuPreferencesDialog.vue'
import HomeShortcutCard from './HomeShortcutCard.vue'

const props = defineProps<{menu: MenuItem[]}>()
const {t, te} = useI18n()
const {isGranted} = useMenu()
const router = useRouter()
const {settings, loaded, loading, saving, error, load, save} = useHomeMenuPreferences()

const groups = computed(() => buildHomeMenu(props.menu, item => {
  if (!isGranted(item)) return false
  if (!item.link) return true
  if (!router.hasRoute(item.link.name)) return false
  const {auth, permission} = router.resolve(item.link).meta
  return isGranted({
    ...item,
    auth: auth === true,
    permission: typeof permission === 'string' ? permission : undefined,
  })
}))
const shortcuts = computed(() => groups.value.flatMap(group => group.shortcuts))
const byRoute = computed(() => new Map(shortcuts.value.map(item => [item.link.name, item])))
const pinnedIds = computed(() => settings.value.pinnedRoutes ?? defaultPinnedRoutes)
const pinnedShortcuts = computed(() => pinnedIds.value.flatMap(route => {
  const item = byRoute.value.get(route)
  return item ? [item] : []
}))
const hiddenRoutes = computed(() => new Set(settings.value.hiddenRoutes))
const sections = computed(() => groups.value.map(group => ({
  ...group,
  visible: group.shortcuts.filter(item => !hiddenRoutes.value.has(item.link.name)),
})))
const expanded = reactive<Record<string, boolean>>({})
const dialog = ref<'pinned' | HomeMenuGroup>()
const dialogError = ref(false)

const editingGroup = computed(() => typeof dialog.value === 'object' ? dialog.value : undefined)
const selection = computed(() => editingGroup.value
  ? editingGroup.value.shortcuts.filter(item => !hiddenRoutes.value.has(item.link.name)).map(item => item.link.name)
  : pinnedShortcuts.value.map(item => item.link.name))

function groupTitle(group: HomeMenuGroup) {
  const key = `homeMenu.groups.${group.id}.title`
  return te(key) ? t(key) : group.id
}

function isOpen(group: HomeMenuGroup) {
  return expanded[group.id] ?? !!group.initiallyOpen
}

function openDialog(target: 'pinned' | HomeMenuGroup) {
  dialogError.value = false
  dialog.value = target
}

async function togglePin(route: string) {
  const next = pinnedIds.value.includes(route)
    ? pinnedIds.value.filter(id => id !== route)
    : [...pinnedIds.value, route]
  await save({pinnedRoutes: next})
}

async function saveDialog(routes: string[]) {
  dialogError.value = false
  const group = editingGroup.value
  const result = group
    ? await save({
      hiddenRoutes: [
        ...[...hiddenRoutes.value].filter(route => !group.shortcuts.some(item => item.link.name === route)),
        ...group.shortcuts.filter(item => !routes.includes(item.link.name)).map(item => item.link.name),
      ],
    })
    : await save({
      pinnedRoutes: [...routes, ...pinnedIds.value.filter(route => !byRoute.value.has(route))],
    })
  if (result) dialog.value = undefined
  else dialogError.value = true
}
</script>

<template>
  <v-container fluid class="px-4 px-sm-6 px-lg-8 py-6 py-md-8">
    <header class="mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('homeMenu.title') }}</h1>
    </header>

    <section class="home-featured pa-4 pa-sm-6 rounded-xl mb-8" aria-labelledby="home-featured-heading">
      <div class="d-flex align-start justify-space-between flex-wrap ga-3 mb-4">
        <div class="d-flex align-start ga-3">
          <v-avatar color="primary" variant="tonal" rounded="lg" size="44">
            <v-icon icon="mdi-star-four-points-outline" />
          </v-avatar>
          <div>
            <h2 id="home-featured-heading" class="text-h6 font-weight-bold">{{ t('homeMenu.featured') }}</h2>
            <p class="text-body-2 text-medium-emphasis">{{ t('homeMenu.featuredHelp') }}</p>
          </div>
        </div>

        <v-btn
          prepend-icon="mdi-pencil-outline"
          variant="outlined"
          :disabled="!loaded || saving || !shortcuts.length"
          @click="openDialog('pinned')"
        >
          {{ t('homeMenu.editFeatured') }}
        </v-btn>
      </div>

      <v-row v-if="pinnedShortcuts.length" dense>
        <v-col v-for="item in pinnedShortcuts" :key="item.link.name" cols="6" sm="4" lg="2">
          <HomeShortcutCard
            :shortcut="item"
            :disabled="!loaded || saving"
            pinned
            featured
            @toggle-pin="togglePin(item.link.name)"
          />
        </v-col>
      </v-row>
      <p v-else class="text-medium-emphasis">{{ t('homeMenu.emptyPinned') }}</p>
    </section>

    <v-progress-linear v-if="loading || saving" indeterminate color="primary" :aria-label="t('homeMenu.syncing')" />
    <v-alert v-if="error && !dialog" type="error" variant="tonal" class="mb-4" role="alert">
      {{ t(`homeMenu.${error}`) }}
      <template v-if="error === 'loadError'" #append>
        <v-btn variant="text" @click="load">{{ t('homeMenu.retry') }}</v-btn>
      </template>
    </v-alert>

    <div class="d-flex flex-column ga-4">
      <section
        v-for="group in sections"
        :key="group.id"
        :aria-labelledby="`home-group-heading-${group.id}`"
        class="home-group rounded-xl pa-4 pa-sm-5"
      >
        <header class="d-flex align-start align-sm-center ga-2">
          <div class="d-flex align-start align-sm-center ga-3 flex-grow-1">
            <v-avatar variant="tonal" rounded="lg" size="42" class="flex-shrink-0">
              <v-icon :icon="group.icon" size="22" />
            </v-avatar>
            <div>
              <h2 :id="`home-group-heading-${group.id}`" class="text-h6 font-weight-bold">{{ groupTitle(group) }}</h2>
              <p v-if="te(`homeMenu.groups.${group.id}.description`)" class="text-body-2 text-medium-emphasis">
                {{ t(`homeMenu.groups.${group.id}.description`) }}
              </p>
            </div>
          </div>

          <v-btn
            icon="mdi-cog-outline"
            variant="text"
            :title="t('homeMenu.configure', {group: groupTitle(group)})"
            :aria-label="t('homeMenu.configure', {group: groupTitle(group)})"
            :disabled="!loaded || saving"
            @click="openDialog(group)"
          />
          <v-btn
            :icon="isOpen(group) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
            variant="text"
            :aria-label="t(isOpen(group) ? 'homeMenu.collapse' : 'homeMenu.expand', {group: groupTitle(group)})"
            :aria-expanded="isOpen(group)"
            :aria-controls="`home-group-${group.id}`"
            @click="expanded[group.id] = !isOpen(group)"
          />
        </header>

        <v-expand-transition>
          <div v-show="isOpen(group)" :id="`home-group-${group.id}`" class="mt-4">
            <v-row v-if="group.visible.length" dense>
              <v-col v-for="item in group.visible" :key="item.link.name" cols="12" sm="6" md="4" lg="3">
                <HomeShortcutCard
                  :shortcut="item"
                  :pinned="pinnedIds.includes(item.link.name)"
                  :disabled="!loaded || saving"
                  @toggle-pin="togglePin(item.link.name)"
                />
              </v-col>
            </v-row>
            <p v-else class="text-body-2 text-medium-emphasis">{{ t('homeMenu.emptyGroup') }}</p>
          </div>
        </v-expand-transition>
      </section>
    </div>

    <HomeMenuPreferencesDialog
      v-if="dialog"
      :group="editingGroup"
      :title="editingGroup ? t('homeMenu.configure', {group: groupTitle(editingGroup)}) : t('homeMenu.editFeatured')"
      :shortcuts="shortcuts"
      :selected="selection"
      :saving="saving"
      :failed="dialogError"
      @close="dialog = undefined"
      @save="saveDialog"
    />
  </v-container>
</template>

<style scoped>
.home-featured {
  border: thin solid rgba(var(--v-theme-primary), .28);
  background: linear-gradient(120deg, rgba(var(--v-theme-primary), .13), rgba(var(--v-theme-primary), .035));
}

.home-group {
  border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: color-mix(in srgb, rgb(var(--v-theme-background)), rgb(var(--v-theme-surface)) 65%);
}
</style>
