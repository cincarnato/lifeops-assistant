import {afterAll, beforeAll, describe, expect, it} from 'vitest';
import HomeMenuPreferenceRoutes from '../../../../src/modules/base/routes/HomeMenuPreferenceRoutes.js';
import TestSetup from '../../../setup/TestSetup';

const url = '/api/home-menu-preferences/me';
const setup = new TestSetup({routes: [HomeMenuPreferenceRoutes]});

describe('Home menu preferences', () => {
    beforeAll(async () => {
        await setup.setup();
    }, 30_000);

    afterAll(async () => {
        await setup.fastifyInstance.close();
        await setup.dropAndClose();
    });

    it('requires authentication for reads and writes', async () => {
        const server = setup.fastifyInstance;
        const responses = await Promise.all([
            server.inject({method: 'GET', url}),
            server.inject({method: 'PATCH', url, payload: {pinnedRoutes: []}}),
        ]);
        expect(responses.map(response => response.statusCode)).toEqual([401, 401]);
    });

    it('stores ordered pins and visibility per account across sessions', async () => {
        const server = setup.fastifyInstance;
        const {accessToken} = await setup.rootUserLogin();
        const headers = {authorization: `Bearer ${accessToken}`};
        const pins = ['ServiceCrudPage', 'TaskCrudPage'];
        const hidden = ['TaskScheduleCrudPage'];

        expect((await server.inject({method: 'GET', url, headers})).json()).toEqual({});
        const updates = await Promise.all([
            server.inject({method: 'PATCH', url, headers, payload: {pinnedRoutes: pins}}),
            server.inject({method: 'PATCH', url, headers, payload: {hiddenRoutes: hidden}}),
        ]);
        for (const response of updates) {
            expect(response.statusCode, response.body).toBe(200);
        }

        const nextSession = await setup.rootUserLogin();
        const reloaded = await server.inject({
            method: 'GET', url, headers: {authorization: `Bearer ${nextSession.accessToken}`},
        });
        expect(reloaded.json()).toEqual({pinnedRoutes: pins, hiddenRoutes: hidden});

        const otherUser = await setup.basicUserLogin();
        const otherHeaders = {authorization: `Bearer ${otherUser.accessToken}`};
        expect((await server.inject({method: 'GET', url, headers: otherHeaders})).json()).toEqual({});
        const firstVisibilityUpdate = await server.inject({
            method: 'PATCH', url, headers: otherHeaders, payload: {hiddenRoutes: hidden},
        });
        expect(firstVisibilityUpdate.json()).toEqual({hiddenRoutes: hidden});

        const removed = await server.inject({method: 'PATCH', url, headers, payload: {pinnedRoutes: []}});
        expect(removed.json()).toEqual({pinnedRoutes: [], hiddenRoutes: hidden});
    });

    it('rejects invalid settings and user overrides', async () => {
        const {accessToken} = await setup.rootUserLogin();
        for (const payload of [
            {},
            {pinnedRoutes: ['TaskCrudPage', 'TaskCrudPage']},
            {hiddenRoutes: ['']},
            {user: setup.basicUser._id.toString(), pinnedRoutes: []},
        ]) {
            const result = await setup.fastifyInstance.inject({
                method: 'PATCH', url, payload, headers: {authorization: `Bearer ${accessToken}`},
            });
            expect(result.statusCode).toBe(400);
        }
    });
});
