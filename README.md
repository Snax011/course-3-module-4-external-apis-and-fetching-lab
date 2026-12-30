# Skywatch — Local Weather Alerts

Skywatch is a responsive React app for checking active watches, warnings, and
advisories for a U.S. state or territory. Enter a two-letter abbreviation to
retrieve the latest alert headlines directly from the National Weather Service.

## Features

- Search by state or territory abbreviation, with input normalization and
  validation.
- Display the official alert title, total count, severity, event, affected
  areas, and available issue/expiration times.
- Link alert headlines to their National Weather Service details.
- Loading, service-error, and no-active-alert states.
- Responsive layout and accessible labels/status announcements.

## Run locally

Requires Node.js 18 or later and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To verify the project:

```bash
npm test
npm run lint
npm run build
```

## API

- **Provider:** [National Weather Service API](https://www.weather.gov/documentation/services-web-api)
- **Authentication:** None
- **Endpoint:** `GET https://api.weather.gov/alerts/active?area={STATE_ABBR}`
- **Example:** `https://api.weather.gov/alerts/active?area=CA`
- The app reads `title` from the response and maps each item in `features` to
  its `properties` (including `headline`, `severity`, `event`, and `areaDesc`).

## Design and implementation

The app uses React state for the controlled search input, current alerts, loading
status, and errors. Vite provides the development server and production build.
All data is fetched by the browser; there is no application server or API key.

## Known limitations

- Alerts are only available for U.S. states and supported territories. The API
  may return no active alerts for a valid area.
- Results depend on the National Weather Service API and the user's connection;
  the app does not cache results or guarantee emergency delivery.
- Google Fonts are optional visual polish and require network access; system
  sans-serif fonts are used as fallbacks.

## Repository / deployment

No public repository or deployed URL has been configured for this project yet.
