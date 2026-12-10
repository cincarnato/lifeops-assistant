import type {IEntitySchema} from '@drax/arch';

const entitySchema: IEntitySchema = {
    module: 'base',
    name: 'HomeMenuPreference',
    apiBasePath: 'home-menu-preferences',
    apiTag: 'HomeMenuPreference',
    schema: {
        user: {
            type: 'ref',
            ref: 'User',
            refDisplay: 'username',
            required: true,
            unique: true,
        },
        pinnedRoutes: {type: 'array.string'},
        hiddenRoutes: {type: 'array.string'},
    },
};

export default entitySchema;
export {entitySchema};
