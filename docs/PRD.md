# WARD WATCH
## Product Requirements Document (PRD)

**Project:** Ward Watch  
**Category:** Disaster Management & Public Safety  
**Project Type:** Advanced Real-World Prototype  
**Version:** 1.0  
**Status:** Proposed – Development Specification  
**Primary Deployment Region:** Kerala, India  
**Platform:** Web Application + IoT Edge Hardware + Wireless Communication

---

# 1. Executive Summary

Ward Watch is a localized, cyber-physical disaster early-warning and community response support system designed for vulnerable wards and micro-catchments in Kerala.

The platform combines geographical risk information, continuous ground-level environmental monitoring, offline edge intelligence, LoRa-based communication and a centralized web dashboard.

The system uses solar-powered Ward Edge Stations installed at selected vulnerable locations. Each station consists of an ESP32-based controller connected to rainfall and soil-moisture sensors. Additional sensors, such as water-level and ground-displacement sensors, may be integrated depending on the deployment location.

A deterministic local safety engine evaluates environmental readings against predefined, site-specific and validated thresholds. When configured warning conditions are met, the station can activate a high-decibel siren, play pre-recorded Malayalam voice announcements and transmit alerts to nearby responder gateways through LoRa.

When Internet connectivity becomes available, the station or gateway synchronizes environmental measurements, station health information and event logs with the central Ward Watch platform.

The central platform provides ward-level monitoring, station management, historical analysis, alert management, geographical visualization and responder coordination.

Ward Watch is designed to complement official disaster-management systems and procedures. It is not intended to replace government-issued warnings, professional geological assessments or authorized evacuation decisions.

## 2. Problem Statement

Kerala is exposed to multiple monsoon-related hazards, including:

- Floods.
- Landslides.
- Debris flows.
- Slope instability.
- Rapid changes in drainage conditions.
- Extreme rainfall events.

Existing monitoring systems provide important regional information through weather observations, satellite imagery, hazard maps and centralized communication networks.

However, there is a gap between regional hazard monitoring and continuous measurements at individual vulnerable slopes, drainage channels and micro-catchments.

The main challenges are:

1. Limited availability of continuous, location-specific environmental measurements.
2. Insufficient monitoring coverage across vulnerable communities.
3. Dependence on mobile networks, Internet connectivity and centralized infrastructure.
4. Difficulty communicating environmental measurements as understandable local warnings.
5. Limited integration between physical sensing stations and community-level responder coordination.

Ward Watch addresses these challenges through localized sensing, offline decision-making, resilient communication and centralized monitoring.

## 3. Product Vision

To create an affordable, modular and resilient community-level early-warning support network that helps vulnerable communities and local responders monitor changing environmental conditions and coordinate timely action.

### 3.1 Product Goals

- Provide continuous environmental monitoring.
- Enable localized, offline warning generation.
- Establish communication between nearby stations and responders.
- Provide a centralized monitoring dashboard.
- Improve the availability of location-specific environmental information.
- Support historical data analysis and site-level risk assessment.
- Provide understandable Malayalam and English warning messages.
- Create a modular architecture that can expand across multiple wards.

### 3.2 Success Definition

A successful prototype must demonstrate:

- At least one functional Ward Edge Station.
- At least one functional LoRa responder gateway.
- Reliable rainfall and soil-moisture data collection.
- Independent local warning evaluation.
- Siren and Malayalam voice activation under controlled test conditions.
- Alert delivery through LoRa without Internet connectivity.
- Data synchronization after connectivity recovery.
- A working web dashboard with historical readings and event records.
- Documented hardware, software and safety validation.

---

# 4. Target Users and Stakeholders

## 4.1 Primary Users

### A. Disaster Management Administrators

Responsibilities:
- Monitor vulnerable wards.
- View environmental conditions.
- Review warning events.
- Monitor station availability.
- Coordinate local preparedness activities.

### B. Ward-Level Responders

Responsibilities:
- Receive local alerts.
- Monitor assigned stations.
- Acknowledge alerts.
- Coordinate with authorized officials.
- Report field conditions.

### C. System Administrators

Responsibilities:
- Manage user access.
- Register monitoring stations.
- Configure ward information.
- Manage system settings.
- Review device health and operational logs.

### D. Technical Operators

Responsibilities:
- Maintain hardware.
- Calibrate sensors.
- Monitor communication.
- Diagnose device failures.
- Update firmware.

## 4.2 Indirect Stakeholders

- Residents of vulnerable areas.
- Elderly people.
- Children.
- Persons with disabilities.
- Schools and healthcare facilities.
- Local businesses.
- Grama Panchayats.
- District Disaster Management Authorities.
- Community volunteer organizations.

---

# 5. Product Scope

## 5.1 In Scope – MVP and Advanced Prototype

1. User authentication and authorization.
2. Ward and location management.
3. Physical station registration.
4. Environmental sensor monitoring.
5. Live dashboard updates.
6. Station health monitoring.
7. Deterministic local warning engine.
8. Configurable site-specific thresholds.
9. Siren and Malayalam voice announcements.
10. LoRa communication.
11. Offline event storage.
12. Automatic synchronization.
13. Alert history and acknowledgement.
14. Geographical visualization.
15. Historical data analysis.
16. Solar-powered station operation.
17. Testing and maintenance documentation.

## 5.2 Future Scope

