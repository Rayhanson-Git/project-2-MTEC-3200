import type { DemoEvent, DemoState, Equipment, Loan, Role } from '../src/demo';

const projectUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabaseConfigured = Boolean(projectUrl && publishableKey);

export type Session = { token: string; userId: string };
export type Profile = { id: string; role: Role; display_name: string };
type CatalogRow = { id: string; lender_id: string; name: string; lender: string;
  pickup_location: string; available: boolean; reserved: boolean };
type LoanRow = { id: string; equipment_id: string; status: Loan['status'];
  expected_return: string | null; pickup_location: string | null;
  loan_notes: Array<{ kind: keyof typeof noteFields; body: string; created_at: string; id: string }> };
const noteFields = { request: 'requestNote', decision: 'decisionNote', usage: 'usageNote', return: 'returnNote' } as const;

export class DatabaseError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function call<T>(path: string, options: { session?: Session; method?: 'POST' | 'PATCH'; body?: object } = {}) {
  if (!projectUrl || !publishableKey) throw new Error('Add the Supabase project URL and publishable key to .env.local.');
  const headers: Record<string, string> = { apikey: publishableKey };
  if (options.session) headers.Authorization = `Bearer ${options.session.token}`;
  if (options.body) headers['Content-Type'] = 'application/json';
  if (options.method === 'PATCH') headers.Prefer = 'return=representation';
  const response = await fetch(`${projectUrl}${path}`, {
    method: options.method, headers, body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({})) as { message?: string; msg?: string };
    throw new DatabaseError(problem.message ?? problem.msg ?? 'Supabase could not complete the request.', response.status);
  }
  const content = await response.text();
  return (content ? JSON.parse(content) : undefined) as T;
}

export async function signIn(email: string, password: string): Promise<Session> {
  const response = await call<{ access_token: string; user: { id: string } }>('/auth/v1/token?grant_type=password', {
    method: 'POST', body: { email: email.trim(), password },
  });
  return { token: response.access_token, userId: response.user.id };
}

export type SignupAccount = { role: 'borrower' } | { role: 'lender'; name: string };

export async function registerAccount(email: string, password: string, account: SignupAccount): Promise<Session | undefined> {
  const response = await call<{ access_token?: string; user?: { id: string } }>('/auth/v1/signup', {
    method: 'POST',
    body: {
      email: email.trim(),
      password,
      data: {
        handoff_signup_role: account.role,
        ...(account.role === 'lender' ? { handoff_signup_name: account.name.trim() } : {}),
      },
    },
  });
  if (response.access_token && response.user) return { token: response.access_token, userId: response.user.id };
}

export async function readHandoff(session: Session) {
  const [profiles, catalog, rows] = await Promise.all([
    call<Profile[]>(`/rest/v1/profiles?id=eq.${encodeURIComponent(session.userId)}&select=id,role,display_name`, { session }),
    call<CatalogRow[]>('/rest/v1/equipment_catalog?select=id,lender_id,name,lender,pickup_location,available,reserved&order=name.asc,id.asc', { session }),
    call<LoanRow[]>('/rest/v1/loans?select=id,equipment_id,status,expected_return,pickup_location,loan_notes(kind,body,created_at,id)&order=created_at.desc,id.desc', { session }),
  ]);
  const profile = profiles[0];
  if (!profile) throw new DatabaseError('This account has no Handoff role. Ask the lending desk for help.', 403);
  const equipment: Equipment[] = catalog.map(item => ({
    id: item.id, lenderId: item.lender_id, name: item.name, lender: item.lender,
    pickupLocation: item.pickup_location, available: item.available, reserved: item.reserved,
  }));
  const loans: Loan[] = rows.map(row => {
    const loan: Loan = { id: row.id, equipmentId: row.equipment_id, status: row.status,
      expectedReturn: row.expected_return ?? undefined, pickupLocation: row.pickup_location ?? undefined };
    const notes = row.loan_notes.sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    for (const note of notes) loan[noteFields[note.kind]] = note.body;
    return loan;
  });
  return { profile, equipment, loans };
}

export async function writeHandoff(session: Session, state: DemoState, event: Exclude<DemoEvent, { type: 'navigate' }>) {
  const { route } = state;
  if (event.type === 'saveListing' && route.page === 'listing') {
    const listing = { name: event.listing.name.trim(), pickup_location: event.listing.pickupLocation.trim(),
      available: event.listing.available };
    if (route.itemId) {
      const changed = await call<unknown[]>(`/rest/v1/equipment?id=eq.${encodeURIComponent(route.itemId)}`, {
        session, method: 'PATCH', body: listing,
      });
      if (!changed.length) throw new Error('This listing is unavailable for your account.');
    } else {
      await call('/rest/v1/equipment', { session, method: 'POST', body: { ...listing, lender_id: session.userId } });
    }
    return undefined;
  }
  let body: { action: string; record_id: string; note: string; return_arrangement?: string };
  if (event.type === 'request' && route.page === 'request') {
    body = { action: 'request', record_id: route.itemId, note: event.requestNote, return_arrangement: event.expectedReturn };
  } else if (event.type === 'decide' && route.page === 'review') {
    body = { action: event.decision, record_id: route.loanId, note: event.note };
  } else if (event.type === 'updateLoan' && route.page === 'loan') {
    body = { action: event.action, record_id: route.loanId, note: event.note };
  } else {
    throw new Error('Open the record again before saving.');
  }
  return call<string>('/rest/v1/rpc/handoff_loan_action', { session, method: 'POST', body });
}
