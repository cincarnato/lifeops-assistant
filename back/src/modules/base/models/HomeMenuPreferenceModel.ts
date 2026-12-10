import {mongoose} from '@drax/common-back';
import type {IHomeMenuPreferenceBase} from '../interfaces/IHomeMenuPreference.js';

const HomeMenuPreferenceSchema = new mongoose.Schema<Omit<IHomeMenuPreferenceBase, 'user'> & {
    user: mongoose.Types.ObjectId;
}>({
    user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true},
    pinnedRoutes: {type: [String], default: undefined},
    hiddenRoutes: {type: [String], default: undefined},
}, {timestamps: true});

const HomeMenuPreferenceModel = mongoose.model('HomeMenuPreference', HomeMenuPreferenceSchema, 'HomeMenuPreference');

export {HomeMenuPreferenceModel};
