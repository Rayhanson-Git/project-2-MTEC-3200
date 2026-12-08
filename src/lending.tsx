import { useState, type Dispatch } from 'react';
import { Pressable, Text } from 'react-native';
import {
  deskLoans, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Loan, type Role, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, Heading, RecordRow, SectionHeading, styles } from './ui';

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
            <RecordRow key={item.id} title={item.name} detail={item.pickupLocation}
              badge={equipmentAvailability(item, loans)} icon={/camera/i.test(item.name) ? 'camera' : 'equipment'}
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

export function ReviewScreen({ item, loan, dispatch }: {
  item: Equipment;
  loan: Loan;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [note, setNote] = useState('');
  return (
    <>
      <Heading title="Review request" detail={item.name} />
      <Card>
        <Text style={styles.label}>Return arrangement</Text>
        <Text style={styles.body}>{loan.expectedReturn || 'Flexible, to be agreed with the borrower.'}</Text>
        {loan.requestNote && <Text style={styles.body}>Borrower note: {loan.requestNote}</Text>}
        <Text style={styles.body}>Default pickup: {item.pickupLocation}</Text>
        <Field label="Pickup or decision note (optional)" value={note} change={setNote} multiline />
        <Action label="Approve request" icon="arrow" run={() => dispatch({ type: 'decide', decision: 'approved', note })} />
        <Action label="Decline request" secondary run={() => dispatch({ type: 'decide', decision: 'declined', note })} />
      </Card>
    </>
  );
}

export function ListingScreen({ item, dispatch }: { item?: Equipment; dispatch: Dispatch<DemoEvent> }) {
  const [name, setName] = useState(item?.name ?? '');
  const [pickupLocation, setPickupLocation] = useState(item?.pickupLocation ?? '');
  const [available, setAvailable] = useState(item?.available ?? true);
  return (
    <>
      <Heading title={item ? "Edit equipment" : "Add equipment"} />
      <Card>
        <Field label="Equipment name" value={name} change={setName} />
        <Field label="Pickup location" value={pickupLocation} change={setPickupLocation} />
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: available }}
          onPress={() => setAvailable(value => !value)} style={styles.checkRow}>
          <Text style={styles.status}>{available ? '✓' : '○'}</Text>
          <Text style={styles.label}>Available for requests</Text>
        </Pressable>
        <Action label="Save equipment" run={() => dispatch({
          type: 'saveListing', listing: { name, pickupLocation, available },
        })} />
      </Card>
    </>
  );
}
