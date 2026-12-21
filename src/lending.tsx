import { useState, type Dispatch } from 'react';
import { Text, View } from 'react-native';
import {
  deskLoans, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Loan, type Role, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, FieldError, Heading, InfoRow, RecordRow, SectionHeading, Stat, StatusTag, useUi } from './ui';
import { ItemThumbnail } from './listing-photo';
import { availabilityTone } from './catalog-ui';
import { SchedulePicker } from './schedule-picker';
import { formatSchedule, timestamp } from './loan-schedule';
import { HandoffProgress } from './handoff-line';
import { passCode, statusTone } from './loan-stages';
import { Reveal, stagger } from './motion';
import { makeStyles } from './theme';
import { radius, space, type } from './tokens';

type Open = (route: Route) => void;

export function DeskScreen({ equipment, loans, role, open }: Pick<DemoState, 'equipment' | 'loans'> & {
  role: Exclude<Role, 'borrower'>;
  open: Open;
}) {
  const queue = deskLoans(role, loans);
  const past = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  const count = (status: Loan['status']) => queue.filter(loan => loan.status === status).length;
  const desk = useDesk();
  return (
    <>
      <Heading eyebrow={role === 'staff' ? 'Staff' : 'Lending'} title={role === 'staff' ? 'Staff handoffs' : 'Lending desk'}
        detail={role === 'staff' ? 'Record pickups and check returns back in.' : 'Your requests, pickups and gear, all in one place.'} />
      <DeskStats role={role} count={count} />
      {role === 'lender' && <Action label="Add equipment" icon="plus" run={() => open({ page: 'listing' })} />}
      <SectionHeading count={queue.length}>{role === 'staff' ? 'Pickups and returns' : 'Requests and handoffs'}</SectionHeading>
      {queue.length === 0 && <EmptyState title="You’re all caught up" detail="New requests and upcoming pickups will show up here." />}
      {queue.map((loan, index) => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        return (
          <Reveal key={loan.id} delay={stagger(index)}>
            <RecordRow title={item.name} badge={statusText[loan.status].title}
              tone={statusTone(loan.status)} icon="activity" thumbnail={<ItemThumbnail item={item} size={56} />}
              meta={<HandoffProgress status={loan.status} />}
              action={loan.status === 'pending' ? 'Review request' : 'Open handoff'}
              run={() => open(loan.status === 'pending' ? { page: 'review', loanId: loan.id }
                : { page: 'loan', loanId: loan.id, role })} />
          </Reveal>
        );
      })}
      {role === 'lender' && (
        <>
          <SectionHeading count={equipment.length}>Your equipment</SectionHeading>
          {equipment.length === 0 && <EmptyState title="Nothing listed yet" detail="Add your first item and students can start asking to borrow it." />}
          {equipment.map((item, index) => {
            const availability = equipmentAvailability(item, loans);
            return (
              <Reveal key={item.id} delay={stagger(index + queue.length)}>
                <RecordRow title={item.name} detail={[item.department, item.pickupLocation].filter(Boolean).join(' · ')}
                  badge={availability} tone={availabilityTone(availability).tone}
                  icon="equipment" thumbnail={<ItemThumbnail item={item} size={56} />}
                  action="Edit equipment" run={() => open({ page: 'listing', itemId: item.id })} />
              </Reveal>
            );
          })}
        </>
      )}
      {past.length > 0 && (
        <>
          <SectionHeading count={past.length}>Past handoffs</SectionHeading>
          {past.map(loan => {
            const item = equipment.find(record => record.id === loan.equipmentId);
            if (!item) return null;
            return (
              <RecordRow key={loan.id} title={item.name} icon="activity" badge={statusText[loan.status].title}
                thumbnail={<ItemThumbnail item={item} size={56} />} tone={statusTone(loan.status)}
                meta={<HandoffProgress status={loan.status} />}
                action="View past record" run={() => open({ page: 'loan', loanId: loan.id, role })} />
            );
          })}
        </>
      )}
    </>
  );
}

