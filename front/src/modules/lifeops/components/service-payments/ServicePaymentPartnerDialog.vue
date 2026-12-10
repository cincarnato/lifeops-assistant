<script setup lang="ts">
import {ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import BusinessPartnerProvider from '../../providers/BusinessPartnerProvider'
import type {IBusinessPartner} from '../../interfaces/IBusinessPartner'

const props = defineProps<{partnerId: string; partnerName: string}>()
const {t} = useI18n()
const open = ref(false)
const loading = ref(false)
const error = ref(false)
const partner = ref<IBusinessPartner>()
const copyFeedback = ref('')
const groups = [
  {title: 'FACTURACION', fields: ['legalName', 'taxCondition', 'taxIdType', 'taxIdNumber', 'taxAddress', 'taxEmail']},
  {title: 'PAYMENTS', fields: ['bankName', 'bankAccount', 'bankAlias', 'bankCbu', 'paymentReceiptEmail', 'paymentReceiptUrl']},
] as const

function safeReceiptUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
  } catch {
    // A value that is not an absolute URL is displayed as text.
  }
}

async function load() {
  loading.value = true
  error.value = false
  partner.value = undefined
  copyFeedback.value = ''
  try {
    partner.value = await BusinessPartnerProvider.instance.findById(props.partnerId)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

watch(open, value => {
  if (value && !loading.value) void load()
})

async function copy(value: string) {
  copyFeedback.value = ''
  try {
    await navigator.clipboard.writeText(value)
    copyFeedback.value = t('servicePayments.copied')
  } catch {
    copyFeedback.value = t('servicePayments.copyError')
  }
}
</script>

<template>
  <v-dialog v-model="open" max-width="760" scrollable>
    <template #activator="{props: activatorProps}">
      <v-btn
        v-bind="activatorProps"
        :aria-label="`${t('servicePayments.partnerDetails')} · ${partnerName}`"
        variant="text"
        size="small"
        prepend-icon="mdi-card-account-details-outline"
      >
        {{ t('servicePayments.partnerDetails') }}
      </v-btn>
    </template>

    <v-card>
      <v-card-title class="pt-5 text-wrap">{{ partnerName }}</v-card-title>
      <v-card-subtitle class="pb-3">{{ t('servicePayments.partnerDetails') }}</v-card-subtitle>
      <v-divider />
      <v-card-text>
        <v-progress-linear v-if="loading" indeterminate color="primary" />
        <v-alert v-else-if="error" type="error" variant="tonal">
          {{ t('servicePayments.partnerError') }}
          <template #append>
            <v-btn variant="text" @click="load">{{ t('servicePayments.retry') }}</v-btn>
          </template>
        </v-alert>
        <template v-else-if="partner">
          <v-row>
            <v-col v-for="group in groups" :key="group.title" cols="12" sm="6">
              <h3 class="text-subtitle-1 font-weight-bold mb-3">{{ t(`businesspartner.tabs.${group.title}`) }}</h3>
              <p v-if="!group.fields.some(field => partner?.[field])" class="text-medium-emphasis">
                {{ t('servicePayments.noDetails') }}
              </p>
              <dl v-else>
                <template v-for="field in group.fields" :key="field">
                  <div v-if="partner[field]" class="mb-3">
                    <dt class="text-caption text-medium-emphasis">{{ t(`businesspartner.field.${field}`) }}</dt>
                    <dd class="d-flex align-center ga-2 text-break">
                      <a
                        v-if="field === 'paymentReceiptUrl' && safeReceiptUrl(partner[field])"
                        :href="safeReceiptUrl(partner[field])"
                        target="_blank"
                        rel="noopener noreferrer"
                      >{{ partner[field] }}</a>
                      <span v-else>{{ partner[field] }}</span>
                      <v-btn
                        v-if="field === 'bankCbu' || field === 'bankAlias' || field === 'bankAccount'"
                        :aria-label="t('servicePayments.copy', {field: t(`businesspartner.field.${field}`)})"
                        icon="mdi-content-copy"
                        variant="text"
                        density="comfortable"
                        size="small"
                        @click="copy(partner[field])"
                      />
                    </dd>
                  </div>
                </template>
              </dl>
            </v-col>
          </v-row>
          <p role="status" class="text-body-2">{{ copyFeedback }}</p>
        </template>
      </v-card-text>
      <v-divider />
      <v-card-actions>
        <v-spacer />
        <v-btn @click="open = false">{{ t('servicePayments.close') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
