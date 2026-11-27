import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../../shared/store/authStore';
import { getCachedHistory, saveCachedHistory } from '../../../shared/storage/catalogStorage';
import { getHealthScoreTier, HealthScoreTier } from '../../../shared/components/HealthScoreBadge';
import { deleteHistoryEntry, fetchHistoryPage } from '../model/history_api';
import {
  CustomDateRange,
  HistoryEntry,
  HistoryFilters,
  JourneyScanPoint,
  JourneyTimeRange,
} from '../model/history_types';

const JOURNEY_STORAGE_KEY = '@aureskin_history_journey_visible';

const PAGE_SIZE = 20;

const EMPTY_FILTERS: HistoryFilters = {
  startDate: null,
  endDate: null,
  skinTypes: [],
  conditions: [],
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function formatDateForSearch(date: string): string {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : parsedDate.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function useHistory() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<HistoryFilters>(EMPTY_FILTERS);
  const [isFilterSheetVisible, setFilterSheetVisible] = useState(false);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  // Skin Health Journey States (defaults to toggled off initially)
  const [isJourneyVisible, setIsJourneyVisible] = useState<boolean>(false);
  const [journeyTimeRange, setJourneyTimeRange] = useState<JourneyTimeRange>('month');
  const [journeyCustomRange, setJourneyCustomRange] = useState<CustomDateRange>({
    startDate: null,
    endDate: null,
  });
  const [selectedGraphPointId, setSelectedGraphPointId] = useState<string | null>(null);

  // Load journey toggle preference from persistent storage
  useEffect(() => {
    void AsyncStorage.getItem(JOURNEY_STORAGE_KEY).then((stored) => {
      if (stored !== null) {
        setIsJourneyVisible(stored === 'true');
      }
    });
  }, []);

  const historyQuery = useInfiniteQuery({
    queryKey: ['history', 'list', userId],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const page = await fetchHistoryPage({ limit: PAGE_SIZE, offset: pageParam });
      if (pageParam === 0 && userId && Array.isArray(page?.items)) {
        void saveCachedHistory(userId, page);
      }
      return page;
    },
    getNextPageParam: (lastPage) => lastPage?.nextOffset ?? undefined,
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes stale time during active navigation
    refetchOnMount: 'always', // Always revalidate & fetch latest past scans on initial screen load / reload
  });

  // Pre-load from disk cache immediately so the user doesn't see a blank state or waiting spinner
  useEffect(() => {
    if (!userId) return;
    const existing = queryClient.getQueryData(['history', 'list', userId]);
    if (!existing) {
      void getCachedHistory<any>(userId).then((cached) => {
        if (cached && (cached.items?.length || cached.pages?.length)) {
          const pagesPayload = cached.pages ? cached : { pages: [cached], pageParams: [0] };
          queryClient.setQueryData(['history', 'list', userId], pagesPayload);
        }
      });
    }
  }, [userId, queryClient]);

  // Always refresh past scans when the History tab comes into focus
  useFocusEffect(
    useCallback(() => {
      if (userId) {
        void queryClient.refetchQueries({
          queryKey: ['history', 'list', userId],
          type: 'active',
        });
      }
    }, [userId, queryClient])
  );

  const deleteMutation = useMutation({
    mutationFn: deleteHistoryEntry,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['history'] });
      setSelectedEntryId(null);
    },
  });

  const entries = useMemo(() => {
    const pages = historyQuery.data?.pages;
    if (!Array.isArray(pages)) return [];
    return pages.flatMap((page) => (Array.isArray(page?.items) ? page.items : []));
  }, [historyQuery.data]);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
    return entries.filter((entry) => {
      if (!entry) return false;
      const createdAt = typeof entry.created_at === 'string' ? entry.created_at : '';
      const dateValue = createdAt.slice(0, 10);
      const matchesSearch =
        !normalizedQuery ||
        [formatDateForSearch(createdAt), entry.skin_type ?? ''].some((value) =>
          value.toLocaleLowerCase().includes(normalizedQuery)
        );
      const matchesStartDate = !filters.startDate || (dateValue && dateValue >= filters.startDate);
      const matchesEndDate = !filters.endDate || (dateValue && dateValue <= filters.endDate);
      const matchesSkinType =
        filters.skinTypes.length === 0 || filters.skinTypes.includes(entry.skin_type ?? '');
      const entryConditions = Array.isArray(entry.conditions) ? entry.conditions : [];
      const matchesConditions =
        filters.conditions.length === 0 ||
        filters.conditions.some((condition) => entryConditions.includes(condition));

      return (
        matchesSearch &&
        matchesStartDate &&
        matchesEndDate &&
        matchesSkinType &&
        matchesConditions
      );
    });
  }, [entries, filters, searchQuery]);

  const refresh = async () => {
    await historyQuery.refetch();
  };

  const retry = () => {
    void historyQuery.refetch();
  };

  const loadNextPage = () => {
    if (historyQuery.hasNextPage && !historyQuery.isFetchingNextPage) {
      void historyQuery.fetchNextPage();
    }
  };

  const applyFilters = (nextFilters: HistoryFilters) => {
    setFilters(nextFilters);
    setFilterSheetVisible(false);
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setFilterSheetVisible(false);
  };

  const deleteEntry = (id: string) => {
    deleteMutation.reset();
    deleteMutation.mutate(id);
  };

  // Toggle journey visibility and persist to AsyncStorage
  const toggleJourneyVisibility = (visible?: boolean) => {
    setIsJourneyVisible((prev) => {
      const next = typeof visible === 'boolean' ? visible : !prev;
      void AsyncStorage.setItem(JOURNEY_STORAGE_KEY, String(next));
      return next;
    });
  };

  // Derive chronological journey data points based on journeyTimeRange
  const journeyPoints = useMemo<JourneyScanPoint[]>(() => {
    if (!entries || entries.length === 0) return [];

    const latestEntryTime = new Date(entries[0].created_at).getTime();
    const now = Date.now();
    // Anchor to latest scan if all scans are historical (> 30 days old), else now
    const anchorTime = Math.abs(now - latestEntryTime) > 30 * 86400000 ? latestEntryTime : now;

    const filtered = entries.filter((entry) => {
      const entryTime = new Date(entry.created_at).getTime();
      if (isNaN(entryTime)) return false;

      if (journeyTimeRange === 'week') {
        return entryTime >= anchorTime - 7 * 86400000 && entryTime <= anchorTime + 86400000;
      }
      if (journeyTimeRange === 'month') {
        return entryTime >= anchorTime - 30 * 86400000 && entryTime <= anchorTime + 86400000;
      }
      if (journeyTimeRange === 'year') {
        return entryTime >= anchorTime - 365 * 86400000 && entryTime <= anchorTime + 86400000;
      }
      if (journeyTimeRange === 'custom') {
        const dateStr = entry.created_at.slice(0, 10);
        const matchStart = !journeyCustomRange.startDate || dateStr >= journeyCustomRange.startDate;
        const matchEnd = !journeyCustomRange.endDate || dateStr <= journeyCustomRange.endDate;
        return matchStart && matchEnd;
      }
      return true;
    });

    // Sort chronologically ascending (oldest first -> newest last) so the graph renders left to right
    return filtered
      .map((entry) => {
        const d = new Date(entry.created_at);
        const formattedDate = isNaN(d.getTime())
          ? entry.created_at
          : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const day = isNaN(d.getTime()) ? '' : String(d.getDate());
        const month = isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short' });

        return {
          id: entry.id,
          date: entry.created_at,
          formattedDate,
          numericDate: d.getTime(),
          healthScore: Math.round(entry.health_score ?? 0),
          skinType: entry.skin_type,
          conditions: Array.isArray(entry.conditions) ? entry.conditions : [],
          day,
          month,
        };
      })
      .sort((a, b) => a.numericDate - b.numericDate);
  }, [entries, journeyTimeRange, journeyCustomRange]);

  const latestJourneyScan = useMemo<JourneyScanPoint | null>(() => {
    if (journeyPoints.length === 0) return null;
    return journeyPoints[journeyPoints.length - 1];
  }, [journeyPoints]);

  const latestJourneyTier = useMemo<HealthScoreTier | null>(() => {
    if (!latestJourneyScan) return null;
    return getHealthScoreTier(latestJourneyScan.healthScore);
  }, [latestJourneyScan]);

  return {
    entries,
    filteredEntries,
    searchQuery,
    filters,
    isFilterSheetVisible,
    selectedEntryId,
    // Journey state
    isJourneyVisible,
    journeyTimeRange,
    journeyCustomRange,
    journeyPoints,
    latestJourneyScan,
    latestJourneyTier,
    selectedGraphPointId,
    isLoading: historyQuery.isLoading,
    isRefreshing: historyQuery.isRefetching && !historyQuery.isLoading,
    isFetchingNextPage: historyQuery.isFetchingNextPage,
    hasNextPage: Boolean(historyQuery.hasNextPage),
    error: historyQuery.error ? getErrorMessage(historyQuery.error) : null,
    deleteError: deleteMutation.error ? getErrorMessage(deleteMutation.error) : null,
    deletingEntryId: deleteMutation.isPending ? deleteMutation.variables : null,
    actions: {
      setSearchQuery,
      openFilters: () => setFilterSheetVisible(true),
      closeFilters: () => setFilterSheetVisible(false),
      applyFilters,
      resetFilters,
      openEntryActions: (id: string) => {
        deleteMutation.reset();
        setSelectedEntryId(id);
      },
      closeEntryActions: () => setSelectedEntryId(null),
      deleteEntry,
      retry,
      refresh,
      loadNextPage,
      openEntry: () => undefined,
      // Journey actions
      toggleJourneyVisibility,
      setJourneyTimeRange,
      setJourneyCustomRange,
      setSelectedGraphPointId,
    },
  };
}

export type HistoryViewModel = ReturnType<typeof useHistory>;
export type HistoryListItemData = HistoryEntry;
