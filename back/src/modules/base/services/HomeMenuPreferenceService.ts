import {BadRequestError} from '@drax/common-back';
import type {IHomeMenuPreferenceRepository} from '../interfaces/IHomeMenuPreferenceRepository.js';
import {HomeMenuSettingsSchema} from '../schemas/HomeMenuPreferenceSchema.js';

class HomeMenuPreferenceService {
    constructor(private readonly repository: IHomeMenuPreferenceRepository) {}

    async getForUser(userId: string) {
        return HomeMenuSettingsSchema.parse(await this.repository.getForUser(userId));
    }

    async saveForUser(userId: string, input: unknown) {
        const result = HomeMenuSettingsSchema.strict().safeParse(input);
        if (!result.success || Object.keys(result.data).length === 0) {
            throw new BadRequestError('Invalid home menu preferences');
        }
        return HomeMenuSettingsSchema.parse(await this.repository.saveForUser(userId, result.data));
    }
}

export {HomeMenuPreferenceService};
