import type {IHomeMenuSettings} from './IHomeMenuPreference.js';

interface IHomeMenuPreferenceRepository {
    getForUser(userId: string): Promise<IHomeMenuSettings>;
    saveForUser(userId: string, changes: IHomeMenuSettings): Promise<IHomeMenuSettings>;
}

export type {IHomeMenuPreferenceRepository};