The following features may be introduced after the advanced prototype has been validated:

- Integration with official weather information services.
- Satellite-based change detection.
- Terrain and watershed analysis.
- Advanced rainfall trend analysis.
- Additional water-level and ground-displacement sensors.
- Multi-ward deployments.
- Advanced predictive analytics.
- Government-approved emergency notification integrations.
- Additional language support.

## 5.3 Out of Scope

The initial prototype will not:

- Replace official government disaster warnings.
- Independently authorize evacuations.
- Guarantee prediction of landslides or floods.
- Claim universal warning thresholds.
- Replace professional geological investigations.
- Guarantee communication under every possible radio or infrastructure failure.
- Automatically issue public emergency instructions without approved operating procedures.

---

# 6. Technology Stack

The project will use the same core web technology stack as the existing Polaris-style project structure.

## 6.1 Web Application

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application |
| TypeScript | Strict type safety |
| React | Component-based interface |
| Tailwind CSS | Styling and responsive design |
| Supabase | Backend platform |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication |
| Supabase Realtime | Live data updates |
| Supabase Storage | Supporting files and media |
| Vercel | Web deployment |

## 6.2 Hardware and Firmware

| Technology | Purpose |
|---|---|
| ESP32 | Edge controller |
| Arduino framework / ESP-IDF | Firmware development |
| C++ | Embedded programming |
| LoRa SX1276/SX1278 | Wireless communication |
| Rain gauge | Rainfall measurement |
| Soil-moisture sensor | Ground moisture monitoring |
| Solar panel | Renewable power |
| Rechargeable battery | Energy storage |
| MicroSD | Local event buffering |
| DFPlayer Mini or equivalent | Malayalam audio playback |

## 6.3 Development and Verification

- Git and GitHub.
- GitHub Actions.
- ESLint.
- Prettier.
- Vitest.
- React Testing Library.
- Playwright.
- TypeScript type checking.
- Gitleaks.
- Supabase migrations.
- Hardware simulation and controlled sensor testing.

## 6.4 Stack Constraints

- Do not introduce a second backend platform.
- Supabase remains the primary application database and authentication platform.
- Vercel remains the primary web application deployment platform.
- ESP32 firmware remains independently executable.
- Physical devices must never require continuous cloud connectivity for local safety operations.
- External services must be introduced only when justified by a documented requirement.

---

# 7. System Architecture

## 7.1 Architecture Overview

The system consists of four primary layers.

### Layer 1: Physical Sensing Layer

Includes:
- Rainfall sensor.
- Soil-moisture sensor.
- Optional water-level sensor.
- Optional tilt/displacement sensor.
- Battery monitoring.
- Solar power system.

### Layer 2: Edge Processing Layer

Includes:
- ESP32 controller.
- Sensor acquisition.
- Data validation.
- Local safety engine.
- Offline event storage.
- Siren control.
- Malayalam voice playback.
- LoRa transmission.

### Layer 3: Communication Layer

Includes:
- LoRa station-to-gateway communication.
- Wi-Fi or Ethernet gateway connectivity.
- Internet synchronization.
- Message acknowledgement.
- Retry handling.
- Duplicate detection.

### Layer 4: Central Platform Layer

Includes:
- Next.js dashboard.
- Supabase database.
- Authentication and authorization.
- Realtime updates.
- Station management.
- Alert management.
- Historical analysis.
- Geographical visualization.

## 7.2 Data Flow

1. Sensors collect environmental measurements.
2. ESP32 reads and validates the measurements.
3. The local safety engine evaluates configured rules.
4. If a warning condition is met, the local station activates the configured warning mechanism.
5. The station stores the measurement and event locally.
6. The station transmits relevant information through LoRa.
7. The responder gateway receives and validates the packet.
8. The gateway forwards information to the backend when connectivity is available.
9. Supabase stores the received data.
10. The dashboard displays the latest available readings and events.
11. Historical data becomes available for analysis.

## 7.3 Offline-First Architecture

The following operations must work without Internet connectivity:

- Sensor collection.
- Sensor validation.
- Local threshold evaluation.
- Local warning activation.
- Local audio playback.
- Local event logging.
- LoRa alert transmission.

Cloud synchronization must resume when connectivity returns.

The system must distinguish:
- Live readings.
- Delayed readings.
- Cached readings.
- Last successfully synchronized readings.

A stale reading must never be presented as a current live measurement.

---

# 8. Functional Requirements

Priority definitions:

- P0: Essential for prototype operation.
- P1: Required for advanced prototype completeness.
- P2: Future enhancement.

## 8.1 Authentication and Access Control

**FR-AUTH-001 – Google Authentication**

The platform must support Google sign-in through Supabase Auth.

Priority: P0.

**FR-AUTH-002 – Sign Out**

Authenticated users must be able to securely sign out.

Priority: P0.

**FR-AUTH-003 – Role-Based Access**

The platform must support the following roles:

- Super Administrator.
- Disaster Management Administrator.
- Ward Operator.
- Responder.
- Technical Operator.
- Read-Only Viewer.

Priority: P0.

**FR-AUTH-004 – Protected Routes**

Protected pages must require valid authentication and appropriate authorization.

Priority: P0.

**FR-AUTH-005 – Account Management**

Authorized administrators must be able to manage user access and role assignments.

Priority: P1.

