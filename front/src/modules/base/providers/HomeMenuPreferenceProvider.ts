import {HttpRestClientFactory} from '@drax/common-front'
import type {IHomeMenuSettings} from '../interfaces/IHomeMenuSettings'

const path = '/api/home-menu-preferences/me'

export const homeMenuPreferenceProvider = {
  async get(): Promise<IHomeMenuSettings> {
    return await HttpRestClientFactory.getInstance().get(path) as IHomeMenuSettings
  },
  async save(changes: IHomeMenuSettings): Promise<IHomeMenuSettings> {
    return await HttpRestClientFactory.getInstance().patch(path, changes) as IHomeMenuSettings
  },
}
