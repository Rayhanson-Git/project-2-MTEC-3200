import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialDemo, statusText, type DemoState } from '../src/demo';

const storageKey = 'handoff:records';
type LocalData = Pick<DemoState, 'equipment' | 'loans' | 'nextId'>;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isLocalData(value: unknown): value is LocalData {
  if (!isObject(value) || typeof value.nextId !== 'number' ||
    !Number.isSafeInteger(value.nextId) || value.nextId < 1 ||
    !Array.isArray(value.equipment) || !Array.isArray(value.loans)) return false;

  const equipmentIds = new Set<string>();
  for (const record of value.equipment) {
    if (!isObject(record) || typeof record.id !== 'string' || equipmentIds.has(record.id) ||
      typeof record.name !== 'string' || typeof record.lender !== 'string' ||
      typeof record.pickupLocation !== 'string' || typeof record.available !== 'boolean') return false;
    equipmentIds.add(record.id);
  }

  const noteFields = ['expectedReturn', 'requestNote', 'decisionNote', 'pickupLocation', 'usageNote', 'returnNote'];
  const loanIds = new Set<string>();
  for (const record of value.loans) {
    if (!isObject(record) || typeof record.id !== 'string' || loanIds.has(record.id) ||
      typeof record.equipmentId !== 'string' || !equipmentIds.has(record.equipmentId) ||
      typeof record.status !== 'string' || !Object.prototype.hasOwnProperty.call(statusText, record.status) ||
      noteFields.some(field => record[field] !== undefined && typeof record[field] !== 'string')) return false;
    loanIds.add(record.id);
  }

  return !equipmentIds.has(`item-${value.nextId}`) && !loanIds.has(`demo-${value.nextId}`);
}

export async function saveLocalData({ equipment, loans, nextId }: LocalData) {
  await AsyncStorage.setItem(storageKey, JSON.stringify({ version: 1, equipment, loans, nextId }));
}

export async function loadLocalData(): Promise<LocalData> {
  const saved = await AsyncStorage.getItem(storageKey);
  if (saved === null) {
    const { equipment, loans, nextId } = initialDemo;
    const seed = { equipment, loans, nextId };
    await saveLocalData(seed);
    return seed;
  }

  const data: unknown = JSON.parse(saved);
  if (!isObject(data) || data.version !== 1 || !isLocalData(data)) {
    throw new Error('Unsupported or invalid Handoff data.');
  }
  return { equipment: data.equipment, loans: data.loans, nextId: data.nextId };
}
