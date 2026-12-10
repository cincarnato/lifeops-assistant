<script setup lang="ts">
import {computed, ref, useId} from 'vue'
import {useI18n} from 'vue-i18n'
import {useMenu} from '@/composables/useMenu'
import type {HomeMenuGroup, HomeShortcut} from '@/modules/base/pages/home/home-menu'

const props = defineProps<{
  group?: HomeMenuGroup
  title: string
  shortcuts: HomeShortcut[]
  selected: string[]
  saving: boolean
  failed: boolean
}>()

const emit = defineEmits<{save: [routes: string[]]; close: []}>()
const {t} = useI18n()
const {itemText} = useMenu()

const titleId = useId()
const draft = ref([...props.selected])
const selectedShortcuts = computed(() =>
  draft.value.flatMap(route => {
    const shortcut = props.shortcuts.find(item => item.link.name === route)
    return shortcut ? [shortcut] : []
  }),
)
const choices = computed(() => props.shortcuts
  .filter(item => !draft.value.includes(item.link.name))
  .map(item => ({title: itemText.value(item), value: item.link.name})))

function add(route: string | null) {
  if (route) draft.value.push(route)
}

function remove(route: string) {
  draft.value = draft.value.filter(item => item !== route)
}

function move(index: number, direction: -1 | 1) {
  const target = index + direction
  if (!draft.value[index] || !draft.value[target]) return
  const [route] = draft.value.splice(index, 1)
  draft.value.splice(target, 0, route)
}
</script>

<template>
  <v-dialog
    :model-value="true"
    :persistent="saving"
    :aria-labelledby="titleId"
    max-width="620"
    scrollable
    @update:model-value="!$event && emit('close')"
  >
    <v-card rounded="lg">
      <v-card-title :id="titleId" tag="h2" class="text-wrap">{{ title }}</v-card-title>
      <v-card-text>
        <p class="mb-4 text-medium-emphasis">
          {{ t(group ? 'homeMenu.visibilityHelp' : 'homeMenu.editHelp') }}
        </p>

        <v-alert v-if="failed" type="error" variant="tonal" class="mb-4" role="alert">
          {{ t('homeMenu.saveError') }}
        </v-alert>

        <template v-if="group">
          <v-checkbox
            v-for="item in group.shortcuts"
            :key="item.link.name"
            v-model="draft"
            :value="item.link.name"
            :label="itemText(item)"
            :disabled="saving"
            density="compact"
            color="primary"
            hide-details
          />
        </template>

        <template v-else>
          <v-autocomplete
            v-if="choices.length"
            :items="choices"
            :label="t('homeMenu.addShortcut')"
            :disabled="saving"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            @update:model-value="add"
            :model-value="null"
          />

          <v-list v-if="selectedShortcuts.length" class="mt-2" lines="two">
            <v-list-item v-for="(item, index) in selectedShortcuts" :key="item.link.name" class="px-0">
              <v-list-item-title class="text-wrap">{{ itemText(item) }}</v-list-item-title>
              <template #append>
                <v-btn
                  icon="mdi-arrow-up"
                  variant="text"
                  size="small"
                  :disabled="index === 0 || saving"
                  :aria-label="t('homeMenu.moveUp', {item: itemText(item)})"
                  @click="move(index, -1)"
                />
                <v-btn
                  icon="mdi-arrow-down"
                  variant="text"
                  size="small"
                  :disabled="index === selectedShortcuts.length - 1 || saving"
                  :aria-label="t('homeMenu.moveDown', {item: itemText(item)})"
                  @click="move(index, 1)"
                />
                <v-btn
                  icon="mdi-close"
                  variant="text"
                  size="small"
                  :disabled="saving"
                  :aria-label="t('homeMenu.unpin', {item: itemText(item)})"
                  @click="remove(item.link.name)"
                />
              </template>
            </v-list-item>
          </v-list>
          <p v-else class="text-medium-emphasis mt-4">{{ t('homeMenu.emptyPinned') }}</p>
        </template>
      </v-card-text>

      <v-card-actions class="px-4 pb-4">
        <v-spacer />
        <v-btn :disabled="saving" @click="emit('close')">{{ t('homeMenu.cancel') }}</v-btn>
        <v-btn variant="flat" color="primary" :loading="saving" @click="emit('save', draft)">
          {{ t('homeMenu.save') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
