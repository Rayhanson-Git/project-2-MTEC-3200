import { useState, type Dispatch } from 'react';
import { Text, View } from 'react-native';
import {
  deskLoans, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Loan, type Role, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, Heading, RecordRow, SectionHeading, styles } from './ui';

import { PhotoPanel } from './listing-photo';
import { SchedulePicker } from './schedule-picker';
import { formatSchedule, timestamp } from './loan-schedule';

type Open = (route: Route) => void;

export function DeskScreen({ equipment, loans, role, open }: Pick<DemoState, 'equipment' | 'loans'> & {
  role: Exclude<Role, 'borrower'>;
  open: Open;
}) {
  const queue = deskLoans(role, loans);
  const past = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  return (
    <>
      <Heading title={role === 'staff' ? 'Staff handoffs' : 'Lending desk'}
        detail={role === 'staff' ? 'Record pickups and confirm returns.' : 'Manage your inventory and loan requests.'} />
      {role === 'lender' && <Action label="Add equipment" icon="plus" run={() => open({ page: 'listing' })} />}
      <SectionHeading>{role === 'staff' ? 'Pickups and returns' : 'Requests and handoffs'}</SectionHeading>
      {queue.length === 0 && <EmptyState title="You’re caught up" detail="New requests and upcoming handoffs will appear here." />}
      {queue.map(loan => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        return (
          <RecordRow key={loan.id} title={item.name} badge={statusText[loan.status].title}
            tone={loan.status === 'approved' ? 'positive' : 'waiting'} icon="activity"
            action={loan.status === 'pending' ? 'Review request' : 'Open handoff'}
            run={() => open(loan.status === 'pending' ? { page: 'review', loanId: loan.id }
              : { page: 'loan', loanId: loan.id, role })} />
        );
      })}
      {role === 'lender' && (
        <>
          <SectionHeading>Your equipment</SectionHeading>
          {equipment.length === 0 && <EmptyState title="No equipment listed" detail="Add your first item to start accepting requests." />}
          {equipment.map(item => (
            <RecordRow key={item.id} title={item.name} detail={[item.department, item.pickupLocation].filter(Boolean).join(' • ')}
              badge={equipmentAvailability(item, loans)} icon={/camera/i.test(item.name) ? 'camera' : 'equipment'}
              thumbnail={item.photos?.[0] && (
                <View style={{ width: 60 }}>
                  <PhotoPanel source={item.photos[0].source} height={60} crop />
                </View>
              )}
              action="Edit equipment" run={() => open({ page: 'listing', itemId: item.id })} />
          ))}
        </>
      )}
      {past.length > 0 && (
        <>
          <SectionHeading>Past handoffs</SectionHeading>
          {past.map(loan => {
            const item = equipment.find(record => record.id === loan.equipmentId);
            if (!item) return null;
            return (
              <RecordRow key={loan.id} title={item.name} icon="activity" badge={statusText[loan.status].title}
                tone="closed" action="View past record" run={() => open({ page: 'loan', loanId: loan.id, role })} />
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
      <Heading title="Review request" detail={item.name} />
      <Card>
        <Text style={styles.label}>Proposed return</Text>
        <Text style={styles.body}>{loan.expectedReturn ? formatSchedule(loan.expectedReturn) : 'No return time proposed.'}</Text>
        {loan.requestNote && <Text style={styles.body}>Borrower note: {loan.requestNote}</Text>}
      </Card>
      <Card>
        {declining ? (
          <>
            <Field label="Reason or note (optional)" value={declineNote} change={setDeclineNote} multiline />
            <Action label="Confirm decline" disabled={busy} run={() => dispatch({ type: 'decide', decision: 'declined', note: declineNote })} />
            <Action label="Back to pickup" secondary disabled={busy} run={() => setDeclining(false)} />
          </>
        ) : (
          <>
            <Field label="Pickup location" value={location} change={setLocation} maxLength={160} />
            <SchedulePicker label="Pickup appointment" value={pickup} change={setPickup} />
            {invalidPickup && <Text style={styles.body}>Choose a future pickup time before the proposed return.</Text>}
            <Field label="How to find the pickup (optional)" value={instructions} change={setInstructions} multiline maxLength={500} />
            <Action label="Approve request" icon="arrow" disabled={busy || !location.trim() || !pickup || invalidPickup}
              run={() => {
                if (pickup) dispatch({ type: 'decide', decision: 'approved',
                  pickup: { location: location.trim(), at: pickup.toISOString(), instructions: instructions.trim() } });
              }} />
            <Action label="Decline request" secondary disabled={busy} run={() => setDeclining(true)} />
          </>
        )}
      </Card>
    </>
  );
}
