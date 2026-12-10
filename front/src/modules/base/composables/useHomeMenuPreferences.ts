import {computed, ref, watch} from 'vue'
import type {IAuthFullUser} from '@drax/identity-front'
import {useAuthStore} from '@drax/identity-vue'
import type {IHomeMenuSettings} from '../interfaces/IHomeMenuSettings'
import {homeMenuPreferenceProvider} from '../providers/HomeMenuPreferenceProvider'

export function useHomeMenuPreferences() {
  const auth = useAuthStore()
  const userId = computed(() => {
    // The profile endpoint can return the repository's _id without the id virtual.
    const user: (IAuthFullUser & {_id?: string}) | null = auth.authUser
    return user?._id ?? user?.id
  })
  const settings = ref<IHomeMenuSettings>({})
  const loaded = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<'loadError' | 'saveError'>()
  let session = 0

  async function load() {
    const current = ++session
    settings.value = {}
    loaded.value = false
    saving.value = false
    error.value = undefined
    loading.value = !!userId.value
    if (!userId.value) return

    try {
      const result = await homeMenuPreferenceProvider.get()
      if (session !== current) return
      settings.value = result
      loaded.value = true
    } catch {
      if (session === current) error.value = 'loadError'
    } finally {
      if (session === current) loading.value = false
    }
  }

  async function save(changes: IHomeMenuSettings): Promise<boolean> {
    if (!loaded.value || saving.value) return false

    const current = session
    saving.value = true
    error.value = undefined
    try {
      const result = await homeMenuPreferenceProvider.save(changes)
      if (session !== current) return false
      settings.value = result
      return true
    } catch {
      if (session === current) error.value = 'saveError'
      return false
    } finally {
      if (session === current) saving.value = false
    }
  }

  watch(userId, load, {immediate: true})

  return {settings, loaded, loading, saving, error, load, save}
}
