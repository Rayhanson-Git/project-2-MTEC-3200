import type { MemberIdentity } from './member-profile';
import { timestamp, type PickupSchedule } from './loan-schedule';
import { categoryLabels, maxListingDepartmentLength, maxListingDescriptionLength, maxListingPhotos,
  type CatalogFilters, type EquipmentCategory, type Listing, type ListingPhoto } from './listing-data';

export type Role = 'borrower' | 'lender' | 'staff';
type DeskRole = Exclude<Role, 'borrower'>;
export type Status = 'pending' | 'approved' | 'declined' | 'onLoan' | 'returnReported' | 'returned';

export type Equipment = {
  id: string;
  name: string;
  lender: string;
  lenderId?: string;
  lenderProfile?: MemberIdentity;
  department?: string;
  category?: EquipmentCategory;
  pickupLocation: string;
  available: boolean;
  reserved?: boolean;
  description?: string;
  photos?: ListingPhoto[];
  listingRevision?: number;
};

export type Loan = {
  id: string;
  equipmentId: string;
  status: Status;
  expectedReturn?: string;
  requestNote?: string;
  decisionNote?: string;
  pickupLocation?: string;
  pickupAt?: string;
  usageNote?: string;
  returnNote?: string;
};

type CatalogRoute = { page: 'equipment'; filters?: CatalogFilters; focusSearch?: boolean };

export type Route =
  | { page: 'home' | 'activity' | 'account' }
  | CatalogRoute
  | { page: 'request'; itemId: string; fromHome?: boolean; filters?: CatalogFilters }
  | { page: 'desk'; role: DeskRole }
  | { page: 'review'; loanId: string }
  | { page: 'loan'; loanId: string; role: Role }
  | { page: 'listing'; itemId?: string };

type LoanAction = 'collect' | 'stillUsing' | 'reportReturn' | 'confirmReturn';

const loanActions = {
  collect: { label: 'Record collection', from: 'approved', to: 'onLoan' },
  stillUsing: { label: 'Still using', from: 'onLoan', to: 'onLoan' },
  reportReturn: { label: 'Report return', from: 'onLoan', to: 'returnReported' },
  confirmReturn: { label: 'Confirm receipt', from: 'returnReported', to: 'returned' },
} as const;

export const statusText: Record<Status, { title: string; detail: string }> = {
  pending: { title: 'Waiting for approval', detail: 'The lender is reviewing your request.' },
  approved: { title: 'Approved', detail: 'Pick it up at the time and place below.' },
  declined: { title: 'Declined', detail: 'The lender declined this request.' },
  onLoan: { title: 'On loan', detail: 'You have the equipment. Report the return once you hand it back.' },
  returnReported: { title: 'Return reported', detail: 'Waiting for the lending desk to confirm receipt.' },
  returned: { title: 'Return confirmed', detail: 'The loan is closed.' },
};

// The lending desk sees the same stage from the other side of the counter.
const deskStatusDetail: Record<Status, string> = {
  pending: 'Waiting for your decision.',
  approved: 'Hand the equipment over at the pickup below, then record the collection.',
  declined: 'This request was declined.',
  onLoan: 'The borrower has the equipment.',
  returnReported: 'The borrower says it is back. Check it in, then confirm receipt.',
  returned: 'The loan is closed.',
};

export function statusDetail(status: Status, role: Role) {
  return role === 'borrower' ? statusText[status].detail : deskStatusDetail[status];
}

type Feedback = { text: string; error?: boolean };

export type DemoState = {
  route: Route;
  equipment: Equipment[];
  loans: Loan[];
  nextId: number;
  feedback?: Feedback;
};

export type DemoEvent =
  | { type: 'navigate'; route: Route }
  | { type: 'request'; expectedReturn: string; requestNote: string }
  | { type: 'decide'; decision: 'approved'; pickup: PickupSchedule }
  | { type: 'decide'; decision: 'declined'; note: string }
  | { type: 'updateLoan'; action: LoanAction; note: string }
  | { type: 'saveListing'; listing: Listing };

