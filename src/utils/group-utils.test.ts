import { describe, it, expect } from 'vitest';
import { enrichGroupUnity } from './group-utils';
import { Group } from '../types/chat';

describe('Group Utils - enrichGroupUnity', () => {
  const mockGroup: Group = {
    id: 'test-group',
    members: ['u1', 'u2'],
    unityPercentage: 33, // Firestore value (backend)
    dailyActivity: {
      date: '2024-04-18',
      activeMembers: ['u1']
    },
    name: 'Test Group',
    timeZone: 'Asia/Tokyo'
  } as unknown as Group;

  const today = new Date('2024-04-18T05:00:00Z'); // 2:00 PM JST

  it('should prefer the override value when provided', () => {
    const result = enrichGroupUnity(mockGroup, [], 50, today);
    expect(result.unityPercentage).toBe(50);
  });
  it('should use calculated value when it matches the date and is > 0', () => {
    const result = enrichGroupUnity(mockGroup, [], undefined, today);
    expect(result.unityPercentage).toBe(50);
  });
  it('should return 0 when date mismatch occurs (Midnight Reset Case)', () => {
    const tomorrow = new Date('2024-04-19T05:00:00Z');
    const result = enrichGroupUnity(mockGroup, [], undefined, tomorrow);
    expect(result.unityPercentage).toBe(0);
  });

  it('should handle Firestore Timestamp in dailyActivity.date', () => {
    const timestampGroup = {
      ...mockGroup,
      unityPercentage: 75,
      dailyActivity: {
        date: { seconds: 1713416400, nanoseconds: 0, toDate: () => new Date(1713416400 * 1000) },
        activeMembers: ['u1', 'u2']
      }
    } as unknown as Group;

    const result = enrichGroupUnity(timestampGroup, [], undefined, today);
    expect(result.unityPercentage).toBe(100);
  });

  it('should fallback to Firestore value when dailyActivity.date is missing but not stale', () => {
    const noActivityGroup = {
      ...mockGroup,
      unityPercentage: 42,
      dailyActivity: undefined
    } as unknown as Group;

    const result = enrichGroupUnity(noActivityGroup, [], undefined, today);
    expect(result.unityPercentage).toBe(42);
  });

  it('should prefer higher Firestore value over lower local calculation (Metadata Lag Case)', () => {
    const laggingGroup = {
      ...mockGroup,
      unityPercentage: 100,
      dailyActivity: {
        date: '2024-04-18',
        activeMembers: ['u1']
      }
    } as unknown as Group;

    const result = enrichGroupUnity(laggingGroup, [], undefined, today);
    expect(result.unityPercentage).toBe(100);
  });
});
