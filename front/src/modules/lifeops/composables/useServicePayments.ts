import {computed, ref, watch} from 'vue'
import {useAuthStore} from '@drax/identity-vue'
import {useI18n} from 'vue-i18n'
import {currentPeriod} from '../components/command-center/commandCenter'
import type {IServiceTransaction, ServiceTransactionStatus} from '../interfaces/IServiceTransaction'
import ServiceTransactionProvider from '../providers/ServiceTransactionProvider'

export function useServicePayments() {
  const provider = ServiceTransactionProvider.instance
  const auth = useAuthStore()
  const {t, locale} = useI18n()
  const period = ref(currentPeriod())
  const status = ref<ServiceTransactionStatus>('PENDING')
  const transactions = ref<IServiceTransaction[]>([])
  const loading = ref(true)
  const loadError = ref(false)
  const saving = ref(new Set<string>())
  const notice = ref<{message: string; error?: boolean; undo?: IServiceTransaction} | null>(null)
  const scope = computed(() => [auth.authUser?.id, auth.authUser?.tenant?._id].join(':'))
  let loadVersion = 0

  const sections = computed(() => (['EXPENSE', 'INCOME'] as const).map(type => {
    const items = transactions.value.filter(item => item.service.type === type && item.status === status.value)
    items.sort((a, b) => a.service.name.localeCompare(b.service.name, locale.value))
    return {type, items, total: items.reduce((sum, item) => sum + item.amount, 0)}
  }))

  async function load() {
    const version = ++loadVersion
    loading.value = true
    loadError.value = false
    try {
      const result = await provider.monthly(period.value)
      if (version === loadVersion) transactions.value = result.transactions
    } catch {
      if (version === loadVersion) loadError.value = true
    } finally {
      if (version === loadVersion) loading.value = false
    }
  }

  watch([period, scope], () => {
    transactions.value = []
    notice.value = null
    void load()
  }, {immediate: true, flush: 'sync'})

  function setPeriod(value: string) {
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(value) && !saving.value.size) period.value = value
  }

  function shiftMonth(offset: number) {
    const month = new Date(`${period.value}-01T12:00:00Z`)
    month.setUTCMonth(month.getUTCMonth() + offset)
    setPeriod(month.toISOString().slice(0, 7))
  }

  async function setStatus(item: IServiceTransaction, nextStatus: ServiceTransactionStatus) {
    if (loading.value || loadError.value || saving.value.has(item._id)) return
    const version = loadVersion
    saving.value.add(item._id)
    notice.value = null
    try {
      const updated = await provider.updatePartial(item._id, {status: nextStatus})
      if (version !== loadVersion) return
      transactions.value = transactions.value.map(row => row._id === updated._id ? updated : row)
      notice.value = nextStatus === 'PAID'
        ? {message: t(`servicePayments.${updated.service.type}.recorded`), undo: updated}
        : {message: t('servicePayments.reopened')}
    } catch {
      if (version === loadVersion) {
        notice.value = {message: t('servicePayments.saveError', {service: item.service.name}), error: true}
      }
    } finally {
      saving.value.delete(item._id)
    }
  }

  return {period, status, sections, loading, loadError, saving, notice, scope, load, setPeriod, shiftMonth, setStatus}
}