type BackRoute = Extract<Route, { page: 'desk' }> | CatalogRoute | { page: 'home' | 'activity' };

export function backRoute(route: Route): BackRoute | undefined {
  switch (route.page) {
    case 'home': return undefined;
    case 'equipment':
    case 'account':
    case 'desk': return { page: 'home' };
    case 'activity': return { page: 'equipment' };
    case 'request': return route.fromHome ? { page: 'home' } : { page: 'equipment', filters: route.filters };
    case 'review':
    case 'listing': return { page: 'desk', role: 'lender' };
    case 'loan': return route.role === 'borrower'
      ? { page: 'activity' }
      : { page: 'desk', role: route.role };
  }
}

export function equipmentAvailability(item: Equipment, loans: Loan[]) {
  if (item.reserved || loans.some(loan => loan.equipmentId === item.id
    && (loan.status === 'approved' || loan.status === 'onLoan' || loan.status === 'returnReported'))) {
    return 'Reserved or on loan';
  }
  return item.available ? 'Available' : 'Unavailable';
}

// The offline search used by the class demo. It reads the same fields as the catalog search in lib/supabase.ts:
// every word has to appear in the title, lender, department, pickup location, description or category.
export function matchesSearch(item: Equipment, query: string) {
  const text = [item.name, item.lender, item.department, item.pickupLocation, item.description,
    item.category && categoryLabels[item.category]].filter(Boolean).join(' ').toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean).every(term => text.includes(term));
}

export function borrowerRequestIssue(item: Equipment, loans: Loan[]) {
  if (loans.some(loan => loan.equipmentId === item.id && loan.status === 'pending')) {
    return 'You already have a request waiting for approval.';
  }
  if (equipmentAvailability(item, loans) !== 'Available') {
    return 'This item is currently unavailable for requests.';
  }
}

export function deskLoans(role: DeskRole, loans: Loan[]) {
  return loans.filter(loan =>
    loan.status === 'approved' || loan.status === 'onLoan' || loan.status === 'returnReported'
      || (role === 'lender' && loan.status === 'pending'));
}

export function allowedLoanActions(role: Role, status: Status) {
  const actions: LoanAction[] = role === 'borrower'
    ? ['stillUsing', 'reportReturn']
    : ['collect', 'confirmReturn'];

  return actions.filter(action => loanActions[action].from === status)
    .map(action => ({ action, label: loanActions[action].label }));
}

function fail(state: DemoState, text: string): DemoState {
  return { ...state, feedback: { text, error: true } };
}

function updateLoan(state: DemoState, loan: Loan, route: Route, text: string): DemoState {
  return {
    ...state, route,
    loans: state.loans.map(record => record.id === loan.id ? loan : record),
    feedback: { text },
  };
}

