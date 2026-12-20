import { useEffect, useState, type Dispatch } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import {
  borrowerRequestIssue, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Route,
} from './demo';
import { Action, Card, EmptyState, Heading, RecordRow, SectionHeading, StatusTag, colors, styles } from './ui';
import { ItemThumbnail, PhotoGallery, PhotoPanel } from './listing-photo';
import { categoryLabels, type CatalogFilters, type EquipmentCategory } from './listing-data';
import { Reveal } from './motion';
import { CatalogCard, FilterChip, ListingSource } from './catalog-ui';
import { Icon } from './icons';
import { SchedulePicker } from './schedule-picker';
import { listingArt } from './illustrations';

type Open = (route: Route) => void;

export function EquipmentScreen({ equipment, loans, initialFilters, focusSearch, search, openItem }: Pick<DemoState, 'equipment' | 'loans'> & {
  initialFilters?: CatalogFilters;
  focusSearch?: boolean;
  search: (query: string) => Promise<Equipment[]>;
  openItem: (item: Equipment, filters: CatalogFilters) => void;
}) {
  const [filters, setFilters] = useState<CatalogFilters>(initialFilters ?? {});
  const [showDepartments, setShowDepartments] = useState(false);
  const { query = '', availableOnly = false, department, category, layout = 'grid' } = filters;
  const searchText = query.trim();
  const [retry, setRetry] = useState(0);
  const [response, setResponse] = useState<{ query: string; retry: number; items?: Equipment[] }>();
  useEffect(() => {
    if (!searchText) return;
    let current = true;
    const timeout = setTimeout(() => {
      void search(searchText).then(items => {
        if (current) setResponse({ query: searchText, retry, items });
      }).catch(() => {
        if (current) setResponse({ query: searchText, retry });
      });
    }, 250);
    return () => { current = false; clearTimeout(timeout); };
  }, [search, searchText, retry]);
  const searchResponse = response?.query === searchText && response.retry === retry ? response : undefined;
  const searching = Boolean(searchText && !searchResponse);
  const failed = Boolean(searchText && searchResponse && !searchResponse.items);
  const source = searchText ? searchResponse?.items ?? [] : equipment;
  const { width, fontScale } = useWindowDimensions();
  const columns = layout === 'grid' && width >= 370 && fontScale < 1.3 ? 2 : 1;
  const options = [...equipment, ...source];
  const departments = [...new Set(options.flatMap(item => item.department ? [item.department] : []))]
    .sort((first, second) => first.localeCompare(second));
  const categories = Object.keys(categoryLabels).filter(key => options.some(item => item.category === key)) as EquipmentCategory[];
  const results = source.filter(item => {
    const available = equipmentAvailability(item, loans) === 'Available';
    return (!availableOnly || available) && (!department || item.department === department)
      && (!category || item.category === category);
  });
  const hasFilters = Boolean(query.trim() || availableOnly || department || category);

  return (
    <>
      <Heading title="Browse equipment" />
      <View style={market.search}>
        <Icon name="search" color={colors.mint} size={20} />
        <TextInput accessibilityLabel="Search equipment" autoFocus={focusSearch} autoCapitalize="none" autoCorrect={false}
          returnKeyType="search" maxLength={100} placeholder="Search gear, labs, or lenders" placeholderTextColor={colors.muted}
          style={market.searchInput} value={query} onChangeText={value => setFilters(current => ({ ...current, query: value }))} />
        {query.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" style={market.clear}
            onPress={() => setFilters(current => ({ ...current, query: '' }))}>
            <Text style={styles.caption}>Clear</Text>
          </Pressable>
        )}
      </View>
      {categories.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
          contentContainerStyle={market.chips}>
          <FilterChip label="All gear" selected={category === undefined} run={() => setFilters(current => ({ ...current, category: undefined }))} />
          {categories.map(key => (
            <FilterChip key={key} label={categoryLabels[key]} selected={category === key}
              run={() => setFilters(current => ({ ...current, category: key }))} />
          ))}
        </ScrollView>
      )}
      <View style={market.filter}>
        <FilterChip label="Available now" selected={availableOnly}
          run={() => setFilters(current => ({ ...current, availableOnly: !current.availableOnly }))} />
        {departments.length > 0 && (
          <FilterChip label={department ?? 'Departments'} icon="building" selected={Boolean(department || showDepartments)}
            expanded={showDepartments} run={() => setShowDepartments(current => !current)} />
        )}
      </View>
      {showDepartments && departments.length > 0 && (
        <Reveal style={market.departmentFilters} distance={6}>
          <FilterChip label="All departments" selected={!department} run={() => {
            setFilters(current => ({ ...current, department: undefined }));
            setShowDepartments(false);
          }} />
          {departments.map(name => (
            <FilterChip key={name} label={name} selected={department === name} run={() => {
              setFilters(current => ({ ...current, department: name }));
              setShowDepartments(false);
            }} />
          ))}
        </Reveal>
      )}
      <View style={market.results}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.section}>
          {searching ? 'Searching…' : failed ? 'Search unavailable' : `${results.length} ${results.length === 1 ? 'listing' : 'listings'}`}
        </Text>
        <View style={market.filter}>
          {(['grid', 'list'] as const).map(view => <FilterChip key={view} label={view === 'grid' ? 'Grid' : 'List'}
            selected={layout === view} run={() => setFilters(current => ({ ...current, layout: view }))} />)}
        </View>
      </View>
      {hasFilters && <FilterChip label="Reset filters" run={() => { setFilters({ layout }); setShowDepartments(false); }} />}
      {failed && <Action secondary label="Retry search" run={() => setRetry(count => count + 1)} />}
      {!searching && !failed && results.length === 0 && <EmptyState title={hasFilters ? 'No matching equipment' : 'No equipment listed'}
        detail={hasFilters ? 'Try another search or reset your filters.' : 'Check back after a campus lender posts gear.'} />}
      <View style={market.grid}>
        {Array.from({ length: Math.ceil(results.length / columns) }, (_, row) => (
          <View key={results[row * columns].id} style={market.row}>
            {results.slice(row * columns, (row + 1) * columns).map(item => {
              const availability = equipmentAvailability(item, loans);
              return <CatalogCard key={item.id} item={item} availability={availability} compact={columns === 2} list={layout === 'list'}
                open={() => openItem(item, filters)} />;
            })}
            {columns === 2 && row * columns + 1 >= results.length && <View style={market.spacer} />}
          </View>
        ))}
      </View>
    </>
  );
}

