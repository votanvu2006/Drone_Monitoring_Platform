# Drone Monitoring Platform

A web application for monitoring five simulated drones, their missions,
flight records, components and alerts.

The platform uses a React frontend, an Express REST API and a MySQL
database. It provides a foundation for displaying drone states and
managing related data before physical drone integration.

## Project Links

- [Live application](https://www.dronemonitoringplatform.click)
- [API health](https://www.dronemonitoringplatform.click/api/health)
- [Swagger documentation](https://www.dronemonitoringplatform.click/api/docs)
- [OpenAPI document](https://www.dronemonitoringplatform.click/api/openapi.json)
- [Project plan](DroneMonitoringPlatform_Plan_v2.1.0.md)

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Node.js 24, Express, TypeScript |
| Database | MySQL 8.4 |
| API documentation | OpenAPI, Swagger UI |
| Packaging | Docker, Docker Compose |
| Deployment | Railway, GitHub Actions |

The frontend requests runtime data through `/api`.
The backend reads and updates MySQL.

In production, Express serves the compiled frontend and API from the
same service. During local development, Vite proxies `/api` requests
to `http://127.0.0.1:3000`.

## Features

| Page | Purpose |
| --- | --- |
| Drones | View five drones, power states, details, components and findings |
| Missions | View mission states, waypoint counts, flight references and related alerts |
| Live Flight | View an active demo flight, its route and stored progress |
| Flight History | Review ended flights, routes, telemetry summaries and events |
| Alerts | View, filter and resolve incidents |

The interface supports light and dark themes and responsive layouts.

Runtime pages display loading, error and empty states.
API failures do not silently fall back to bundled demo fixtures.

## Demo Dataset

| Property | Value |
| --- | --- |
| Version | 2.1.0 |
| Revision | R6 |
| Build ID | DRONE-DATA-2.1.0-R6-20261109 |
| Database | drone_monitoring_frontend |
| Data tag | data-v2.1.0 |

The dataset contains:

- 5 drones
- 14 component definitions and 70 installed components
- 5 missions and 13 waypoints
- 2 flight records
- 1 completed Flight History record
- 5 synthetic telemetry observations
- 3 alerts and 1 component finding

The aircraft model and operational records are simulated.

## Demo Scenarios

All five drones start `OFFLINE` with 100% battery.

| Drone | After Power ON | Mission | Waypoints | Flight |
| --- | --- | --- | ---: | --- |
| DRONE-001 | AVAILABLE | mission-001: READY | 0 | No flight |
| DRONE-002 | MAINTENANCE | mission-002: WARNING | 0 | No flight |
| DRONE-003 | IN_FLIGHT | mission-003: IN_PROGRESS | 8 | FLIGHT-003 in Live Flight |
| DRONE-004 | AVAILABLE | mission-004: COMPLETED | 5 | FLIGHT-004 in Flight History |
| DRONE-005 | AVAILABLE | mission-005: FAILED before takeoff | 0 | No flight |

Mission-003 and FLIGHT-003 start as `READY` in the seed.
Powering on DRONE-003 activates their demo flight state.

Mission-002 represents a component warning before takeoff.
Mission-005 represents an attempt blocked by unsafe weather.

Waypoints describe a planned route. They do not establish that a drone
visited those points. Missions 001, 002 and 005 deliberately have no
assigned waypoints in this dataset.

Drone availability and mission readiness are separate:
`AVAILABLE` is a drone status; `READY` is a mission status.

## Power and Data Visibility

Power changes are persisted in MySQL.

Power OFF is blocked for drones in `IN_FLIGHT` or `MAINTENANCE`,
or when an active flight exists.

Fleet cards remain visible while drones are off.
Mission lists, flight lists, Live Flight, Flight History and Alerts
show records associated with powered-on drones.

Mission detail lookup by ID does not use the mission-list power filter.

An empty runtime list after reset does not mean its seed records
have been removed from the database.

## Login and Reset

The login screen accepts any nonempty username and password.
It provides demo access rather than account authentication.

Login calls `POST /api/demo/reset` before opening the Drones page.
If reset fails, the application stays on Login and displays an error.

Only a demo session flag is stored in `sessionStorage`.
Credentials are not persisted.

| Action | Behaviour |
| --- | --- |
| Successful login | Restore the shared demo dataset |
| Refresh in the same tab | Retain session and database state |
| Navigate between pages | Retain database state |
| Logout | Clear the session flag and open Login |
| Login again | Restore the shared demo dataset |
| Demo backend startup | Restore the seed before starting the server |

Closing a tab normally ends its session. Browser tab restoration may
restore `sessionStorage`.

The database is shared. Logging in resets demo changes for everyone
using that database.

## Run Locally

### Requirements

- Git
- Node.js 24 or later
- Docker Desktop

Start Docker Desktop before running the database commands.

### 1. Clone the Repository

```powershell
git clone https://github.com/votanvu2006/Drone_Monitoring_Platform.git
cd Drone_Monitoring_Platform

2. Start MySQL
docker compose -f .\data\docker-compose.yml up -d --wait --wait-timeout 180
docker compose -f .\data\docker-compose.yml ps

The default host port is 3307.

MySQL imports initialization SQL when its volume is empty.
Starting an existing volume does not replace its dataset.

For an existing R6 database whose verification procedure still expects
37 waypoints, stop the backend and apply
data/migrate-demo-waypoints.sql using a MySQL administrator before
starting the corrected seed.
3. Configure the Backend
cd backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }

Set backend/.env to match the running MySQL instance.

For the default local Compose configuration:
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3307
DB_NAME=drone_monitoring_frontend
DB_USER=drone_app
DB_PASSWORD=drone_app_password

These credentials are local demo defaults.
Environment files are ignored by Git.

If a different MySQL port or Compose project is used, configure
DB_PORT and the connection credentials accordingly.
4. Start the Backend
From backend/:
npm run dev

This command restores the demo seed and starts the development server.

Expected output includes:
Demo data restored to its initial state.
API listening on port 3000

Check http://localhost:3000/api/health.
5. Start the Frontend
Open another terminal at the repository root:
cd frontend
npm ci
npm run dev

Open the URL printed by Vite, usually http://localhost:5173.

Enter any nonempty username and password to start the demo.
API Endpoints
Method	Endpoint	Purpose
GET	/api/health	Check API availability
GET	/api/docs	Open Swagger UI
GET	/api/openapi.json	Read the OpenAPI document
GET	/api/demo-run	Read the backend demo run identifier
POST	/api/demo/reset	Restore the shared demo dataset
GET	/api/drones	List drones
GET	/api/drones/{droneCode}	Read drone details, components and findings
PATCH	/api/drones/{droneCode}/power	Change demo power state
GET	/api/missions	List current visible missions
GET	/api/missions/{missionId}	Read mission details and waypoints
GET	/api/flights	List visible flight records
GET	/api/flights/active	Read active flights
GET	/api/flights/history	Read ended flights
GET	/api/flights/{flightCode}	Read historical flight details
GET	/api/alerts	List and filter alerts
PATCH	/api/alerts/{id}/resolve	Resolve an alert


Data Management
File	Purpose
data/records.json	Source demo records
data/schema.sql	Table definitions
data/procedures.sql	Demo procedures and verification
data/seed.sql	Generated seed
data/init/00-frontend-demo.sql	Empty-volume initialization
data/manifest.json	Dataset identity and expected counts
data/frontend.snapshot.json	Preview and test snapshot
data/migrate-demo-waypoints.sql	Correct an existing local verifier
data/ensure-demo-waypoint-verifier.sql	Prepare production verification


After editing source records or SQL definitions, regenerate the files
from the repository root:
node .\data\tools\build-sql.mjs
node .\data\tools\generate-snapshot.mjs
node .\data\tools\check-snapshot.mjs

Generated files, expected counts and database verification must agree.
Checks
From backend/:
npm run typecheck
npm run lint
npm test
npm run wait:data-pack
npm run test:integration
npm run build

MySQL integration tests require a running, disposable R6 database.

From frontend/:
npm run typecheck
npm run lint
npm test
npm run build
npm run test:browser

Install Chromium if required:
npx playwright install chromium

Browser tests use API fixtures by default.
They verify login, navigation, layouts and display behaviour without
requiring a live MySQL connection.
Development Workflow
1. Create an Issue describing the task and acceptance criteria.
2. Create a branch from main.
3. Implement the change and run relevant checks.
4. Commit and push the branch.
5. Open a Pull Request targeting main.
6. Link the Issue using Closes #<issue-number>.
7. Review the change and confirm required CI checks pass.
8. Merge the Pull Request.
9. Check deployment and application behaviour.
Example branch names:
feat/130-mission-details
fix/131-alert-filter
docs/132-project-plan

Deployment
The application is packaged with a multi-stage Dockerfile.

The image builds the frontend and backend, includes the demo SQL,
and starts the backend through backend/scripts/start-demo.mjs.

Production startup prepares the 13-waypoint verifier, restores the
seed and starts Express.

The production MySQL account requires permission to create and execute
the verifier. Preparation occurs before deleting demo records.

Changes merged into main trigger the Railway deployment workflow.
A successful trigger confirms Railway accepted the deployment request;
the application must also build and start successfully.
Repository Structure
backend/       Express API and backend tests
frontend/      React application and frontend tests
data/          MySQL dataset, SQL, snapshots and verification tools
.github/       CI and Railway deployment workflows
Dockerfile     Production application image

Project plan:
- [Plan v2.1.0](DroneMonitoringPlatform_Plan_v2.1.0.md)
Historical plans are available through their Git tags.
Project Scope
The platform demonstrates database-backed monitoring and predefined
operational scenarios.

The demo does not provide:
- Physical drone control
- Account authentication or per-user datasets
- Mission creation and waypoint editing
- Airspace validation
- Live weather evaluation
- Continuous telemetry streaming or playback
- Complete maintenance recovery or flight launch workflows
Power controls and reset operations affect simulated records in MySQL.
