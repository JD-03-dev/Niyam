import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { DayCompletion } from '@/types/habit';

function completionDoc(userId: string, dateKey: string) {
  return doc(db, 'users', userId, 'completions', dateKey);
}

export async function fetchCompletion(
  userId: string,
  dateKey: string,
): Promise<DayCompletion | null> {
  const snap = await getDoc(completionDoc(userId, dateKey));
  if (!snap.exists()) return null;
  return { date: snap.id, ...snap.data() } as DayCompletion;
}

export async function setHabitCompletion(
  userId: string,
  dateKey: string,
  habitId: string,
  completed: boolean,
): Promise<void> {
  const ref = completionDoc(userId, dateKey);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    // Create the document for this day
    await setDoc(ref, {
      date: dateKey,
      userId,
      habits: { [habitId]: completed },
    });
  } else {
    // Update just this habit's field
    await updateDoc(ref, {
      [`habits.${habitId}`]: completed,
    });
  }
}

/**
 * Fetch completions for a range of date keys.
 * Returns a map: dateKey -> Record<habitId, boolean>
 */
export async function fetchCompletionsRange(
  userId: string,
  dateKeys: string[],
): Promise<Record<string, Record<string, boolean>>> {
  const results: Record<string, Record<string, boolean>> = {};
  const fetches = dateKeys.map(async (key) => {
    const data = await fetchCompletion(userId, key);
    if (data) results[key] = data.habits ?? {};
  });
  await Promise.all(fetches);
  return results;
}
