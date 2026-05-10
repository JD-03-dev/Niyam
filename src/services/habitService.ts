import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Habit, NewHabitInput } from '@/types/habit';

function habitsRef(userId: string) {
  return collection(db, 'users', userId, 'habits');
}

function habitDoc(userId: string, habitId: string) {
  return doc(db, 'users', userId, 'habits', habitId);
}

export async function fetchHabits(userId: string): Promise<Habit[]> {
  const q = query(habitsRef(userId), orderBy('order', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Habit));
}

export async function addHabit(userId: string, input: NewHabitInput): Promise<Habit> {
  // Find the next order value
  const existing = await fetchHabits(userId);
  const order = existing.length;

  const data = {
    ...input,
    order,
    userId,
    createdAt: Date.now(),
  };

  const ref = await addDoc(habitsRef(userId), data);
  return { id: ref.id, ...data } as Habit;
}

export async function updateHabit(
  userId: string,
  habitId: string,
  updates: Partial<Omit<Habit, 'id' | 'userId' | 'createdAt'>>,
): Promise<void> {
  await updateDoc(habitDoc(userId, habitId), updates);
}

export async function deleteHabit(userId: string, habitId: string): Promise<void> {
  await deleteDoc(habitDoc(userId, habitId));
}

export async function reorderHabits(
  userId: string,
  orderedIds: string[],
): Promise<void> {
  const updates = orderedIds.map((id, index) =>
    updateDoc(habitDoc(userId, id), { order: index }),
  );
  await Promise.all(updates);
}
