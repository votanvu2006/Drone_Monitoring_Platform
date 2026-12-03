# Drone Monitoring Platform — Project Plan

## 1. Project Objective

Drone Monitoring Platform is a web application for monitoring five
simulated drones, their missions, flight records, components and alerts.

The project establishes a foundation for storing drone information in
MySQL, providing REST APIs and presenting consistent operational states
through a web interface.

The platform uses predefined demonstration scenarios. Physical drone
connectivity is a later development stage.

## 2. Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Node.js 24, Express, TypeScript |
| Database | MySQL 8.4 |
| API documentation | OpenAPI, Swagger UI |
| Application packaging | Docker |
| Local database | Docker Compose |
| Source control | GitHub |
| Deployment | Railway, GitHub Actions |

The frontend communicates with the backend through REST APIs.
The backend reads and updates MySQL.

In production, Express serves the compiled frontend and API
from the same application service.

## 3. Data Pack

| Property | Value |
| --- | --- |
| Version | 2.1.0 |
| Revision | R6 |
| Build ID | DRONE-DATA-2.1.0-R6-20261109 |
| Git tag | data-v2.1.0 |
| Database | drone_monitoring_frontend |

### Dataset Contents

| Entity | Count |
| --- | ---: |
| Tables | 17 |
| Drone models | 1 |
| Drones | 5 |
| Component definitions | 14 |
| Installed components | 70 |
| Missions | 5 |
| Waypoints | 13 |
| Flight records | 2 |
| Completed flight history records | 1 |
| Telemetry observations | 5 |
| Alerts | 3 |
| Component findings | 1 |

The drone model and operational records are simulated.

## 4. Application Scope

The application contains a demo login screen and five main pages:

1. Drones
2. Missions
3. Live Flight
4. Flight History
5. Alerts

### 4.1 Demo Login

The login screen accepts any nonempty username and password.

Before opening the Drones page, the frontend requests a reset of the
shared demo dataset. Login proceeds only when the reset succeeds.

The browser stores a session flag in sessionStorage.
Credentials are not persisted.

This login flow does not provide account authentication,
user permissions or separate data ownership.

### 4.2 Drones

The Drones page displays five drone cards and provides access to:

- Drone identity and model
- Power state
- Battery percentage
- Installed components
- Component health
- Component findings

Power changes are persisted in MySQL.

### 4.3 Missions

The Missions page displays the current missions associated with
powered-on drones.

Mission information includes:

- Mission code and name
- Assigned drone
- Mission status
- Waypoint count
- Flight code when a flight has started or completed
- Related alert navigation

Mission records are supplied by the dataset.
Mission creation and waypoint editing are outside this demo's scope.

### 4.4 Live Flight

Live Flight displays an active flight with:

- Flight code
- Assigned drone
- Mission reference
- Flight status
- Planned route
- Stored route progress

DRONE-003 provides the active-flight scenario.

The page reads stored flight information.
The demo does not provide continuous telemetry playback.

### 4.5 Flight History

Flight History displays flights that have ended.

Flight details include:

- Flight, drone and mission references
- Start time and duration
- Route
- Telemetry summary
- Recorded events

FLIGHT-004 provides the completed-flight scenario.

A mission blocked before takeoff does not appear in Flight History
without a flight record.

### 4.6 Alerts

The Alerts page displays incidents associated with drones,
missions, flights and components.

Alert information includes:

- Alert code and title
- Drone and mission references
- Problem description
- Severity
- Source
- Detection time
- Resolution status and note

Alerts support WARNING and CRITICAL severity,
with ACTIVE and RESOLVED lifecycle states.

The resolve API records the resolution note and component inspection
result when required. Resolving an alert does not automatically
start a flight or complete a maintenance workflow.

## 5. Domain Model

### 5.1 Drone

A drone represents an aircraft registered in the platform.

| Status | Meaning |
| --- | --- |
| OFFLINE | Drone is off |
| AVAILABLE | Drone is on and available |
| IN_FLIGHT | Drone has an active flight |
| MAINTENANCE | Drone is held for inspection |

AVAILABLE describes drone availability.
READY describes mission readiness.

### 5.2 Mission

A mission represents a task assigned to a drone.

The demonstration uses:

