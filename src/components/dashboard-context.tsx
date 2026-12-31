'use client';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import {
  fixtureDashboardDataSource,
  type DashboardSnapshot,
  type ViewerRole,
} from '@/lib/data/dashboard';

export type DashboardViewState =
  | 'success'
  | 'loading'
  | 'empty'
  | 'error'
  | 'offline'
  | 'stale'
  | 'permission-denied';

type DashboardContextValue = {
  snapshot: DashboardSnapshot;
  selectedWardId: string;
  setSelectedWardId: Dispatch<SetStateAction<string>>;
  selectedStationId: string;
  setSelectedStationId: Dispatch<SetStateAction<string>>;
  viewState: DashboardViewState;
  setViewState: Dispatch<SetStateAction<DashboardViewState>>;
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({
  children,
  initialViewState = 'success',
  initialWardId = 'all',
  initialViewerRole = 'operator',
}: {
  children: ReactNode;
  initialViewState?: DashboardViewState;
  initialWardId?: string;
  initialViewerRole?: ViewerRole;
}) {
  const [selectedWardId, setSelectedWardId] = useState(initialWardId);
  const [selectedStationId, setSelectedStationId] = useState('WW-014');
  const [viewState, setViewState] = useState<DashboardViewState>(initialViewState);
  const [searchQuery, setSearchQuery] = useState('');
  const snapshot = useMemo(
    () =>
      fixtureDashboardDataSource.getSnapshot({
        wardId: selectedWardId,
        viewerRole: initialViewerRole,
      }),
    [selectedWardId, initialViewerRole],
  );

  return (
    <DashboardContext.Provider
      value={{
        snapshot,
        selectedWardId,
        setSelectedWardId,
        selectedStationId,
        setSelectedStationId,
        viewState,
        setViewState,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboardContext() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('Dashboard components must be rendered inside DashboardProvider.');
  }
  return context;
}
