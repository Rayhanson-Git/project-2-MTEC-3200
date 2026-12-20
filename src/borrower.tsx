import { useEffect, useState, type Dispatch } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { color, radius, space, stroke, touch, type } from './tokens';
import {
  borrowerRequestIssue, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Route,
} from './demo';
import { Action, Card, EmptyState, FieldError, Heading, Kicker, RecordRow, SectionHeading, StatusTag, styles, useFocusRing } from './ui';
import { ItemThumbnail, PhotoGallery, PhotoPanel } from './listing-photo';
import { categoryLabels, type CatalogFilters, type EquipmentCategory } from './listing-data';
import { Reveal, Skeleton, haptic, stagger } from './motion';
import { HandoffMini } from './handoff-line';
import { statusTone } from './loan-stages';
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
  const [searchFocused, setSearchFocused] = useState(false);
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
      <Heading kicker="Catalog" title="Browse equipment" />
      <View style={[market.search, searchFocused && market.searchFocused]}>
        <Icon name="search" color={searchFocused ? color.ink : color.ice} size={20} />
        <TextInput accessibilityLabel="Search equipment" autoFocus={focusSearch} autoCapitalize="none" autoCorrect={false}
          returnKeyType="search" maxLength={100} placeholder="Search gear, labs or lenders" placeholderTextColor={color.muted}
          onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} selectionColor={color.signal}
          style={market.searchInput} value={query} onChangeText={value => setFilters(current => ({ ...current, query: value }))} />
        {query.length > 0 && <ClearSearch run={() => setFilters(current => ({ ...current, query: '' }))} />}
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
        <View style={market.count}>
          <Text style={market.countValue}>{searching ? '··' : failed ? '!!' : String(results.length).padStart(2, '0')}</Text>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.kicker}>
            {searching ? 'Searching…' : failed ? 'Search unavailable' : results.length === 1 ? 'listing' : 'listings'}
          </Text>
        </View>
        <View style={market.layout}>
          {(['grid', 'list'] as const).map(view => (
            <LayoutOption key={view} view={view} selected={layout === view}
              run={() => setFilters(current => ({ ...current, layout: view }))} />
          ))}
        </View>
      </View>
      {hasFilters && <FilterChip label="Reset filters" run={() => { setFilters({ layout }); setShowDepartments(false); }} />}
      {failed && <Action secondary label="Retry search" run={() => setRetry(count => count + 1)} />}
      {searching && <SearchPlaceholder columns={columns} list={layout === 'list'} />}
      {!searching && !failed && results.length === 0 && <EmptyState title={hasFilters ? 'No matching equipment' : 'No equipment listed'}
        detail={hasFilters ? 'Try another search or reset your filters.' : 'Check back after a campus lender posts gear.'} />}
      <View style={market.grid}>
        {!searching && Array.from({ length: Math.ceil(results.length / columns) }, (_, row) => (
          <Reveal key={`${layout}-${results[row * columns].id}`} delay={stagger(row)} style={market.row}>
            {results.slice(row * columns, (row + 1) * columns).map(item => {
              const availability = equipmentAvailability(item, loans);
              return <CatalogCard key={item.id} item={item} availability={availability} compact={columns === 2} list={layout === 'list'}
                open={() => openItem(item, filters)} />;
            })}
            {columns === 2 && row * columns + 1 >= results.length && <View style={market.spacer} />}
          </Reveal>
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
        : <PhotoPanel height={220} frame art={listingArt(item.category)} backdrop={item.category === 'audio' ? color.mediaAlt : color.media} />}
      <Heading kicker={item.category ? categoryLabels[item.category] : 'Equipment'} title={item.name} />
      <View style={market.filter}>
        <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'closed'} />
      </View>
      <ListingSource item={item} />
      {!showRequest && !issue && <Action label="Request to borrow" icon="arrow" run={() => setShowRequest(true)} />}
      {issue ? <EmptyState title="Request unavailable" detail={issue} /> : showRequest && (
        <Reveal style={market.grid}>
          <Card tone="raised">
            <View style={market.draftTop}>
              <Kicker live>Request · draft</Kicker>
              <Text style={styles.kicker}>To {item.lender}</Text>
            </View>
            <SchedulePicker label="Proposed return" value={expectedReturn} change={setExpectedReturn} />
            {expectedReturn && expectedReturn.getTime() <= Date.now()
              ? <FieldError text="Choose a return date and time in the future." />
              : <Text style={styles.caption}>The lender sets the pickup before this time.</Text>}
            <Action label={busy ? 'Sending request…' : 'Send request'} icon="arrow" disabled={busy || !expectedReturn || expectedReturn.getTime() <= Date.now()}
              run={() => { if (expectedReturn) dispatch({ type: 'request', expectedReturn: expectedReturn.toISOString(), requestNote: '' }); }} />
          </Card>
        </Reveal>
      )}
      {item.description ? (
        <View style={market.about}>
          <SectionHeading index="01">About this item</SectionHeading>
          <Text style={styles.bodyInk}>{item.description}</Text>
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
      <Heading kicker="Borrower" title="My activity" detail="Track approvals, pickups and returns." />
      {loans.length === 0 && <EmptyState title="No requests yet" detail="Choose an item to send your first request." />}
      {[{ title: 'Active', index: '01', records: active }, { title: 'Past requests', index: '02', records: history }].map(group =>
        group.records.length > 0 && (
          <ActivityGroup key={group.title} title={group.title} index={group.index} loans={group.records} equipment={equipment} open={open} />
        ))}
    </>
  );
}

function ActivityGroup({ title, index, equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { title: string; index: string; open: Open }) {
  return (
    <>
      <SectionHeading index={index} trailing={<Text style={styles.kicker}>{String(loans.length).padStart(2, '0')}</Text>}>{title}</SectionHeading>
      {loans.map((loan, position) => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        return (
          <Reveal key={loan.id} delay={stagger(position)}>
            <RecordRow title={item.name} detail={item.lender} icon="activity" badge={statusText[loan.status].title}
              thumbnail={<ItemThumbnail item={item} size={52} />} meta={<HandoffMini status={loan.status} />}
              tone={statusTone(loan.status)} action="View request"
              run={() => open({ page: 'loan', loanId: loan.id, role: 'borrower' })} />
          </Reveal>
        );
      })}
    </>
  );
}

function ClearSearch({ run }: { run: () => void }) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={[market.clear, ring.focused && styles.focusRing]} onPress={() => { haptic.tap(); run(); }}>
      <Icon name="close" color={color.ice} size={18} />
    </Pressable>
  );
}