| Status | Meaning |
| --- | --- |
| READY | Mission is waiting for execution |
| WARNING | Mission has a preflight warning |
| IN_PROGRESS | Mission is being executed |
| COMPLETED | Mission execution finished successfully |
| FAILED | Mission attempt failed |

The current dataset uses FAILED for mission-005,
which was blocked by unsafe weather before takeoff.

### 5.3 Waypoint

A waypoint represents an ordered point in a mission's planned route.

Waypoint fields include:

- Mission reference
- Sequence number
- Point type
- Latitude and longitude
- Altitude
- Hold time
- Diagram coordinates

Point types are START, INTERMEDIATE and DESTINATION.

A planned waypoint does not establish that the drone visited that point.
Actual observations belong to flight telemetry.

### 5.4 Flight

A flight record represents an execution record associated with
a drone and mission.

FLIGHT-003 is stored as READY before its demo scenario starts.
It becomes FLYING when DRONE-003 is powered on.

FLIGHT-004 is stored as LANDED with a SUCCESS result.

The Missions page displays a flight code only for a flight that
has started or completed.

### 5.5 Alert

An alert records an incident requiring attention.

An alert may belong to a mission without a flight, allowing the platform
to represent problems detected before takeoff.

### 5.6 Component Finding

A component finding identifies the affected component and connects
the incident to its drone, mission, alert and demo run.

## 6. Demonstration Scenarios

All five drones start OFFLINE with 100% battery.

| Drone | Status after Power ON | Mission status | Waypoints | Flight |
| --- | --- | --- | ---: | --- |
| DRONE-001 | AVAILABLE | READY | 0 | No started flight |
| DRONE-002 | MAINTENANCE | WARNING | 0 | No flight |
| DRONE-003 | IN_FLIGHT | IN_PROGRESS | 8 | FLIGHT-003 |
| DRONE-004 | AVAILABLE | COMPLETED | 5 | FLIGHT-004 |
| DRONE-005 | AVAILABLE | FAILED | 0 | No flight |

### DRONE-001: Available Drone

DRONE-001 represents the available-drone scenario.

Its seeded mission-001 remains READY with no assigned waypoints
and no flight record.

### DRONE-002: Preflight Component Warning

DRONE-002 represents a component warning detected before takeoff.

Its mission remains WARNING, and the drone enters MAINTENANCE.

The mission has no assigned waypoints or flight record.
The component finding and alert provide the incident details.

### DRONE-003: Active Flight

DRONE-003 represents a mission being executed.

Power ON changes:

- Drone: OFFLINE → IN_FLIGHT
- Mission: READY → IN_PROGRESS
- Flight: READY → FLYING

FLIGHT-003 appears in Live Flight and follows the mission's
eight-point planned route.

The stored progress demonstrates an active state;
it does not advance through a continuous simulation loop.

### DRONE-004: Completed Flight

DRONE-004 represents a completed mission.

Mission-004 has five planned waypoints and links to FLIGHT-004.

The ended flight appears in Flight History with its recorded
summary and events.

### DRONE-005: Failed Preflight Attempt

DRONE-005 represents a mission blocked by unsafe weather before takeoff.

Mission-005 has no assigned waypoints or flight record.
Its weather alert belongs directly to the mission.

## 7. Power and Visibility Rules

Power ON exposes each drone's demonstration scenario.

Power OFF is blocked when:

- The drone is IN_FLIGHT.
- The drone is MAINTENANCE.
- The drone has an active flight.

Fleet cards remain visible while drones are OFFLINE.

Mission lists, flight lists, Live Flight, Flight History and Alerts
show records associated with powered-on drones.

Mission detail lookup by ID is independent of the mission-list
power visibility filter.

Power controls update demo database records.
They do not send commands to a physical drone.

## 8. Demo Reset

Reset restores the shared database from the seed.

Reset occurs:

- Before successful demo login
- When starting the backend through the demo startup script

After reset:

- All five drones are OFFLINE.
- Batteries return to 100%.
- Mission, flight, alert and finding records return to their seed values.
- Mission waypoint counts are 0, 0, 8, 5 and 0.

Refreshing the current tab retains the active session and database state.

Logout clears the session flag. Logging in again resets the dataset.

The database is shared across demo sessions.
A reset affects everyone using that database.

## 9. Database Structure

The data pack contains:

