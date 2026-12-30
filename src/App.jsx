import { useState } from "react";

const ALERTS_API = "https://api.weather.gov/alerts/active?area=";
const STATE_CODES = new Set(
  "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC AS GU MP PR VI".split(
    " ",
  ),
);

function Icon({ name, size = 18 }) {
  const paths = {
    cloud: (
      <>
        <path d="M20 16.2A4.8 4.8 0 0 0 17.2 7a6 6 0 0 0-11.6 1.7A4.3 4.3 0 0 0 6.3 17H19" />
        <path d="m8 20 1-2m4 2 1-2m4 2 1-2" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    arrow: (
      <>
        <path d="M7 17 17 7M7 7h10v10" />
      </>
    ),
    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),
    alert: (
      <>
        <path d="M12 3 2.8 19h18.4L12 3Z" />
        <path d="M12 9v4m0 3h.01" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function formatTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function AlertCard({ feature }) {
  const properties = feature?.properties ?? {};
  const severity = properties.severity || "Unknown";
  const url = feature?.id;
  const safeUrl =
    typeof url === "string" && /^https?:\/\//i.test(url) ? url : null;
  const effective = formatTime(properties.effective);
  const ends = formatTime(properties.ends || properties.expires);

  return (
    <article className="alert-card" data-severity={severity}>
      <div className="alert-accent" />
      <div className="alert-content">
        <div className="alert-meta">
          <span className="severity">{severity}</span>
          {properties.event && (
            <span className="alert-event">{properties.event}</span>
          )}
          {properties.areaDesc && (
            <span className="alert-area">{properties.areaDesc}</span>
          )}
        </div>
        <h3>
          {safeUrl ? (
            <a href={safeUrl} target="_blank" rel="noreferrer">
              {properties.headline || "Weather alert details"}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            properties.headline || "Weather alert details"
          )}
        </h3>
        {(effective || ends) && (
          <div className="alert-times">
            {effective && <span>Issued {effective}</span>}
            {ends && <span>Expires {ends}</span>}
          </div>
        )}
      </div>
    </article>
  );
}

export default function App() {
  const [stateCode, setStateCode] = useState("");
  const [alerts, setAlerts] = useState(null);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const state = stateCode.trim().toUpperCase();
    setStateCode("");
    setAlerts(null);
    setSummary("");
    setError("");

    if (!STATE_CODES.has(state)) {
      setError("Enter a valid two-letter U.S. state or territory abbreviation.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${ALERTS_API}${encodeURIComponent(state)}`);
      if (!response.ok) {
        throw new Error(`Weather service returned an error (${response.status}).`);
      }

      const data = await response.json();
      const features = Array.isArray(data.features) ? data.features : [];
      setAlerts(features);
      setSummary(data.title || "Active weather alerts");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load weather alerts. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Skywatch home">
          <span className="brand-mark">
            <Icon name="cloud" size={20} />
          </span>
          Skywatch
        </a>
        <div className="data-source">
          <span className="source-dot" />
          Live data from the National Weather Service
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow">Be ready for what&apos;s ahead</p>
            <h1 id="page-title">Weather awareness starts close to home.</h1>
            <p className="hero-description">
              Find active watches, warnings, and advisories issued for your
              state by the National Weather Service.
            </p>
          </div>
          <div className="hero-symbol" aria-hidden="true">
            <Icon name="cloud" size={57} />
          </div>
        </section>

        <form className="search-panel" onSubmit={handleSubmit} noValidate>
          <div className="search-copy">
            <label htmlFor="state-input">Find alerts by state</label>
            <p>Use a two-letter state abbreviation, such as CA or NY.</p>
          </div>
          <div className="input-wrap">
            <Icon name="pin" size={18} />
            <input
              id="state-input"
              name="state"
              type="text"
              placeholder="Enter state abbreviation"
              value={stateCode}
              onChange={(event) => setStateCode(event.target.value)}
              maxLength={2}
              autoComplete="off"
              aria-describedby={error ? "error-message" : undefined}
              aria-invalid={Boolean(error)}
            />
          </div>
          <button className="search-button" id="fetch-alerts" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Checking...
              </>
            ) : (
              <>
                <Icon name="search" size={17} />
                Get Weather Alerts
              </>
            )}
          </button>
        </form>

        <section
          className="content-section"
          aria-labelledby="alerts-heading"
          aria-live="polite"
          aria-busy={loading}
        >
          <div className="section-heading">
            <h2 id="alerts-heading">Current conditions</h2>
            <span className="section-note">
              Official alerts · Updated in real time
            </span>
          </div>

          {loading && (
            <div className="status-panel" role="status">
              <span className="spinner" aria-hidden="true" />
              Checking for active alerts...
            </div>
          )}

          <div
            className={`error-panel${error ? "" : " hidden"}`}
            id="error-message"
            role="alert"
            hidden={!error}
          >
            {error && (
              <>
                <h3>
                  <Icon name="alert" size={17} /> We couldn&apos;t load those alerts
                </h3>
                <p>{error}</p>
              </>
            )}
          </div>

          {!loading && alerts && (
            <>
              <p className="alert-summary">
                <strong>{summary}:</strong> {alerts.length}{" "}
                {alerts.length === 1 ? "alert" : "alerts"}
              </p>
              {alerts.length > 0 ? (
                <div className="alert-list">
                  {alerts.map((feature, index) => (
                    <AlertCard
                      key={feature?.id || `${feature?.properties?.headline}-${index}`}
                      feature={feature}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">
                    <Icon name="check" size={22} />
                  </span>
                  <h3>All clear for now</h3>
                  <p>
                    There are no active weather alerts for this area. Check
                    back for updates.
                  </p>
                </div>
              )}
            </>
          )}

          {!loading && !alerts && !error && (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="pin" size={21} />
              </span>
              <h3>Start with your state</h3>
              <p>
                Enter an abbreviation above to see official watches, warnings,
                and advisories.
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <span>Weather information is provided by the National Weather Service.</span>
        <a href="https://www.weather.gov/" target="_blank" rel="noreferrer">
          Visit weather.gov <Icon name="arrow" size={12} />
        </a>
      </footer>
    </div>
  );
}
