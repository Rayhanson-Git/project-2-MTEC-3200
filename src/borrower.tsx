import { useState, type Dispatch } from 'react';
import { Text } from 'react-native';
import {
  borrowerRequestIssue, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, Heading, StatusTag, styles } from './ui';

type Open = (route: Route) => void;

export function EquipmentScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  return (
    <>
      <Heading title="Borrow equipment" />
      <Action label="My activity" secondary run={() => open({ page: 'activity' })} />
      {equipment.length === 0 && <EmptyState title="No listings yet" detail="Check back after a lender adds equipment." />}
      {equipment.map(item => {
        const availability = equipmentAvailability(item, loans);
        return (
          <Card key={item.id}>
            <Text style={styles.section}>{item.name}</Text>
            <Text style={styles.body}>{item.lender}</Text>
            <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />
            <Action secondary label={item.name === 'Mirrorless camera' ? 'View camera' : 'View equipment'}
              spokenLabel={`View ${item.name}`} run={() => open({ page: 'request', itemId: item.id })} />
          </Card>
        );
      })}
    </>
  );
}

export function RequestScreen({ item, loans, dispatch }: {
  item: Equipment;
  loans: DemoState['loans'];
  dispatch: Dispatch<DemoEvent>;
}) {
  const [expectedReturn, setExpectedReturn] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const issue = borrowerRequestIssue(item, loans);
  return (
    <>
      <Heading
        title={item.name === 'Mirrorless camera' ? 'Request a camera' : 'Request equipment'}
        detail={`${item.name} · ${item.lender}`}
      />
      <Card>
        {issue ? <Text style={styles.body}>{issue}</Text> : (
          <>
            <Field label="Expected return (optional)" value={expectedReturn}
              change={setExpectedReturn} hint="Friday afternoon" />
            <Field label="Note to lender (optional)" value={requestNote} change={setRequestNote} />
            <Action label="Send request"
              run={() => dispatch({ type: 'request', expectedReturn, requestNote })} />
          </>
        )}
      </Card>
    </>
  );
}

export function ActivityScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  return (
    <>
      <Heading title="My activity" />
      {loans.length === 0 && <EmptyState title="No requests yet" detail="Choose an item to send your first request." />}
      {loans.map(loan => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        const past = loan.status === 'returned' || loan.status === 'declined';
        const label = loan.status === 'pending' ? 'View request'
          : past ? 'View past request' : 'View loan';
        return (
          <Card key={loan.id}>
            <Text style={styles.section}>{item.name}</Text>
            <StatusTag label={statusText[loan.status].title} tone={past ? 'closed' : loan.status === 'approved' ? 'positive' : 'waiting'} />
            <Action label={label} spokenLabel={`${label}, ${item.name}, ${statusText[loan.status].title}`}
              run={() => open({ page: 'loan', loanId: loan.id, role: 'borrower' })} secondary={past} />
          </Card>
        );
      })}
    </>
  );
}
