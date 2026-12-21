export type PickupSchedule = {
  location: string;
  at: string;
  instructions: string;
};

const pickupPrefix = 'Handoff pickup: ';

export function encodePickup(schedule: PickupSchedule) {
  return pickupPrefix + JSON.stringify(schedule);
}

export function decodePickup(note: string): PickupSchedule | undefined {
  if (!note.startsWith(pickupPrefix)) return;
  try {
    const schedule = JSON.parse(note.slice(pickupPrefix.length)) as Partial<PickupSchedule> | null;
    if (schedule && typeof schedule.location === 'string' && typeof schedule.at === 'string'
      && typeof schedule.instructions === 'string' && timestamp(schedule.at) !== undefined) {
      return { location: schedule.location, at: schedule.at, instructions: schedule.instructions };
    }
  } catch {
    // Existing decision notes can contain arbitrary text.
  }
}

export function timestamp(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return;
  const date = new Date(value);
  if (Number.isFinite(date.getTime()) && date.toISOString() === value) return date.getTime();
}

export function formatSchedule(value: string) {
  const time = timestamp(value);
  return time === undefined ? value : new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(time);
}

/** A shorter, friendlier form for headlines: "Tue, Dec 22, 11:00 AM". */
export function formatShort(value: string) {
  const time = timestamp(value);
  return time === undefined ? value : new Intl.DateTimeFormat(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(time);
}