/** The desk's counts in soft tiles: two by two for a lender, one row of three for staff, who see no requests. */
export function DeskStats({ role, count }: { role: Exclude<Role, 'borrower'>; count: (status: Loan['status']) => number }) {
  const desk = useDesk();
  const tiles = [
    ...(role === 'lender' ? [<Stat key="pending" value={count('pending')} label="Requests" tone="waiting" icon="note" />] : []),
    <Stat key="approved" value={count('approved')} label="Pickups" tone="positive" icon="calendar" />,
    <Stat key="onLoan" value={count('onLoan')} label={role === 'lender' ? 'Out on loan' : 'Out'} tone="out" />,
    <Stat key="returns" value={count('returnReported')} label="Returns" tone="waiting" icon="return" />,
  ];
  const rows = tiles.length === 4 ? [tiles.slice(0, 2), tiles.slice(2)] : [tiles];
  return (
    <View style={desk.stats}>
      {rows.map((row, index) => <View key={index} style={desk.statRow}>{row}</View>)}
    </View>
  );
}

export function ReviewScreen({ item, loan, dispatch, busy }: {
  item: Equipment;
  loan: Loan;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const desk = useDesk();
  const styles = useUi();
  const [instructions, setInstructions] = useState('');
  const [declineNote, setDeclineNote] = useState('');
  const [declining, setDeclining] = useState(false);
  const [location, setLocation] = useState(item.pickupLocation);
  const [pickup, setPickup] = useState<Date>();
  const returnAt = timestamp(loan.expectedReturn);
  const pickupAt = pickup?.getTime();
  const invalidPickup = pickupAt !== undefined && (pickupAt <= Date.now() || (returnAt !== undefined && pickupAt >= returnAt));
  return (
    <>
      <Heading eyebrow={`New request · Pass ${passCode(loan.id)}`} title="Review request" />
      <Card>
        <View style={desk.incoming}>
          <ItemThumbnail item={item} size={60} />
          <View style={styles.rowCopy}>
            <Text style={desk.itemName}>{item.name}</Text>
            <StatusTag label={statusText[loan.status].title} tone={statusTone(loan.status)} />
          </View>
        </View>
        <InfoRow icon="return" label="Proposed return" value={loan.expectedReturn ? formatSchedule(loan.expectedReturn) : 'No return time proposed.'} />
        {loan.requestNote ? <InfoRow icon="note" label="Borrower note" value={loan.requestNote} /> : null}
      </Card>
      <Reveal key={declining ? 'decline' : 'approve'} distance={6}>
        <Card tone={declining ? 'plain' : 'sunny'}>
          {declining ? (
            <>
              <SectionHeading>Decline this request</SectionHeading>
              <Text style={styles.caption}>A short, kind note helps the borrower find something else.</Text>
              <Field label="Reason or note (optional)" value={declineNote} change={setDeclineNote} multiline />
              <Action label="Confirm decline" icon="close" disabled={busy} run={() => dispatch({ type: 'decide', decision: 'declined', note: declineNote })} />
              <Action label="Back to pickup" secondary icon="back" disabled={busy} run={() => setDeclining(false)} />
            </>
          ) : (
            <>
              <SectionHeading>Set the pickup</SectionHeading>
              <Text style={styles.caption}>Approving books the pickup and lets the borrower know where to go.</Text>
              <Field label="Pickup location" value={location} change={setLocation} maxLength={160}
                error={location.trim() ? undefined : 'Enter where the borrower collects it.'} />
              <SchedulePicker label="Pickup appointment" value={pickup} change={setPickup} invalid={invalidPickup} />
              {invalidPickup && <FieldError text="Choose a future pickup time before the proposed return." />}
              <Field label="How to find the pickup (optional)" value={instructions} change={setInstructions} multiline maxLength={500} />
              <Action label="Approve request" icon="check" disabled={busy || !location.trim() || !pickup || invalidPickup}
                run={() => {
                  if (pickup) dispatch({ type: 'decide', decision: 'approved',
                    pickup: { location: location.trim(), at: pickup.toISOString(), instructions: instructions.trim() } });
                }} />
              <Action label="Decline request" secondary disabled={busy} run={() => setDeclining(true)} />
            </>
          )}
        </Card>
      </Reveal>
    </>
  );
}

const useDesk = makeStyles(color => ({
  stats: { gap: space.sm },
  statRow: { flexDirection: 'row', gap: space.sm },
  incoming: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingBottom: space.md,
    borderBottomWidth: 1.5, borderBottomColor: color.line, borderRadius: radius.xs },
  itemName: { ...type.subheading, color: color.ink },
}));