export function RequestScreen({ item, loans, busy = false, dispatch }: {
  item: Equipment;
  loans: DemoState['loans'];
  busy?: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [expectedReturn, setExpectedReturn] = useState<Date>();
  const [showRequest, setShowRequest] = useState(false);
  const issue = borrowerRequestIssue(item, loans);
  const availability = equipmentAvailability(item, loans);
  return (
    <>
      {(item.photos?.length ?? 0) > 0
        ? <PhotoGallery photos={item.photos ?? []} title={item.name} />
        : <PhotoPanel height={200} art={listingArt(item.category)} backdrop={item.category === 'audio' ? colors.mediaAlt : colors.media} />}
      <Heading title={item.name} />
      <View style={market.filter}>
        <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />
        {item.category ? <StatusTag label={categoryLabels[item.category]} /> : null}
      </View>
      <ListingSource item={item} />
      {!showRequest && !issue && <Action label="Request to borrow" icon="arrow" run={() => setShowRequest(true)} />}
      {issue ? <EmptyState title="Request unavailable" detail={issue} /> : showRequest && (
        <Reveal style={market.grid}>
          <SectionHeading>Request details</SectionHeading>
          <Card>
            <SchedulePicker label="Proposed return" value={expectedReturn} change={setExpectedReturn} />
            {expectedReturn && expectedReturn.getTime() <= Date.now() &&
              <Text style={styles.body}>Choose a return date and time in the future.</Text>}
          </Card>
          <Action label={busy ? 'Sending request…' : 'Send request'} icon="arrow" disabled={busy || !expectedReturn || expectedReturn.getTime() <= Date.now()}
            run={() => { if (expectedReturn) dispatch({ type: 'request', expectedReturn: expectedReturn.toISOString(), requestNote: '' }); }} />
        </Reveal>
      )}
      {item.description ? (
        <View style={market.about}>
          <SectionHeading>About this item</SectionHeading>
          <Text style={styles.body}>{item.description}</Text>
        </View>
      ) : null}
    </>
  );
}

export function ActivityScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  const active = loans.filter(loan => loan.status !== 'returned' && loan.status !== 'declined');
  const history = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  return (
    <>
      <Heading title="My activity" detail="Track approvals, pickups, and returns." />
      {loans.length === 0 && <EmptyState title="No requests yet" detail="Choose an item to send your first request." />}
      {[{ title: 'Active', records: active }, { title: 'Past requests', records: history }].map(group =>
        group.records.length > 0 && (
          <ActivityGroup key={group.title} title={group.title} loans={group.records} equipment={equipment} open={open} />
        ))}
    </>
  );
}

function ActivityGroup({ title, equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { title: string; open: Open }) {
  return (
    <>
      <SectionHeading>{title}</SectionHeading>
      {loans.map(loan => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        const past = loan.status === 'returned' || loan.status === 'declined';
        return <RecordRow key={loan.id} title={item.name} detail={item.lender} icon="activity" badge={statusText[loan.status].title}
          thumbnail={<ItemThumbnail item={item} size={48} />}
          tone={past ? 'closed' : loan.status === 'approved' ? 'positive' : 'waiting'} action="View request"
          run={() => open({ page: 'loan', loanId: loan.id, role: 'borrower' })} />;
      })}
    </>
  );
}

const market = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 13, paddingRight: 8, minHeight: 50,
    backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 12 },
  searchInput: { flex: 1, minWidth: 0, color: colors.text, fontSize: 16, paddingVertical: 10, minHeight: 48 },
  clear: { paddingHorizontal: 8, minHeight: 44, justifyContent: 'center' },
  chips: { flexDirection: 'row', gap: 7 },
  filter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  departmentFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, padding: 10, backgroundColor: colors.surface, borderRadius: 12 },
  results: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  grid: { gap: 12, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 10 },
  spacer: { flex: 1, minWidth: 0 },
  about: { gap: 6, borderTopColor: colors.line, borderTopWidth: 1, paddingTop: 10 },
});
