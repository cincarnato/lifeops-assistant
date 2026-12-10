import {HomeMenuPreferenceModel} from '../../models/HomeMenuPreferenceModel.js';
import type {IHomeMenuPreferenceRepository} from '../../interfaces/IHomeMenuPreferenceRepository.js';
import type {IHomeMenuSettings} from '../../interfaces/IHomeMenuPreference.js';

const settingsProjection = {pinnedRoutes: 1, hiddenRoutes: 1, _id: 0};

class HomeMenuPreferenceMongoRepository implements IHomeMenuPreferenceRepository {
    async getForUser(user: string): Promise<IHomeMenuSettings> {
        return await HomeMenuPreferenceModel.findOne({user}, settingsProjection).lean() ?? {};
    }

    async saveForUser(user: string, changes: IHomeMenuSettings): Promise<IHomeMenuSettings> {
        await HomeMenuPreferenceModel.init();
        return await HomeMenuPreferenceModel.findOneAndUpdate(
            {user},
            {$set: changes},
            {upsert: true, new: true, projection: settingsProjection},
        ).lean();
    }
}

export default HomeMenuPreferenceMongoRepository;
