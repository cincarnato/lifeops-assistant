import {COMMON, CommonConfig, DraxConfig} from '@drax/common-back';
import HomeMenuPreferenceMongoRepository from '../../repository/mongo/HomeMenuPreferenceMongoRepository.js';
import HomeMenuPreferenceSqliteRepository from '../../repository/sqlite/HomeMenuPreferenceSqliteRepository.js';
import {HomeMenuPreferenceService} from '../../services/HomeMenuPreferenceService.js';

class HomeMenuPreferenceServiceFactory {
    private static service: HomeMenuPreferenceService;

    static get instance(): HomeMenuPreferenceService {
        if (!this.service) {
            switch (DraxConfig.getOrLoad(CommonConfig.DbEngine)) {
                case COMMON.DB_ENGINES.MONGODB:
                    this.service = new HomeMenuPreferenceService(new HomeMenuPreferenceMongoRepository());
                    break;
                case COMMON.DB_ENGINES.SQLITE: {
                    const repository = new HomeMenuPreferenceSqliteRepository(DraxConfig.getOrLoad(CommonConfig.SqliteDbFile));
                    repository.build();
                    this.service = new HomeMenuPreferenceService(repository);
                    break;
                }
                default:
                    throw new Error('Unsupported database engine for home menu preferences');
            }
        }
        return this.service;
    }
}

export default HomeMenuPreferenceServiceFactory;
