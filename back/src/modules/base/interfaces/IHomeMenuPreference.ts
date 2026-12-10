import type {z} from 'zod';
import type {
    HomeMenuPreferenceBaseSchema,
    HomeMenuPreferenceSchema,
    HomeMenuSettingsSchema,
} from '../schemas/HomeMenuPreferenceSchema.js';

type IHomeMenuPreferenceBase = z.infer<typeof HomeMenuPreferenceBaseSchema>;
type IHomeMenuPreference = z.infer<typeof HomeMenuPreferenceSchema>;
type IHomeMenuSettings = z.infer<typeof HomeMenuSettingsSchema>;

export type {IHomeMenuPreferenceBase, IHomeMenuPreference, IHomeMenuSettings};