## 8.2 Ward Management

**FR-WARD-001**

Administrators must be able to create and manage wards.

**FR-WARD-002**

Each ward must support:

- Ward name.
- Ward number.
- District.
- Panchayat or municipality.
- Geographic boundary.
- Description.
- Operational status.

**FR-WARD-003**

Administrators must be able to associate stations with wards.

**FR-WARD-004**

Users must be able to filter dashboard information by ward.

Priority: P0.

## 8.3 Station Management

**FR-STATION-001**

The system must support unique station identification.

**FR-STATION-002**

Each station must contain:

- Station ID.
- Station name.
- Assigned ward.
- Latitude and longitude.
- Installation date.
- Hardware version.
- Firmware version.
- Sensor configuration.
- Operational status.

**FR-STATION-003**

Administrators must be able to register and deactivate stations.

**FR-STATION-004**

The dashboard must display station connectivity status.

**FR-STATION-005**

The system must identify stations that have not synchronized within their configured health-reporting interval.

**FR-STATION-006**

The system must record battery health and sensor faults.

Priority: P0.

## 8.4 Environmental Monitoring

**FR-SENSOR-001**

The station must collect rainfall measurements.

**FR-SENSOR-002**

The station must collect soil-moisture measurements.

**FR-SENSOR-003**

Measurements must include timestamps.

**FR-SENSOR-004**

The system must support configurable sampling intervals.

**FR-SENSOR-005**

The system must validate readings before accepting them.

**FR-SENSOR-006**

The system must identify missing, invalid and out-of-range readings.

**FR-SENSOR-007**

The dashboard must display historical measurements.

**FR-SENSOR-008**

The system must support future sensor expansion.

Priority: P0/P1.

## 8.5 Warning Engine

**FR-WARN-001**

Each station must contain an independently operating local safety engine.

**FR-WARN-002**

The engine must evaluate configurable rules without requiring cloud access.

**FR-WARN-003**

The warning engine must support multiple states:

- Normal.
- Watch.
- High Risk.
- Critical Warning.
- Sensor Fault.

**FR-WARN-004**

Threshold configuration must be associated with the relevant station and location.

**FR-WARN-005**

The system must support rainfall intensity and rolling rainfall calculations.

**FR-WARN-006**

The system must support soil-moisture trend evaluation.

**FR-WARN-007**

The system must support combined rules where validated by site-specific assessment.

**FR-WARN-008**

The system must support persistence, hysteresis and cooldown rules.

**FR-WARN-009**

All warning transitions must be logged locally.

**FR-WARN-010**

A sensor fault must be treated as an unknown or degraded monitoring condition, never as confirmation of safety.

Priority: P0.

## 8.6 Physical Warning System

**FR-ACT-001**

The station must be capable of activating an external siren.

**FR-ACT-002**

The station must support pre-recorded Malayalam voice announcements.

**FR-ACT-003**

The station must support configurable audio messages.

**FR-ACT-004**

The station must log each activation.

**FR-ACT-005**

Authorized operators must be able to acknowledge events.

**FR-ACT-006**

Remote commands must be authenticated, authorized and logged.

Priority: P0/P1.

## 8.7 LoRa Communication

**FR-LORA-001**

The station must transmit structured sensor and warning messages.

**FR-LORA-002**

Every station must have a unique identifier.

**FR-LORA-003**

Messages must include sequence numbers.

**FR-LORA-004**

Messages must support integrity validation.

**FR-LORA-005**

Important warning messages must support acknowledgements and retries.

**FR-LORA-006**

The gateway must detect duplicate messages.

**FR-LORA-007**

The communication system must operate independently of cellular and Internet connectivity.

**FR-LORA-008**

The system must record communication failures and signal quality when available.

Priority: P0.

## 8.8 Backend Synchronization

**FR-SYNC-001**

The gateway must synchronize stored data with Supabase when Internet connectivity is available.

**FR-SYNC-002**

Synchronization must support interrupted transfers.

**FR-SYNC-003**

Duplicate sensor records and events must be prevented through idempotent ingestion.

**FR-SYNC-004**

Original device timestamps must be preserved.

**FR-SYNC-005**

Server-received timestamps must be recorded separately.

**FR-SYNC-006**

The dashboard must indicate delayed synchronization.

Priority: P0.

## 8.9 Alert Management

**FR-ALERT-001**

The dashboard must display warning events.

**FR-ALERT-002**

Users must be able to filter alerts by ward, station, type and status.

**FR-ALERT-003**

The platform must record alert acknowledgement.

**FR-ALERT-004**

The platform must maintain a complete event history.

**FR-ALERT-005**

The system must distinguish device-generated warnings from human-authorized decisions.

**FR-ALERT-006**

The system must not allow ordinary users to erase historical warning records.

Priority: P0.

## 8.10 Geographical Monitoring

**FR-MAP-001**

The dashboard must display registered monitoring stations on a map.

**FR-MAP-002**

Stations must be filterable by ward.

**FR-MAP-003**

Selecting a station must show its latest valid readings.

**FR-MAP-004**

The map must distinguish active, offline and fault states.

**FR-MAP-005**

The system must support importing authorized geographical information.

Priority: P1.

---

# 9. Dashboard and UI/UX Requirements

## 9.1 Design Direction

The Ward Watch interface should communicate reliability, clarity and urgency.

