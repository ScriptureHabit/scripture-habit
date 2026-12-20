import { Group, Message } from '../types/chat';
import { calculateUnityPercentage } from './unity-utils';
import { formatDateInTimeZone, normalizeDateString, parseTimestampToDate, parseTimestampToMillis } from './time-utils';

/**
 * Enriches a group object with the correct display unity percentage,
 * applying overrides and falling back to Firestore values when necessary.
 * 
 * Logic Priority:
 * 1. Override (Active chat session updates)
 * 2. Calculated (Live client-side calculation from dailyActivity/messages if > 0)
 * 3. Firestore (The pre-calculated value from the backend - fallback for mismatches)
 * 
 * CRITICAL: If the Firestore data is from a previous day (stale), it defaults to 0
 * to ensure an immediate UI reset at midnight.
 */
export const enrichGroupUnity = (
  group: Group,
  messages: Message[] = [],
  override?: number,
  referenceDate: Date = new Date()
): Group => {
  const groupTimeZone = group.timeZone || 'UTC';
  const todayStr = formatDateInTimeZone(referenceDate, groupTimeZone);
  const normalizedToday = normalizeDateString(todayStr);
  
  // Robust date extraction (handles String or Timestamp)
  let activityDateStr = '';
  if (group.dailyActivity?.date) {
    const rawDate = group.dailyActivity.date;
    const dateObj = typeof rawDate === 'string' ? null : parseTimestampToDate(rawDate);
    const dateStr = dateObj ? formatDateInTimeZone(dateObj, groupTimeZone) : String(rawDate);
    activityDateStr = normalizeDateString(dateStr);
  }
  
  const isStale = activityDateStr !== '' && activityDateStr < normalizedToday;

  const calculated = calculateUnityPercentage(group, messages, referenceDate);
  
  // If stale, we ignore the firestoreValue from yesterday, but we still respect today's 'calculated' value.
  // This is critical for groups with only new members (100% exempt).
  const firestoreValue = isStale ? 0 : (group.unityPercentage ?? 0);
  const finalPercentage = override !== undefined 
    ? override 
    : Math.max(calculated, firestoreValue);


  return {
    ...group,
    unityPercentage: finalPercentage
  };
};

/**
 * Determines whether a group has unread messages for a specific user.
 * 
 * Rules:
 * 1. If no current user or group has no lastMessageAt, no unread.
 * 2. If the user is currently actively viewing this group's chat, no unread.
 * 3. If the last message was sent by the user themselves, never mark as unread (prevents self-trigger bug).
 * 4. If the user has a memberLastReadAt timestamp, compare it with lastMessageAt.
 * 5. If no memberLastReadAt exists (first time), check if lastMessageAt is after their joinedAt timestamp.
 */
export const hasGroupUnread = (
  group: Group,
  currentUserId?: string | null,
  isCurrentlyViewing: boolean = false
): boolean => {
  if (!currentUserId || !group.lastMessageAt) return false;
  
  if (isCurrentlyViewing) {
    return false;
  }

  // Self-message guard: User's own messages never trigger an unread badge
  if (group.lastMessageByUid === currentUserId) {
    return false;
  }

  // System announcement guard: If the last message is a system announcement for user's own note, never trigger unread
  if (group.lastMessageByUid === 'system' && group.lastNoteByUid === currentUserId) {
    return false;
  }

  const lastMessageMillis = parseTimestampToMillis(group.lastMessageAt);
  const myLastRead = group.memberLastReadAt?.[currentUserId] || 
                     group.myMemberStatus?.lastReadAt || 
                     group.myGroupState?.lastReadAt;

  if (myLastRead) {
    const lastReadMillis = parseTimestampToMillis(myLastRead);
    // Allow a small 500ms jitter buffer for simultaneous writes within transactions
    return (lastMessageMillis - lastReadMillis) > 500;
  }

  // If user hasn't opened the group yet, only consider messages posted after joining
  const myJoinedAt = group.memberJoinedAt?.[currentUserId] || 
                     group.myMemberStatus?.joinedAt;
  if (myJoinedAt) {
    const joinedMillis = parseTimestampToMillis(myJoinedAt);
    return (lastMessageMillis - joinedMillis) > 500;
  }

  // Fallback if joinedAt is absent: compare against group creation timestamp
  if (group.createdAt) {
    const createdMillis = parseTimestampToMillis(group.createdAt);
    return (lastMessageMillis - createdMillis) > 500;
  }

  return false;
};

/**
 * Checks if any of the given groups contain unread messages.
 */
export const hasAnyGroupUnread = (
  groups: Group[],
  currentUserId?: string | null,
  activeGroupId?: string | null,
  isChatViewActive: boolean = false
): boolean => {
  if (!currentUserId || !groups || groups.length === 0) return false;
  return groups.some(group => {
    const isViewingThisGroup = isChatViewActive && activeGroupId === group.id;
    return hasGroupUnread(group, currentUserId, isViewingThisGroup);
  });
};


