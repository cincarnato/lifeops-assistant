import {z} from 'zod';

const RouteNamesSchema = z.array(z.string().min(1).max(128))
    .max(512)
    .refine(routes => new Set(routes).size === routes.length);

const HomeMenuSettingsSchema = z.object({
    pinnedRoutes: RouteNamesSchema.optional(),
    hiddenRoutes: RouteNamesSchema.optional(),
});

const HomeMenuPreferenceBaseSchema = HomeMenuSettingsSchema.extend({
    user: z.string().min(1),
});

const HomeMenuPreferenceSchema = HomeMenuPreferenceBaseSchema.extend({
    _id: z.string(),
    user: z.object({_id: z.string(), username: z.string()}),
});

export default HomeMenuPreferenceSchema;
export {HomeMenuPreferenceSchema, HomeMenuPreferenceBaseSchema, HomeMenuSettingsSchema};