The design must look like a professional disaster monitoring and operational coordination platform rather than a generic administration dashboard.

### Design Principles

1. Clear information hierarchy.
2. Fast access to emergency information.
3. High readability.
4. Responsive design.
5. Accessible color contrast.
6. Minimal unnecessary animations.
7. Consistent component design.
8. Clear distinction between live and stale information.
9. Simple navigation for non-technical operators.

## 9.2 Design System

### Color Palette

| Token | Color | Usage |
|---|---|---|
| Primary | `#123B5D` | Primary brand |
| Primary Dark | `#0B253C` | Sidebar and navigation |
| Secondary | `#0F766E` | Secondary actions |
| Background | `#F4F7FA` | Application background |
| Surface | `#FFFFFF` | Cards and panels |
| Normal | `#16A34A` | Normal state |
| Watch | `#EAB308` | Watch state |
| High Risk | `#F97316` | High-risk state |
| Critical | `#DC2626` | Critical warning |
| Text | `#172B3A` | Primary text |
| Muted | `#64748B` | Secondary text |
| Border | `#DCE4EC` | Dividers and borders |

Colors must always be accompanied by readable text labels and appropriate icons. Status must never be communicated by color alone.

### Typography

- Primary font: Inter.
- Secondary font: system sans-serif.
- Dashboard headings: semibold.
- Body text: regular.
- Numeric measurements: tabular numerals.

### Spacing

Use a consistent spacing scale based on 4px units.

- Compact: 4px.
- Small: 8px.
- Medium: 16px.
- Large: 24px.
- Extra Large: 32px.
- Section spacing: 40px or greater when appropriate.

## 9.3 Main Application Layout

The dashboard should contain:

**Sidebar**
- Overview.
- Live Monitoring.
- Map View.
- Wards.
- Stations.
- Alerts.
- Responders.
- Analytics.
- Settings.

**Top Navigation**
- Page title.
- Current ward selector.
- Search.
- Notification indicator.
- User profile.
- Sign out.

**Main Content**
- Relevant page-specific content.
- Responsive cards and tables.
- Charts and maps.
- Filters and actions.

## 9.4 Dashboard Pages

### Page 1 – Overview Dashboard

Display:

- Total registered stations.
- Online stations.
- Offline stations.
- Stations reporting faults.
- Active warning events.
- Ward monitoring summary.
- Latest sensor updates.
- Recent alert activity.

### Page 2 – Live Monitoring

Display:

- Rainfall readings.
- Rolling rainfall totals.
- Soil-moisture readings.
- Sensor timestamps.
- Station health.
- Historical charts.
- Connectivity state.

### Page 3 – Map View

Display:

- Monitoring station locations.
- Ward boundaries.
- Station status.
- Selected station information.
- Relevant geographical risk layers when available.

### Page 4 – Station Details

Display:

- Station identity.
- Location.
- Sensor information.
- Latest readings.
- Battery health.
- Firmware version.
- Communication health.
- Historical data.
- Warning events.
- Maintenance history.

### Page 5 – Alert Management

Display:

- Alert ID.
- Ward.
- Station.
- Warning category.
- Creation time.
- Event status.
- Acknowledgement.
- Assigned responder.

### Page 6 – Ward Management

Display:

- Ward information.
- Associated stations.
- Ward-level monitoring status.
- Responders.
- Historical events.

### Page 7 – Responder Management

Display:

- Responder identity.
- Assigned ward.
- Role.
- Availability.
- Contact information.
- Assigned events.

Access to personal contact information must be restricted to authorized users.

### Page 8 – Analytics

Display:

- Rainfall history.
- Soil-moisture trends.
- Station availability.
- Alert frequency.
- Communication reliability.
- Sensor health trends.
- Exportable reports.

### Page 9 – Settings

Display:

- User management.
- Role management.
- Station configuration.
- Threshold configuration.
- Alert preferences.
- Audit history.

## 9.5 UI States

Every dashboard page must support:

- Loading state.
- Empty state.
- Error state.
- Success state.
- Offline state.
- Stale data state.
- Permission-denied state.

---

# 10. Database Architecture

The database must use PostgreSQL through Supabase.

## 10.1 Core Tables

### profiles

| Column | Type |
|---|---|
| id | UUID |
| full_name | TEXT |
| email | TEXT |
| role | TEXT |
| created_at | TIMESTAMPTZ |

### wards

| Column | Type |
|---|---|
| id | UUID |
| ward_number | TEXT |
| name | TEXT |
| district | TEXT |
| local_body | TEXT |
| boundary | GEOMETRY / supported spatial representation |
| created_at | TIMESTAMPTZ |

### stations

| Column | Type |
|---|---|
| id | UUID |
| station_code | TEXT |
| name | TEXT |
| ward_id | UUID |
| latitude | DOUBLE PRECISION |
| longitude | DOUBLE PRECISION |
| status | TEXT |
| firmware_version | TEXT |
| installed_at | TIMESTAMPTZ |

### sensor_readings

| Column | Type |
|---|---|
| id | UUID |
| station_id | UUID |
| rainfall_mm | NUMERIC |
| rainfall_intensity | NUMERIC |
| soil_moisture | NUMERIC |
| device_timestamp | TIMESTAMPTZ |
| received_at | TIMESTAMPTZ |
| sequence_number | BIGINT |
| data_quality | TEXT |

