import type {FastifyPluginAsync} from 'fastify';
import {z} from 'zod';
import HomeMenuPreferenceController from '../controllers/HomeMenuPreferenceController.js';
import {HomeMenuSettingsSchema} from '../schemas/HomeMenuPreferenceSchema.js';

const HomeMenuPreferenceRoutes: FastifyPluginAsync = async fastify => {
    const controller = new HomeMenuPreferenceController();
    const path = '/api/home-menu-preferences/me';
    const settings = z.toJSONSchema(HomeMenuSettingsSchema, {target: 'openapi-3.0'});
    const patchBody = z.toJSONSchema(HomeMenuSettingsSchema.strict(), {target: 'openapi-3.0'});
    const schema = {tags: ['HomeMenuPreference'], response: {200: settings}};

    fastify.get(path, {schema}, request => controller.get(request));
    fastify.patch(path, {schema: {...schema, body: patchBody}}, request => controller.save(request));
};

export default HomeMenuPreferenceRoutes;
