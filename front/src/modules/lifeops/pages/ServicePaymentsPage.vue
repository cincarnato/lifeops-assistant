<script setup lang="ts">
import {computed} from 'vue'
import {useAuth} from '@drax/identity-vue'
import {useI18n} from 'vue-i18n'
import ServicePaymentPartnerDialog from '../components/service-payments/ServicePaymentPartnerDialog.vue'
import {useServicePayments} from '../composables/useServicePayments'

const {t, locale} = useI18n()
const {hasPermission} = useAuth()
const canViewPartner = computed(() => hasPermission('businesspartner:view'))
const {period, status, sections, loading, loadError, saving, notice, scope, load, setPeriod, shiftMonth, setStatus} = useServicePayments()
const amounts = computed(() => new Intl.NumberFormat(locale.value, {minimumFractionDigits: 2, maximumFractionDigits: 2}))
const dates = computed(() => new Intl.DateTimeFormat(locale.value, {dateStyle: 'medium'}))
</script>

<template>
  <v-container class="service-payments py-6 py-md-10">
    <header class="d-flex flex-wrap align-start justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-2">{{ t('servicePayments.title') }}</h1>
        <p class="text-body-2 text-medium-emphasis">{{ t('servicePayments.description') }}</p>
      </div>
      <v-btn
        :to="{name: 'ServiceTransactionCrudPage'}"
        prepend-icon="mdi-table"
        variant="outlined"
        class="text-none"
      >
        {{ t('servicePayments.openCrud') }}
      </v-btn>
    </header>

    <v-sheet rounded="lg" border class="d-flex flex-wrap align-center justify-space-between ga-3 pa-3 mb-5">
      <div class="d-flex align-center ga-1">
        <v-btn
          :aria-label="t('servicePayments.previousMonth')"
          :disabled="!!saving.size"
          icon="mdi-chevron-left"
          variant="text"
          size="small"
          @click="shiftMonth(-1)"
        />
        <v-text-field
          :model-value="period"
          :label="t('servicePayments.period')"
          :disabled="!!saving.size"
          class="period-input"
          type="month"
          min="0001-01"
          max="9999-12"
          variant="outlined"
          density="compact"
          hide-details
          @change="setPeriod($event.target.value)"
        />
        <v-btn
          :aria-label="t('servicePayments.nextMonth')"
          :disabled="!!saving.size"
          icon="mdi-chevron-right"
          variant="text"
          size="small"
          @click="shiftMonth(1)"
        />
      </div>
      <div class="d-flex flex-wrap align-center ga-2">
        <v-btn-toggle v-model="status" mandatory density="compact" variant="outlined" divided>
          <v-btn value="PENDING" class="text-none">{{ t('servicePayments.pending') }}</v-btn>
          <v-btn value="PAID" class="text-none">{{ t('servicePayments.settled') }}</v-btn>
        </v-btn-toggle>
        <v-btn
          :aria-label="t('servicePayments.refresh')"
          :disabled="loading || !!saving.size"
          icon="mdi-refresh"
          variant="text"
          size="small"
          @click="load"
        />
      </div>
    </v-sheet>

    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <v-alert v-else-if="loadError" type="error" variant="tonal">
      {{ t('servicePayments.loadError') }}
      <template #append>
        <v-btn variant="text" @click="load">{{ t('servicePayments.retry') }}</v-btn>
      </template>
    </v-alert>
    <v-row v-else :key="scope">
      <v-col v-for="{type, items, total} in sections" :key="type" cols="12" md="6">
        <v-sheet tag="section" rounded="lg" border class="overflow-hidden" :aria-labelledby="`payments-${type}`">
          <header class="d-flex align-center justify-space-between flex-wrap ga-3 pa-4">
            <div class="d-flex align-center ga-3">
              <v-avatar
                :color="type === 'EXPENSE' ? 'warning' : 'success'"
                :icon="type === 'EXPENSE' ? 'mdi-arrow-top-right' : 'mdi-arrow-bottom-left'"
                variant="tonal"
                rounded="lg"
                aria-hidden="true"
              />
              <div>
                <h2 :id="`payments-${type}`" class="text-h6">{{ t(`servicePayments.${type}.title`) }}</h2>
                <p class="text-caption text-medium-emphasis">{{ t(`servicePayments.${type}.${status === 'PENDING' ? 'pending' : 'settled'}`) }}</p>
              </div>
            </div>
            <div class="d-flex align-center ga-2">
              <strong class="text-h6 font-weight-bold">{{ amounts.format(total) }}</strong>
              <v-chip size="small" variant="tonal">{{ items.length }}</v-chip>
            </div>
          </header>
          <v-divider />
          <p v-if="!items.length" class="pa-4 text-body-2 text-medium-emphasis">
            {{ t(`servicePayments.${type}.${status === 'PENDING' ? 'emptyPending' : 'emptySettled'}`) }}
          </p>
          <ul v-else class="transaction-list">
            <li v-for="(item, index) in items" :key="item._id">
              <v-divider v-if="index" />
              <div class="pa-4">
                <div class="d-flex align-start justify-space-between ga-3">
                  <div class="text-break">
                    <h3 class="text-subtitle-1 font-weight-bold">{{ item.service.name }}</h3>
                    <p class="text-body-2 text-medium-emphasis">{{ item.service.businessPartner?.name }}</p>
                  </div>
                  <strong class="text-body-1 font-weight-bold">{{ amounts.format(item.amount) }}</strong>
                </div>
                <div v-if="item.paidAt" class="text-caption text-medium-emphasis mt-2">
                  {{ t(`servicePayments.${type}.recordedAt`, {date: dates.format(new Date(item.paidAt))}) }}
                </div>
                <div class="d-flex flex-wrap align-center justify-space-between ga-2 mt-3">
                  <v-btn
                    :color="item.status === 'PENDING' ? (type === 'EXPENSE' ? 'primary' : 'success') : undefined"
                    :variant="item.status === 'PENDING' ? 'flat' : 'outlined'"
                    :prepend-icon="item.status === 'PENDING' ? 'mdi-check' : 'mdi-undo'"
                    :loading="saving.has(item._id)"
                    :disabled="saving.has(item._id)"
                    size="small"
                    class="text-none"
                    @click="setStatus(item, item.status === 'PENDING' ? 'PAID' : 'PENDING')"
                  >
                    {{ t(item.status === 'PENDING' ? `servicePayments.${type}.action` : 'servicePayments.undo') }}
                  </v-btn>
                  <ServicePaymentPartnerDialog
                    v-if="canViewPartner && item.service.businessPartner?._id"
                    :partner-id="item.service.businessPartner._id"
                    :partner-name="item.service.businessPartner.name"
                  />
                </div>
              </div>
            </li>
          </ul>
        </v-sheet>
      </v-col>
    </v-row>

    <v-snackbar
      :model-value="!!notice"
      :color="notice?.error ? 'error' : undefined"
      :timeout="7000"
      @update:model-value="value => { if (!value) notice = null }"
    >
      {{ notice?.message }}
      <template #actions>
        <v-btn
          v-if="notice?.undo"
          :disabled="loading || loadError"
          variant="text"
          @click="setStatus(notice.undo, 'PENDING')"
        >
          {{ t('servicePayments.undo') }}
        </v-btn>
        <v-btn :aria-label="t('servicePayments.close')" icon="mdi-close" variant="text" @click="notice = null" />
      </template>
    </v-snackbar>
  </v-container>
</template>

<style scoped>
.service-payments {
  max-width: 1140px;
}

.period-input {
  min-width: 180px;
}

.transaction-list {
  list-style: none;
  padding: 0;
}
</style>