/** Grid or list, as two small icon toggles. */
function LayoutOption({ view, selected, run }: { view: 'grid' | 'list'; selected: boolean; run: () => void }) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={view === 'grid' ? 'Grid' : 'List'} accessibilityState={{ selected }}
      onPress={() => { haptic.tap(); run(); }} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={[market.layoutOption, selected && market.layoutSelected, ring.focused && styles.focusRing]}>
      <Icon name={view} color={selected ? color.ink : color.muted} size={19} />
    </Pressable>
  );
}

/** Placeholder cards while a search is on its way. */
function SearchPlaceholder({ columns, list }: { columns: number; list: boolean }) {
  return (
    <View accessible={false} style={market.grid}>
      {[0, 1].map(row => (
        <View key={row} style={market.row}>
          {Array.from({ length: columns }, (_, column) => (
            <View key={column} style={[market.placeholder, list && market.placeholderList]}>
              <Skeleton height={list ? 72 : 120} width={list ? 72 : undefined} />
              <View style={market.placeholderLines}>
                <Skeleton height={12} width="70%" />
                <Skeleton height={10} width="45%" />
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const webInput = { outlineWidth: 0 };

const market = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.lg, paddingRight: space.xs, minHeight: 56,
    backgroundColor: color.sunken, borderColor: color.rule, borderWidth: stroke.hair, borderRadius: radius.md },
  searchFocused: { borderColor: color.ink, backgroundColor: color.night },
  searchInput: { ...type.body, fontSize: 16, flex: 1, minWidth: 0, color: color.ink, paddingVertical: space.sm, minHeight: 48, ...webInput },
  clear: { width: touch, minHeight: touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  chips: { flexDirection: 'row', gap: space.sm },
  filter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  departmentFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, padding: space.md, backgroundColor: color.surface,
    borderRadius: radius.md, borderWidth: stroke.hair, borderColor: color.hairline },
  results: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm,
    paddingTop: space.sm, borderTopWidth: stroke.hair, borderTopColor: color.hairline },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  countValue: { ...type.readout, color: color.ink },
  layout: { flexDirection: 'row', gap: 2, padding: 2, borderRadius: radius.sm, borderWidth: stroke.hair, borderColor: color.hairline },
  layoutOption: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.xs + 2,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  layoutSelected: { backgroundColor: color.raised },
  grid: { gap: space.md, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: space.md },
  spacer: { flex: 1, minWidth: 0 },
  placeholder: { flex: 1, minWidth: 0, gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: stroke.hair, borderColor: color.hairline },
  placeholderList: { flexDirection: 'row', alignItems: 'center' },
  placeholderLines: { flex: 1, gap: space.sm },
  draftTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  about: { gap: space.sm },
});