export function demoReducer(state: DemoState, event: DemoEvent): DemoState {
  const { route } = state;
  switch (event.type) {
    case 'navigate':
      return { ...state, route: event.route, feedback: undefined };

    case 'request': {
      if (route.page !== 'request') return state;
      const item = state.equipment.find(equipment => equipment.id === route.itemId);
      if (!item) return fail(state, 'This equipment record could not be found.');
      const issue = borrowerRequestIssue(item, state.loans);
      if (issue) return fail(state, issue);
      if ((timestamp(event.expectedReturn) ?? 0) <= Date.now()) return fail(state, 'Choose a future return date and time.');
      const loan: Loan = {
        id: `demo-${state.nextId}`,
        equipmentId: item.id,
        status: 'pending',
        expectedReturn: event.expectedReturn.trim(),
        requestNote: event.requestNote.trim(),
      };
      return {
        ...state, route: { page: 'activity' },
        loans: [loan, ...state.loans], nextId: state.nextId + 1,
        feedback: { text: 'Request sent' },
      };
    }

    case 'decide': {
      if (route.page !== 'review') return state;
      const loan = state.loans.find(record => record.id === route.loanId);
      const item = state.equipment.find(equipment => equipment.id === loan?.equipmentId);
      if (!loan || !item || loan.status !== 'pending') {
        return fail(state, 'This request is no longer waiting for a decision.');
      }
      if (event.decision === 'approved') {
        if (equipmentAvailability(item, state.loans) !== 'Available') {
          return fail(state, 'This item is unavailable for approval. You can decline with a note.');
        }
        const start = timestamp(event.pickup.at) ?? 0;
        const end = timestamp(loan.expectedReturn);
        if (!event.pickup.location.trim() || start <= Date.now() || (end !== undefined && start >= end)) {
          return fail(state, 'Choose a pickup location and a future time before the proposed return.');
        }
      }
      return updateLoan(state, {
        ...loan,
        status: event.decision,
        decisionNote: event.decision === 'approved' ? event.pickup.instructions : event.note.trim(),
        pickupLocation: event.decision === 'approved' ? event.pickup.location : undefined,
        pickupAt: event.decision === 'approved' ? event.pickup.at : undefined,
      }, { page: 'loan', loanId: loan.id, role: 'lender' },
      event.decision === 'approved' ? 'Request approved' : 'Request declined');
    }

    case 'updateLoan': {
      if (route.page !== 'loan') return state;
      const loan = state.loans.find(record => record.id === route.loanId);
      if (!loan || !allowedLoanActions(route.role, loan.status).some(option => option.action === event.action)) {
        return fail(state, 'This action is unavailable for this loan.');
      }
      const updated = { ...loan, status: loanActions[event.action].to };
      if (event.action === 'stillUsing') {
        updated.usageNote = event.note.trim() || 'The borrower is still using the equipment.';
      }
      if (event.action === 'reportReturn') updated.returnNote = event.note.trim();
      return updateLoan(state, updated, route,
        event.action === 'stillUsing' ? 'Update sent' : statusText[updated.status].title);
    }

    case 'saveListing': {
      if (route.page !== 'listing') return state;
      const { name, pickupLocation, available, description, department, category, photos } = event.listing;
      if (!name.trim() || !pickupLocation.trim()) {
        return fail(state, 'Enter a listing title and pickup location.');
      }
      if ((description?.trim().length ?? 0) > maxListingDescriptionLength || (photos?.length ?? 0) > maxListingPhotos) {
        return fail(state, 'Use a shorter description or remove an extra photo.');
      }
      if ((department?.trim().length ?? 0) > maxListingDepartmentLength) {
        return fail(state, 'Shorten the department, lab, or club name.');
      }
      const existing = state.equipment.find(item => item.id === route.itemId);
      if (route.itemId && !existing) return fail(state, 'This listing could not be found.');
      const item: Equipment = {
        ...existing,
        id: existing?.id ?? `item-${state.nextId}`,
        lender: existing?.lender ?? 'Campus Lending Desk',
        name: name.trim(),
        pickupLocation: pickupLocation.trim(),
        available,
        description: description?.trim() ?? existing?.description,
        department: department?.trim() ?? existing?.department,
        category: category === undefined ? existing?.category : category ?? undefined,
        // New photos stay on this device until the server stores them. The class demo has no server, so it keeps them here.
        photos: photos?.map(entry => entry.kind === 'saved' ? entry.photo : { path: entry.uri, source: { uri: entry.uri, headers: {} } })
          ?? existing?.photos,
      };
      return {
        ...state, route: { page: 'desk', role: 'lender' },
        equipment: existing
          ? state.equipment.map(record => record.id === existing.id ? item : record)
          : [...state.equipment, item],
        nextId: existing ? state.nextId : state.nextId + 1,
        feedback: { text: 'Equipment saved' },
      };
    }
  }
}