### alerts

| Column | Type |
|---|---|
| id | UUID |
| station_id | UUID |
| ward_id | UUID |
| alert_type | TEXT |
| severity | TEXT |
| message | TEXT |
| event_timestamp | TIMESTAMPTZ |
| received_at | TIMESTAMPTZ |
| status | TEXT |

### alert_acknowledgements

| Column | Type |
|---|---|
| id | UUID |
| alert_id | UUID |
| user_id | UUID |
| acknowledgement | TEXT |
| acknowledged_at | TIMESTAMPTZ |

### responders

| Column | Type |
|---|---|
| id | UUID |
| profile_id | UUID |
| ward_id | UUID |
| availability | TEXT |
| created_at | TIMESTAMPTZ |

### station_health

| Column | Type |
|---|---|
| id | UUID |
| station_id | UUID |
| battery_voltage | NUMERIC |
| signal_strength | NUMERIC |
| last_seen | TIMESTAMPTZ |
| sensor_health | JSONB |
| reported_at | TIMESTAMPTZ |

### threshold_configs

| Column | Type |
|---|---|
| id | UUID |
| station_id | UUID |
| configuration_version | INTEGER |
| configuration | JSONB |
| approved_by | UUID |
| created_at | TIMESTAMPTZ |

### audit_logs

| Column | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| action | TEXT |
| resource_type | TEXT |
| resource_id | UUID |
| metadata | JSONB |
| created_at | TIMESTAMPTZ |

### device_commands

| Column | Type |
|---|---|
| id | UUID |
| station_id | UUID |
| command_type | TEXT |
| payload | JSONB |
| requested_by | UUID |
| status | TEXT |
| created_at | TIMESTAMPTZ |

## 10.2 Database Rules

- Use UUID primary keys.
- Use foreign-key constraints.
- Use appropriate indexes.
- Use UTC timestamps.
- Use database migrations for schema changes.
- Enforce Row Level Security.
- Restrict sensitive operations to authorized roles.
- Preserve historical sensor and alert records.
- Use unique constraints for station codes and device event identifiers.
- Partition large sensor-reading tables when necessary.

Device-generated data must be accepted only through authenticated ingestion mechanisms. Do not give physical devices a Supabase service-role key.

---

# 11. API Requirements

All application APIs must use validated request and response schemas.

Proposed endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/wards` | List wards |
| POST | `/api/wards` | Create ward |
| GET | `/api/stations` | List stations |
| POST | `/api/stations` | Register station |
| GET | `/api/stations/[id]` | Station details |
| GET | `/api/stations/[id]/readings` | Sensor history |
| GET | `/api/alerts` | Retrieve alerts |
| POST | `/api/alerts/[id]/acknowledge` | Acknowledge alert |
| GET | `/api/analytics` | Retrieve analytics |
| POST | `/api/ingest/readings` | Ingest gateway data |
| POST | `/api/ingest/events` | Ingest device events |
| GET | `/api/health` | Application health |

### API Requirements

- Authenticate users.
- Authorize operations.
- Validate inputs.
- Apply rate limits.
- Log relevant actions.
- Handle database errors safely.
- Avoid exposing internal secrets.
- Support idempotent device ingestion.
- Reject replayed or invalid device messages.

The device-ingestion endpoints must use device-specific authentication and must not depend on browser user sessions.

---

# 12. Firmware Requirements

## 12.1 Firmware Architecture

Firmware must be modular.

Recommended structure:

```text
firmware/
│
├── ward-edge-station/
│   ├── src/
│   │   ├── main.cpp
│   │   ├── sensors/
│   │   ├── safety-engine/
│   │   ├── communication/
│   │   ├── alerts/
│   │   ├── storage/
│   │   └── power/
│   │
│   ├── include/
│   └── platformio.ini
│
├── responder-gateway/
│   ├── src/
│   │   ├── main.cpp
│   │   ├── lora/
│   │   ├── synchronization/
│   │   └── storage/
│   │
│   └── platformio.ini
│
└── shared/
    ├── protocol/
    ├── types/
    └── validation/
