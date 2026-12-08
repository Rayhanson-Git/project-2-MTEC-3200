import { useState, type Dispatch } from 'react';
import { Pressable, Text } from 'react-native';
import {
  deskLoans, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Loan, type Role, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, Heading, StatusTag, styles } from './ui';

type Open = (route: Route) => void;

export function DeskScreen({ equipment, loans, role, open }: Pick<DemoState, 'equipment' | 'loans'> & {
  role: Exclude<Role, 'borrower'>;
  open: Open;
}) {
  const queue = deskLoans(role, loans);
  const past = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  return (
    <>
      <Heading title={role === 'staff' ? 'Staff handoffs' : 'Lending desk'} />
      {role === 'lender' && <Action label="Add equipment" run={() => open({ page: 'listing' })} />}
      <Text accessibilityRole="header" style={styles.label}>
        {role === 'staff' ? 'Pickups and returns' : 'Requests and handoffs'}
      </Text>
      {queue.length === 0 && <EmptyState title="You’re caught up" detail="New requests and upcoming handoffs will appear here." />}
      {queue.map(loan => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        return (
          <Card key={loan.id}>
            <Text style={styles.section}>{item.name}</Text>
            <StatusTag label={statusText[loan.status].title} tone={loan.status === 'approved' ? 'positive' : 'waiting'} />
            {loan.status === 'pending' ? (
              <Action label="Review request" run={() => open({ page: 'review', loanId: loan.id })} />
            ) : (
              <Action label={`Open ${item.name.toLowerCase()} handoff`}
                run={() => open({ page: 'loan', loanId: loan.id, role })} />
            )}
          </Card>
        );
      })}
      {role === 'lender' && (
        <>
          <Text accessibilityRole="header" style={styles.label}>Your equipment</Text>
          {equipment.length === 0 && <EmptyState title="No equipment listed" detail="Add your first item to start accepting requests." />}
          {equipment.map(item => (
            <Card key={item.id}>
              <Text style={styles.section}>{item.name}</Text>
              <Text style={styles.body}>{equipmentAvailability(item, loans)}</Text>
              <Action label={`Edit ${item.name.toLowerCase()}`} secondary
                run={() => open({ page: 'listing', itemId: item.id })} />
            </Card>
          ))}
        </>
      )}
      {past.length > 0 && (
        <>
          <Text accessibilityRole="header" style={styles.label}>Past handoffs</Text>
          {past.map(loan => {
            const item = equipment.find(record => record.id === loan.equipmentId);
            if (!item) return null;
            return (
              <Card key={loan.id}>
                <Text style={styles.section}>{item.name}</Text>
                <StatusTag label={statusText[loan.status].title} tone="closed" />
                <Action label="View record" spokenLabel={`View past record for ${item.name}`} secondary
                  run={() => open({ page: 'loan', loanId: loan.id, role })} />
              </Card>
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
      <Heading title="Review request" detail={`${item.name} · ${item.lender}`} />
      <Card>
        <Text style={styles.label}>Return arrangement</Text>
        <Text style={styles.body}>{loan.expectedReturn || 'Flexible, to be agreed with the borrower.'}</Text>
        {loan.requestNote && <Text style={styles.body}>Borrower note: {loan.requestNote}</Text>}
        <Text style={styles.body}>Default pickup: {item.pickupLocation}</Text>
        <Field label="Pickup or decision note (optional)" value={note} change={setNote} />
        <Action label="Approve" run={() => dispatch({ type: 'decide', decision: 'approved', note })} />
        <Action label="Decline" secondary run={() => dispatch({ type: 'decide', decision: 'declined', note })} />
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
        <Field label="Name" value={name} change={setName} />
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
