import {UnauthorizedError} from '@drax/common-back';
import type {FastifyRequest} from 'fastify';
import HomeMenuPreferenceServiceFactory from '../factory/services/HomeMenuPreferenceServiceFactory.js';

class HomeMenuPreferenceController {
    get(request: FastifyRequest) {
        const userId = this.userId(request);
        return HomeMenuPreferenceServiceFactory.instance.getForUser(userId);
    }

    save(request: FastifyRequest) {
        const userId = this.userId(request);
        return HomeMenuPreferenceServiceFactory.instance.saveForUser(userId, request.body);
    }

    private userId(request: FastifyRequest): string {
        if (!request.authUser?.id) {
            throw new UnauthorizedError();
        }
        return request.authUser.id;
    }
}

export default HomeMenuPreferenceController;
