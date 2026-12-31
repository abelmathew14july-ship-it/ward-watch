export type StationStatus = 'active' | 'offline' | 'fault';
export type ReadingFreshness = 'live' | 'delayed' | 'cached' | 'stale';
export type ViewerRole = 'administrator' | 'operator' | 'responder';

export type Ward = {
  id: string;
  name: string;
  district: string;
};

export type Station = {
  id: string;
  name: string;
  wardId: string;
  location: string;
  status: StationStatus;
  freshness: ReadingFreshness;
  ageLabel: string;
  ageMinutes: number;
  rainfallMm: number;
  rollingRainfallMm: number;
  soilMoisturePct: number | null;
  batteryPct: number;
  communicationReliabilityPct: number;
  firmwareVersion: string;
  sensorFault: string | null;
  coordinates: { x: number; y: number };
  history: {
    rainfall: number[];
    rollingRainfall: number[];
    soilMoisture: Array<number | null>;
    battery: number[];
    communicationReliability: number[];
  };
};

export type Alert = {
  id: string;
  wardId: string;
  stationId: string;
  category: string;
  createdAt: string;
  status: 'Active' | 'Acknowledged';
  acknowledgement: string;
  assignedResponder: string;
};

export type Responder = {
  id: string;
  name: string;
  wardId: string;
  role: string;
  availability: 'Available' | 'On call' | 'Unavailable';
  assignedEvents: number;
  fixtureContact: string;
};

export type DashboardSnapshot = {
  wards: Ward[];
  stations: Station[];
  alerts: Alert[];
  responders: Responder[];
  viewerRole: ViewerRole;
  canViewResponderContacts: boolean;
};

export type DashboardFilters = {
  wardId: string;
  viewerRole: ViewerRole;
};

export interface DashboardDataSource {
  getSnapshot(filters: DashboardFilters): DashboardSnapshot;
}

const wards: Ward[] = [
  { id: 'ward-pv', name: 'Puthenvelikkara', district: 'North Paravur' },
  { id: 'ward-cn', name: 'Chendamangalam', district: 'North Paravur' },
  { id: 'ward-mk', name: 'Moothakunnam', district: 'North Paravur' },
];

const stations: Station[] = [
  {
    id: 'WW-014',
    name: 'Puthenvelikkara North',
    wardId: 'ward-pv',
    location: 'North embankment',
    status: 'active',
    freshness: 'live',
    ageLabel: '2 min ago',
    ageMinutes: 2,
    rainfallMm: 4.2,
    rollingRainfallMm: 18.6,
    soilMoisturePct: 61,
    batteryPct: 92,
    communicationReliabilityPct: 99,
    firmwareVersion: '0.2.0-fixture',
    sensorFault: null,
    coordinates: { x: 27, y: 33 },
    history: {
      rainfall: [2, 4, 3, 5, 4, 7, 4],
      rollingRainfall: [10, 12, 14, 12, 16, 20, 19],
      soilMoisture: [55, 56, 58, 60, 59, 62, 61],
      battery: [96, 95, 95, 94, 93, 93, 92],
      communicationReliability: [99, 98, 99, 97, 99, 98, 99],
    },
  },
  {
    id: 'WW-021',
    name: 'Chendamangalam East',
    wardId: 'ward-cn',
    location: 'East service road',
    status: 'offline',
    freshness: 'delayed',
    ageLabel: '1 hr 14 min ago',
    ageMinutes: 74,
    rainfallMm: 7.8,
    rollingRainfallMm: 31.4,
    soilMoisturePct: 72,
    batteryPct: 34,
    communicationReliabilityPct: 68,
    firmwareVersion: '0.2.0-fixture',
    sensorFault: null,
    coordinates: { x: 62, y: 41 },
    history: {
      rainfall: [3, 4, 6, 5, 7, 8, 8],
      rollingRainfall: [14, 18, 19, 23, 24, 29, 31],
      soilMoisture: [63, 65, 66, 68, 70, 71, 72],
      battery: [49, 46, 44, 41, 39, 36, 34],
      communicationReliability: [94, 91, 87, 81, 77, 72, 68],
    },
  },
  {
    id: 'WW-008',
    name: 'Moothakunnam Central',
    wardId: 'ward-mk',
    location: 'Central community site',
    status: 'fault',
    freshness: 'cached',
    ageLabel: '3 hr 06 min ago',
    ageMinutes: 186,
    rainfallMm: 0,
    rollingRainfallMm: 12.1,
    soilMoisturePct: null,
    batteryPct: 78,
    communicationReliabilityPct: 94,
    firmwareVersion: '0.1.8-fixture',
    sensorFault: 'Soil moisture sensor not responding',
    coordinates: { x: 47, y: 73 },
    history: {
      rainfall: [1, 2, 2, 1, 0, 0, 0],
      rollingRainfall: [9, 10, 11, 12, 12, 12, 12],
      soilMoisture: [50, 51, 52, null, null, null, null],
      battery: [82, 81, 80, 80, 79, 79, 78],
      communicationReliability: [96, 95, 95, 94, 94, 94, 94],
    },
  },
];

const alerts: Alert[] = [
  {
    id: 'AL-204',
    wardId: 'ward-cn',
    stationId: 'WW-021',
    category: 'Connectivity lost',
    createdAt: '31 Dec 2026, 09:58',
    status: 'Active',
    acknowledgement: 'Not acknowledged',
    assignedResponder: 'Anjali P.',
  },
  {
    id: 'AL-203',
    wardId: 'ward-mk',
    stationId: 'WW-008',
    category: 'Sensor fault',
    createdAt: '31 Dec 2026, 08:06',
    status: 'Acknowledged',
    acknowledgement: 'Acknowledged by R. Nair',
    assignedResponder: 'R. Nair',
  },
  {
    id: 'AL-202',
    wardId: 'ward-pv',
    stationId: 'WW-014',
    category: 'Rainfall observation',
    createdAt: '31 Dec 2026, 07:42',
    status: 'Acknowledged',
    acknowledgement: 'Acknowledged by S. Thomas',
    assignedResponder: 'S. Thomas',
  },
];

const responders: Responder[] = [
  {
    id: 'R-01',
    name: 'Anjali P.',
    wardId: 'ward-cn',
    role: 'Ward responder',
    availability: 'Available',
    assignedEvents: 1,
    fixtureContact: 'TEST ONLY: +91 00000 00001',
  },
  {
    id: 'R-02',
    name: 'R. Nair',
    wardId: 'ward-mk',
    role: 'Technical operator',
    availability: 'On call',
    assignedEvents: 1,
    fixtureContact: 'TEST ONLY: +91 00000 00002',
  },
  {
    id: 'R-03',
    name: 'S. Thomas',
    wardId: 'ward-pv',
    role: 'Ward responder',
    availability: 'Unavailable',
    assignedEvents: 0,
    fixtureContact: 'TEST ONLY: +91 00000 00003',
  },
];

export const fixtureDashboardDataSource: DashboardDataSource = {
  getSnapshot({ wardId, viewerRole }) {
    const matchesWard = <T extends { wardId: string }>(record: T) =>
      wardId === 'all' || record.wardId === wardId;

    return {
      wards,
      stations: stations.filter(matchesWard),
      alerts: alerts.filter(matchesWard),
      responders: responders.filter(matchesWard),
      viewerRole,
      canViewResponderContacts: viewerRole === 'administrator',
    };
  },
};
