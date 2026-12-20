// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { admin, db } from './lib/firebase-admin.js';
import { TestSetup } from './test-setup.js';
import { runMigration } from '../scripts/migrate-data.js';

describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)('Inactivity field migration', () => {
    const setup = new TestSetup();
    const userId = `MIGRATION_USER_${Date.now()}`;
    const groupId = `MIGRATION_GROUP_${Date.now()}`;

    beforeAll(async () => {
        await setup.start();
        const now = admin.firestore.Timestamp.now();
        await db.collection('users').doc(userId).set({
            kickThreshold: 7,
            hasSetKickThreshold: true,
            lastPostAt: now
        });
        await db.collection('groups').doc(groupId).set({
            memberKickThresholds: { [userId]: 7 },
            lastInactivityCheckedAt: now,
            memberLastActive: { [userId]: now }
        });
        await db.collection('groups').doc(groupId).collection('members').doc(userId).set({
            kickThreshold: 7,
            lastActiveAt: now
        });
    });

    afterAll(async () => {
        await db.collection('users').doc(userId).delete().catch(() => {});
        await db.recursiveDelete(db.collection('groups').doc(groupId)).catch(() => {});
        await setup.stop();
    });

    it('removes obsolete fields while preserving activity timestamps', async () => {
        await runMigration();

        const userData = (await db.collection('users').doc(userId).get()).data();
        expect(userData?.kickThreshold).toBeUndefined();
        expect(userData?.hasSetKickThreshold).toBeUndefined();
        expect(userData?.lastPostAt).toBeDefined();

        const groupData = (await db.collection('groups').doc(groupId).get()).data();
        expect(groupData?.memberKickThresholds).toBeUndefined();
        expect(groupData?.lastInactivityCheckedAt).toBeUndefined();
        expect(groupData?.memberLastActive?.[userId]).toBeDefined();

        const memberData = (await db.collection('groups').doc(groupId).collection('members').doc(userId).get()).data();
        expect(memberData?.kickThreshold).toBeUndefined();
        expect(memberData?.lastActiveAt).toBeDefined();
    });
});
