<script setup lang="ts">
import {Crud, useCrud} from '@drax/crud-vue'
import {formatDate} from '@drax/common-front'
import {useI18n} from 'vue-i18n'
import {useDisplay} from 'vuetify'
import type {ValidationRule} from 'vuetify'
import ServiceTransactionCrud from '../../cruds/ServiceTransactionCrud'

const entity = ServiceTransactionCrud.instance
const {operation} = useCrud(entity)
const {t} = useI18n()
const {smAndDown} = useDisplay()
</script>

<template>
  <crud :entity="entity">
    <template #toolbar>
      <v-btn
        :to="{name: 'ServicePaymentsPage'}"
        :aria-label="t('servicePayments.title')"
        :title="t('servicePayments.title')"
        :icon="smAndDown ? 'mdi-swap-horizontal' : undefined"
        :prepend-icon="smAndDown ? undefined : 'mdi-swap-horizontal'"
        variant="text"
        class="text-none"
      >
        <template v-if="!smAndDown" #default>{{ t('servicePayments.title') }}</template>
      </v-btn>
    </template>
    <template #field.status="{field, modelValue, setValue}">
      <v-select
        :model-value="modelValue"
        :label="t('servicetransaction.field.status')"
        :items="field.enum?.map((value: string) => ({title: t(`servicetransaction.status.${value}`), value}))"
        :rules="entity.getRule(field.name) as ValidationRule[]"
        :readonly="operation === 'view' || operation === 'delete'"
        variant="outlined"
        @update:model-value="setValue"
      />
    </template>
    <template #item.service="{value}">{{ value?.name }}</template>
    <template #item.status="{value}">{{ t(`servicetransaction.status.${value}`) }}</template>
    <template #item.paidAt="{value}">{{ value ? formatDate(value) : '—' }}</template>
  </crud>
</template>
