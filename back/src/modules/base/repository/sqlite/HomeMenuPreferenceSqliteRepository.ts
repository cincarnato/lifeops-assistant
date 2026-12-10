import {randomUUID} from 'node:crypto';
import {AbstractSqliteRepository} from '@drax/crud-back';
import type {SqliteTableField} from '@drax/common-back';
import type {IHomeMenuPreferenceRepository} from '../../interfaces/IHomeMenuPreferenceRepository.js';
import type {
    IHomeMenuPreference,
    IHomeMenuPreferenceBase,
    IHomeMenuSettings,
} from '../../interfaces/IHomeMenuPreference.js';

class HomeMenuPreferenceSqliteRepository
    extends AbstractSqliteRepository<IHomeMenuPreference, IHomeMenuPreferenceBase, IHomeMenuPreferenceBase>
    implements IHomeMenuPreferenceRepository {

    protected tableName = 'HomeMenuPreference';
    protected jsonFields = ['pinnedRoutes', 'hiddenRoutes'];
    protected tableFields: SqliteTableField[] = [
        {name: 'user', type: 'TEXT', unique: true, primary: false},
        {name: 'pinnedRoutes', type: 'TEXT', unique: false, primary: false},
        {name: 'hiddenRoutes', type: 'TEXT', unique: false, primary: false},
    ];

    async getForUser(user: string): Promise<IHomeMenuSettings> {
        const row = this.db.prepare(
            'SELECT pinnedRoutes, hiddenRoutes FROM HomeMenuPreference WHERE user = ?',
        ).get(user);
        return this.settingsFromRow(row);
    }

    async saveForUser(user: string, changes: IHomeMenuSettings): Promise<IHomeMenuSettings> {
        const row = this.db.prepare(`
            INSERT INTO HomeMenuPreference (_id, user, pinnedRoutes, hiddenRoutes)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(user) DO UPDATE SET
                pinnedRoutes = COALESCE(excluded.pinnedRoutes, HomeMenuPreference.pinnedRoutes),
                hiddenRoutes = COALESCE(excluded.hiddenRoutes, HomeMenuPreference.hiddenRoutes)
            RETURNING pinnedRoutes, hiddenRoutes
        `).get(randomUUID(), user,
            this.normalizeSqliteValue(changes.pinnedRoutes),
            this.normalizeSqliteValue(changes.hiddenRoutes));
        return this.settingsFromRow(row);
    }

    private settingsFromRow(row?: {pinnedRoutes: string | null; hiddenRoutes: string | null}): IHomeMenuSettings {
        return {
            pinnedRoutes: this.parseJsonValue(row?.pinnedRoutes) ?? undefined,
            hiddenRoutes: this.parseJsonValue(row?.hiddenRoutes) ?? undefined,
        };
    }
}

export default HomeMenuPreferenceSqliteRepository;