```

## 12.2 Edge Station Requirements

- Initialize hardware safely.
- Read sensor measurements.
- Validate sensor readings.
- Calculate rainfall metrics.
- Evaluate local safety rules.
- Maintain warning state.
- Control siren output.
- Play voice announcements.
- Store local events.
- Transmit LoRa messages.
- Monitor battery voltage.
- Detect sensor disconnection.
- Recover from recoverable failures.

## 12.3 Responder Gateway Requirements

- Receive LoRa messages.
- Validate message integrity.
- Identify transmitting stations.
- Detect duplicate messages.
- Store messages locally when offline.
- Forward data to Supabase.
- Retry failed synchronization.
- Track gateway health.
- Record communication errors.

## 12.4 Firmware Security

- Use unique device credentials.
- Never embed public dashboard credentials as device secrets.
- Use signed firmware updates where supported.
- Restrict configuration changes.
- Protect remote commands.
- Maintain firmware version history.
- Provide safe recovery procedures.

## 12.5 Communication Technology Alternatives

Ward Watch must support modular communication technologies rather than depending exclusively on LoRa.

The communication architecture must allow different wireless and wired technologies to be evaluated and selected according to geographical conditions, power availability, deployment cost and communication reliability.

### Supported Communication Options

**A. LoRa**

- Long-range, low-data-rate communication.
- Suitable for sensor telemetry and warning messages.
- Supports station-to-gateway communication.
- Must support message validation, acknowledgements and retry mechanisms.

**B. ESP-NOW**

- Direct ESP32-to-ESP32 communication.
- Does not require a Wi-Fi router.
- Suitable for nearby monitoring stations.
- Must support peer management and message validation.

**C. Zigbee / XBee**

- Supports mesh networking.
- Suitable for multi-node monitoring networks.
- Intermediate powered nodes may extend communication coverage.

**D. 4G LTE / GSM**

- Supports direct communication with cloud services.
- Suitable for stations with cellular coverage.
- Example modules: SIM7600 and A7670.
- Must support offline buffering when cellular connectivity is unavailable.

**E. NB-IoT / LTE-M**

- Designed for low-data-rate IoT communication.
- Suitable for remote sensor deployments where supported by local operators.
- Operator coverage and module compatibility must be verified before deployment.

**F. Wi-Fi Bridge / Wi-Fi Mesh**

- Suitable for fixed installations with reliable power.
- Supports higher data rates.
- Requires appropriate network planning and antenna positioning.

**G. RS485 / Wired Communication**

- Suitable for fixed sensor and gateway installations.
- Provides an alternative where wireless communication is unreliable.
- Requires protected physical cabling.

**H. Satellite Communication**

- Reserved for advanced remote deployments.
- May provide backup communication where terrestrial infrastructure is unavailable.
- Requires separate hardware and service integration.

### Communication Selection Requirements

The system must evaluate:

1. Communication distance.
2. Terrain and line-of-sight conditions.
3. Power consumption.
4. Hardware and deployment costs.
5. Data transmission requirements.
6. Network availability.
7. Offline operation.
8. Security and authentication.
9. Maintenance complexity.
10. Regulatory compliance.

### Communication Abstraction

Firmware must implement a modular communication interface so that different communication technologies can be integrated without rewriting the local safety engine.

Proposed architecture:

```text
Communication Interface
        |
        |-- LoRa Driver
        |
        |-- ESP-NOW Driver
        |
        |-- Zigbee Driver
        |
        |-- Cellular Driver
        |
        |-- Wi-Fi Driver
        |
        |-- Wired RS485 Driver