- data_pack_metadata
- drone_models
- drones
- component_catalog
- drone_components
- simulation_scenarios
- missions
- waypoints
- weather_demo_profiles
- weather_checks
- flights
- telemetry
- alert_rule_catalog
- alerts
- demo_runs
- flight_events
- component_findings

### Relationships

- A drone references a drone model.
- Installed components connect drones to component definitions.
- Missions reference their assigned drone.
- Waypoints reference their mission.
- Flights reference a drone, mission and scenario.
- Telemetry and flight events reference a flight.
- Alerts reference the relevant mission, flight or component.
- Component findings connect component incidents to alerts and demo runs.

Weather and scenario records support the seeded demonstration.
Their presence does not provide weather evaluation or simulation APIs.

## 10. REST API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | Check API availability |
| GET | /api/docs | Open Swagger UI |
| GET | /api/openapi.json | Read the OpenAPI document |
| GET | /api/demo-run | Read the backend demo run identifier |
| POST | /api/demo/reset | Restore the shared demo dataset |
| GET | /api/drones | List drones |
| GET | /api/drones/{droneCode} | Read drone details and components |
| PATCH | /api/drones/{droneCode}/power | Change demo power state |
| GET | /api/missions | List current visible missions |
| GET | /api/missions/{missionId} | Read mission details and waypoints |
| GET | /api/flights | List visible flight records |
| GET | /api/flights/active | Read active flights |
| GET | /api/flights/history | Read ended flights |
| GET | /api/flights/{flightCode} | Read historical flight details |
| GET | /api/alerts | List and filter alerts |
| PATCH | /api/alerts/{id}/resolve | Resolve an alert |

## 11. Data Management

data/records.json supplies the source records.

The data tools generate:

- data/seed.sql
- data/init/00-frontend-demo.sql
- data/frontend.snapshot.json

data/manifest.json records dataset identity and expected counts.

Verification checks must agree with the seed, including:

- Five drones
- Five missions
- Thirteen waypoints
- Two flight records
- One completed history record
- No flight for missions 001, 002 and 005

Existing databases retain their stored procedures until those procedures
are explicitly replaced or prepared by application startup.

## 12. Deployment

GitHub maintains the frontend, backend, dataset and Docker configuration.

Changes merged into main trigger the Railway deployment workflow.

The production image:

1. Builds the React frontend.
2. Compiles the backend.
3. Packages application files and demo SQL.
4. Prepares the production waypoint verifier.
5. Restores and verifies the seed.
6. Starts Express to serve the frontend and API.

The production MySQL account requires the permissions needed to create
and execute the verifier.

Repository:
https://github.com/votanvu2006/Drone_Monitoring_Platform

Application:
https://www.dronemonitoringplatform.click

API:
https://www.dronemonitoringplatform.click/api

Swagger:
https://www.dronemonitoringplatform.click/api/docs

## 13. Verification Plan

### Dataset Verification

Check source records, generated SQL, snapshot consistency,
build identity and expected record counts.

### Backend Verification

Run typecheck, lint, unit tests, MySQL integration tests and build.

Verify:

- Drone power transitions
- Blocked Power OFF
- Mission and flight relationships
- Waypoint counts
- Alert resolution
- Reset consistency

MySQL integration tests use a disposable R6 database.

### Frontend Verification

Run typecheck, lint, unit tests, build and browser tests.

Verify:

- Login reset and failure handling
- Session persistence during refresh
- Logout behaviour
- Page navigation
- API loading, error and empty states
- Mission-to-alert navigation
- Flight detail refresh
- Theme switching
- Responsive layouts

### Deployment Verification

Confirm application startup, API availability and the five
demonstration scenarios on the public domain.

## 14. Project Deliverables

- React frontend
- Express REST API
- MySQL data pack v2.1.0 R6
- OpenAPI documentation
- Docker configuration
- GitHub source repository
- GitHub Actions workflows
- Railway deployment
- Automated tests
- Project report
- Presentation slides

## 15. Development Boundaries

The demonstration does not include:

- Physical drone control
- Real account authentication or per-user datasets
- Mission creation and waypoint editing
- Airspace validation
- Live weather evaluation
- Warning acknowledgement followed by launch
- Complete maintenance recovery
- Independent flight creation and launch controls
- Continuous telemetry streaming or playback

These capabilities require separate implementation before physical
drone integration.