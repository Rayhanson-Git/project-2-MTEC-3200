import { useState, type Dispatch } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  deskLoans, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Loan, type Role, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, FieldError, Heading, InfoRow, Kicker, Readout, RecordRow, SectionHeading, styles } from './ui';
import { ItemThumbnail } from './listing-photo';
import { SchedulePicker } from './schedule-picker';
import { formatSchedule, timestamp } from './loan-schedule';
import { HandoffMini } from './handoff-line';
import { passCode, statusTone } from './loan-stages';
import { Reveal, stagger } from './motion';
import { color, radius, space, stroke, type } from './tokens';

type Open = (route: Route) => void;

export function DeskScreen({ equipment, loans, role, open }: Pick<DemoState, 'equipment' | 'loans'> & {
  role: Exclude<Role, 'borrower'>;
  open: Open;
}) {
  const queue = deskLoans(role, loans);
  const past = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  const count = (status: Loan['status']) => queue.filter(loan => loan.status === status).length;
  const count2 = (value: number) => <Text style={styles.kicker}>{String(value).padStart(2, '0')}</Text>;
  return (
    <>
      <Heading kicker={role === 'staff' ? 'Staff' : 'Lender'} title={role === 'staff' ? 'Staff handoffs' : 'Lending desk'}
        detail={role === 'staff' ? 'Record pickups and confirm returns.' : 'Manage your inventory and loan requests.'} />
      <View style={desk.strip}>
        {role === 'lender' && <Readout value={count('pending')} label="Requests" live />}
        <Readout value={count('approved')} label="Pickups" />
        <Readout value={count('onLoan')} label="Out" />
        <Readout value={count('returnReported')} label="Returns" live />
      </View>
      {role === 'lender' && <Action label="Add equipment" icon="plus" run={() => open({ page: 'listing' })} />}
      <SectionHeading index="01" trailing={count2(queue.length)}>{role === 'staff' ? 'Pickups and returns' : 'Requests and handoffs'}</SectionHeading>
      {queue.length === 0 && <EmptyState title="You’re caught up" detail="New requests and upcoming handoffs will appear here." />}
      {queue.map((loan, index) => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        return (
          <Reveal key={loan.id} delay={stagger(index)}>
            <RecordRow title={item.name} badge={statusText[loan.status].title}
              tone={statusTone(loan.status)} icon="activity" thumbnail={<ItemThumbnail item={item} size={52} />}
              meta={<HandoffMini status={loan.status} />}
              action={loan.status === 'pending' ? 'Review request' : 'Open handoff'}
              run={() => open(loan.status === 'pending' ? { page: 'review', loanId: loan.id }
                : { page: 'loan', loanId: loan.id, role })} />
          </Reveal>
        );
      })}
      {role === 'lender' && (
        <>
          <SectionHeading index="02" trailing={count2(equipment.length)}>Your equipment</SectionHeading>
          {equipment.length === 0 && <EmptyState title="No equipment listed" detail="Add your first item to start accepting requests." />}
          {equipment.map((item, index) => {
            const availability = equipmentAvailability(item, loans);
            return (
              <Reveal key={item.id} delay={stagger(index + queue.length)}>
                <RecordRow title={item.name} detail={[item.department, item.pickupLocation].filter(Boolean).join(' · ')}
                  badge={availability} tone={availability === 'Available' ? 'positive' : availability === 'Unavailable' ? 'closed' : 'waiting'}
                  icon="equipment" thumbnail={<ItemThumbnail item={item} size={52} />}
                  action="Edit equipment" run={() => open({ page: 'listing', itemId: item.id })} />
              </Reveal>
            );
          })}
        </>
      )}
      {past.length > 0 && (
        <>
          <SectionHeading index={role === 'lender' ? '03' : '02'} trailing={count2(past.length)}>Past handoffs</SectionHeading>
          {past.map(loan => {
            const item = equipment.find(record => record.id === loan.equipmentId);
            if (!item) return null;
            return (
              <RecordRow key={loan.id} title={item.name} icon="activity" badge={statusText[loan.status].title}
                thumbnail={<ItemThumbnail item={item} size={52} />} tone={statusTone(loan.status)}
                meta={<HandoffMini status={loan.status} />}
                action="View past record" run={() => open({ page: 'loan', loanId: loan.id, role })} />
            );
          })}
        </>
      )}
    </>
  );
}

export function ReviewScreen({ item, loan, dispatch, busy }: {
  item: Equipment;
  loan: Loan;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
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
      <Heading kicker={`Incoming · No. ${passCode(loan.id)}`} title="Review request" />
      <Card tone="outline">
        <View style={desk.incoming}>
          <ItemThumbnail item={item} size={56} />
          <View style={styles.rowCopy}>
            <Text style={desk.itemName}>{item.name}</Text>
            <HandoffMini status={loan.status} />
          </View>
        </View>
        <InfoRow icon="return" label="Proposed return" value={loan.expectedReturn ? formatSchedule(loan.expectedReturn) : 'No return time proposed.'} />
        {loan.requestNote ? <InfoRow icon="note" label="Borrower note" value={loan.requestNote} /> : null}
      </Card>
      <Reveal key={declining ? 'decline' : 'approve'} distance={6}>
        <Card tone="raised">
          {declining ? (
            <>
              <Kicker>Decline</Kicker>
              <Field label="Reason or note (optional)" value={declineNote} change={setDeclineNote} multiline />
              <Action label="Confirm decline" icon="close" disabled={busy} run={() => dispatch({ type: 'decide', decision: 'declined', note: declineNote })} />
              <Action label="Back to pickup" secondary icon="back" disabled={busy} run={() => setDeclining(false)} />
            </>
          ) : (
            <>
              <Kicker live>Set the pickup</Kicker>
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

const desk = StyleSheet.create({
  strip: { flexDirection: 'row', borderTopWidth: stroke.hair, borderBottomWidth: stroke.hair, borderColor: color.hairline },
  incoming: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingBottom: space.md,
    borderBottomWidth: stroke.hair, borderBottomColor: color.hairline, borderRadius: radius.xs },
  itemName: { ...type.subheading, color: color.ink },
});