```

All communication drivers must use a common message structure and validation mechanism.

### Recommended Initial Prototype Configuration

- ESP32 for local processing.
- LoRa as one candidate for long-range station communication.
- ESP-NOW as an alternative for nearby stations.
- 4G LTE gateway for Internet synchronization.
- RS485 for suitable wired installations.

The final communication technology must be selected after comparative field testing.

### Acceptance Criteria

- Communication drivers are modular.
- Local warning generation works without Internet.
- Important messages support integrity verification.
- Communication failures are logged.
- Duplicate messages are detected.
- Offline messages are stored.
- Data synchronizes after connectivity recovery.
- Hardware can be tested with alternative communication modules.
- Radio equipment complies with applicable Indian regulations.

---

# 13. Hardware Requirements

## 13.1 Initial Prototype Bill of Materials

| Item | Quantity | Purpose |
|---|---:|---|
| ESP32 development board | 2 | Edge station and gateway |
| Tipping-bucket rain gauge | 1 | Rainfall |
| Industrial soil-moisture probe | 1 | Soil monitoring |
| LoRa module | 2 | Wireless link |
| Solar panel | 1 | Power |
| Rechargeable battery | 1 | Backup power |
| Solar charge controller | 1 | Battery charging |
| Siren | 1 | Warning |
| Audio module | 1 | Voice playback |
| Speaker | 1 | Audio output |
| MicroSD module | 1 | Event storage |
| Enclosure | 2 | Environmental protection |
| Power regulation modules | As required | Stable supply |

Final quantities and component variants must be confirmed after electrical design.

## 13.2 Optional Sensors

- Water-level sensor.
- Ground tilt sensor.
- Ground displacement sensor.
- Additional rainfall station.
- Temperature and humidity sensor.
- Additional soil-moisture probes at different depths.

## 13.3 Hardware Design Requirements

- Weather-resistant installation.
- Surge and transient protection.
- Protected battery connections.
- Stable voltage regulation.
- Proper grounding.
- Protected outdoor cabling.
- Secure mounting.
- Accessible maintenance points.
- Safe siren and speaker wiring.

---

# 14. Security Requirements

Security must be considered throughout development.

## 14.1 Authentication

- Google OAuth through Supabase Auth.
- Secure session handling.
- Protected routes.
- Server-side authorization.
- Role-based permissions.

## 14.2 Authorization

- Administrators manage system configuration.
- Ward operators access authorized wards.
- Responders access assigned information.
- Read-only users cannot modify data.
- Technical operators access relevant device diagnostics.

## 14.3 Data Security

- Row Level Security on protected tables.
- Secrets stored in environment variables.
- No service-role keys in client code.
- Validated device ingestion.
- Secure communication wherever supported.
- Restricted access to personal contact information.

## 14.4 Audit and Monitoring

Record:

- Login-related security events where available.
- Role changes.
- Station registration.
- Threshold configuration changes.
- Alert acknowledgement.
- Device command requests.
- Administrative changes.

## 14.5 Threat Considerations

The project must consider:

- Unauthorized device registration.
- Spoofed sensor messages.
- Replayed LoRa packets.
- Unauthorized siren commands.
- Credential exposure.
- Malicious firmware.
- Database access violations.
- Network interruption.

LoRa packets must use appropriate message authentication and replay protection; a CRC alone is not a security mechanism.

---

# 15. Non-Functional Requirements

## 15.1 Reliability

- Local monitoring must continue during cloud outages.
- Local warning logic must be independent of the dashboard.
- Offline data must be retained until successful synchronization.
- Recoverable errors must not permanently stop sensor acquisition.

## 15.2 Performance

- Dashboard pages should load efficiently.
- Historical charts should use paginated or aggregated data.
- Realtime updates should avoid unnecessary database requests.
- Device ingestion should support controlled bursts of delayed records.

## 15.3 Scalability

The system must support future expansion from one station to multiple stations across several wards.

The architecture should avoid assumptions that only one ward or one station exists.

## 15.4 Accessibility

- Responsive desktop and mobile layouts.
- Keyboard navigation.
- Accessible contrast.
- Clear labels.
- Screen-reader-friendly controls.
- Text labels accompanying status colors.

## 15.5 Maintainability

- Modular source code.
- Consistent coding conventions.
- Documented APIs.
- Versioned firmware.
- Database migrations.
- Automated testing.
- Reproducible development setup.

## 15.6 Availability

The cloud application may become unavailable without stopping local station operations. Availability targets for the cloud service and field hardware must be measured separately.

---

# 16. Testing and Verification Strategy

## 16.1 Unit Testing

Test:

- Sensor conversion functions.
- Rainfall calculations.
- Threshold evaluation.
- State transitions.
- Packet encoding and decoding.
- Input validation.
- Authorization rules.

## 16.2 Integration Testing

Test:

- ESP32 to sensor connections.
- ESP32 to LoRa gateway.
- Gateway to Supabase.
- Supabase to dashboard.
- Authentication and role authorization.
- Offline event recovery.

## 16.3 End-to-End Testing

Test:

1. User signs in.
2. User opens dashboard.
3. Station sends sensor data.
4. Backend receives the data.
5. Dashboard displays the readings.
6. Controlled threshold condition is simulated.
7. Local warning mechanism activates.
8. LoRa gateway receives the event.
9. Event appears in the dashboard after synchronization.
10. Responder acknowledges the event.

## 16.4 Failure Testing

- Internet disconnected.
- Gateway power disconnected.
- Sensor disconnected.
- Low battery.
- Invalid readings.
- LoRa message loss.
- Duplicate messages.
- Device restart.
- Delayed synchronization.
- Incorrect device credentials.

## 16.5 Field Validation

Field trials must begin in a controlled, non-emergency test environment.

Before operational deployment:

- Obtain location permissions.
- Validate sensor installation.
- Obtain technical review of thresholds.
- Coordinate siren testing with the local community.
- Coordinate with relevant authorities.
- Document test results and limitations.

---

# 17. Acceptance Criteria

The advanced prototype is accepted when all P0 requirements and applicable P1 integration requirements have passed their documented tests.

| ID | Acceptance requirement |
|---|---|
| AC-01 | Google authentication works |
| AC-02 | Protected dashboard works |
| AC-03 | Ward and station management works |
| AC-04 | Sensor readings are recorded |
| AC-05 | Historical readings are accessible |
| AC-06 | Station health is displayed |
| AC-07 | Local safety engine operates offline |
| AC-08 | Siren activates during a controlled validated trigger |
| AC-09 | Malayalam audio plays correctly |
| AC-10 | LoRa warning reaches the gateway |
| AC-11 | Gateway stores messages during outages |
| AC-12 | Data synchronizes after reconnection |
| AC-13 | Duplicate ingestion is handled |
| AC-14 | Alert acknowledgement is recorded |
| AC-15 | Security and authorization tests pass |
| AC-16 | Hardware and software documentation is complete |

No claim of real-world disaster prediction accuracy may be made solely on the basis of passing these prototype acceptance tests.

---

# 18. Development Roadmap

## Phase 1 – Foundation

Deliverables:
- Next.js application.
- TypeScript configuration.
- Tailwind configuration.
- Supabase clients.
- Google authentication.
- Base components.
- Deployment.
- Testing setup.

## Phase 2 – Dashboard

Deliverables:
- Overview.
- Live monitoring.
- Station list.
- Ward management.
- Alert history.
- Map interface.
- Responsive design.

## Phase 3 – Backend

Deliverables:
- Database migrations.
- RLS policies.
- API endpoints.
- Device ingestion.
- Realtime updates.
- Audit logging.

## Phase 4 – Hardware

Deliverables:
- ESP32 firmware.
- Sensor integration.
- Data validation.
- Power monitoring.
- Local storage.

## Phase 5 – Edge Safety

Deliverables:
- Deterministic warning engine.
- Warning states.
- Siren control.
- Malayalam audio.
- Offline event logging.

## Phase 6 – Communication

Deliverables:
- LoRa protocol.
- Responder gateway.
- Message validation.
- Retry mechanism.
- Synchronization.

## Phase 7 – Integration

Deliverables:
- Complete sensor-to-dashboard workflow.
- Offline-to-online recovery.
- Event synchronization.
- Device health monitoring.

## Phase 8 – Testing

Deliverables:
- Unit tests.
- Integration tests.
- E2E tests.
- Hardware validation.
- Controlled field trials.

## Phase 9 – Deployment

Deliverables:
- Deployed dashboard.
- Configured station.
- Operational gateway.
- Technical documentation.
- Demonstration-ready prototype.

---

# 19. GitHub Repository Structure

The repository must be organized around documentation, skills, tasks, implementation and verification.

```text
ward-watch/
│
├── .agents/
│   └── skills/
│       ├── ui-ux-pro-max/
│       ├── supabase/
│       ├── vercel-react-best-practices/
│       ├── security-review/
│       ├── testing/
│       ├── embedded-systems/
│       ├── esp32-firmware/
│       ├── lora-communication/
│       └── hardware-validation/
│
├── .github/
│   ├── workflows/
│   ├── ISSUE_TEMPLATE/
│   ├── pull_request_template.md
│   └── CONTRIBUTING.md
│
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── HARDWARE.md
│   ├── FIRMWARE.md
│   ├── SECURITY.md
│   ├── TESTING.md
│   ├── DEPLOYMENT.md
│   └── SETUP.md
│
├── e2e/
│
├── firmware/
│   ├── ward-edge-station/
│   ├── responder-gateway/
│   └── shared/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── types/
│
├── supabase/
│   ├── migrations/
│   └── seed.sql
│
├── tasks/
│   ├── TASK-01-foundation.md
│   ├── TASK-02-dashboard.md
│   ├── TASK-03-database.md
│   ├── TASK-04-station-management.md
│   ├── TASK-05-sensor-integration.md
│   ├── TASK-06-safety-engine.md
│   ├── TASK-07-lora.md
│   ├── TASK-08-synchronization.md
│   ├── TASK-09-testing.md
│   └── TASK-10-deployment.md
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── hardware/
│
├── .env.example
├── .gitleaks.toml
├── .nvmrc
├── .prettierrc
├── eslint.config.mjs
├── package.json
├── README.md
└── tsconfig.json
```

## 19.1 Repository Rules

- Do not commit secrets.
- Do not commit production credentials.
- Use feature branches.
- Every task must have acceptance criteria.
- Every implementation must have relevant tests.
- Pull requests must include testing evidence.
- Database changes must use migrations.
- Firmware changes must include hardware or simulation verification.
- Security-sensitive changes require security review.

---

# 20. Contributor Workflow

The repository must support development through independent tasks.

### Workflow

1. Contributor reads the PRD.
2. Contributor reads the relevant skill files.
3. Contributor selects an approved task.
4. Contributor creates a feature branch.
5. Contributor implements the assigned requirements.
6. Contributor runs tests and verification.
7. Contributor opens a pull request.
8. Maintainer reviews implementation and security.
9. Approved changes are merged.

### Branch Naming

Examples:

```text
task/01-foundation-and-google-signin
task/02-dashboard-ui
task/03-supabase-database
task/04-station-management
task/05-esp32-sensor-integration
task/06-local-safety-engine
task/07-lora-communication
task/08-offline-synchronization
task/09-testing
task/10-deployment
```

### Pull Request Requirements

Each PR must contain:

- Task reference.
- Implementation summary.
- Files changed.
- Tests performed.
- Screenshots for UI changes.
- Hardware test evidence where applicable.
- Security considerations.
- Known limitations.

---

# 21. Documentation Requirements

The following documents are mandatory:

| Document | Purpose |
|---|---|
| README.md | Project introduction and setup |
| PRD.md | Product requirements |
| ARCHITECTURE.md | System architecture |
| DATABASE.md | Database design |
| API.md | API documentation |
| HARDWARE.md | Hardware assembly |
| FIRMWARE.md | Embedded development |
| SECURITY.md | Security requirements |
| TESTING.md | Verification procedures |
| DEPLOYMENT.md | Production deployment |
| SETUP.md | Developer setup |

All documentation must remain synchronized with the actual implementation.

---

# 22. Future Enhancements

After successful validation, possible extensions include:

1. Satellite imagery integration.
2. DEM-based terrain analysis.
3. Watershed and drainage analysis.
4. Additional monitoring stations.
5. More advanced sensor fusion.
6. Historical rainfall comparison.
7. Improved offline responder communication.
8. Government-approved notification integration.
9. Mobile-friendly responder interface.
10. Advanced analytical models.

Any predictive model must undergo independent validation before its outputs are used in operational warning decisions.

---

# 23. Final Project Definition

Ward Watch is an integrated disaster monitoring and early-warning support platform combining physical sensing infrastructure, local edge processing, wireless communication and a centralized web application.

The system addresses the gap between regional disaster information and localized environmental monitoring.

Its most important technical characteristic is the ability to continue monitoring and generating configured local warnings even when Internet connectivity is unavailable.

The project will be developed as a modular, secure, maintainable and extensible prototype, with separate but integrated software and hardware components.

**Final objective:**

Build and validate a functioning Ward Watch prototype consisting of a solar-powered environmental monitoring station, an offline warning engine, a LoRa responder gateway and a centralized web dashboard capable of monitoring and coordinating localized disaster-warning events.

---

**Document End**

**Ward Watch – Monitoring Locally. Warning Reliably. Protecting Communities.**
