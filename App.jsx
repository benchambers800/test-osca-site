import { useEffect, useMemo, useState } from "react";

const FORMULAS = ["Saloons", "F2", "F1"];
const GRADE_ORDER = ["White", "Yellow", "Blue", "Red", "Superstar"];

const bookingCardCarImages = {
  F1: "/assets/526_Finn_Sargent_discord.png",
  F2: "/assets/47_2026.png",
};

const gradeCarImages = {
  F1: {
    White: "/assets/f1white.png",
    Yellow: "/assets/f1yellow.png",
    Blue: "/assets/f1blue.png",
    Red: "/assets/f1red.png",
    Superstar: "/assets/f1super.png",
  },
  F2: {
    White: "/assets/f2white.png",
    Yellow: "/assets/f2yellow.png",
    Blue: "/assets/f2blue.png",
    Red: "/assets/f2red.png",
    Superstar: "/assets/f2superstar.png",
  },
};

const downloads = [
  { type: "Track", name: "Stoke Stadium", formula: "All formulas", surface: "Shale", version: "v3" },
  { type: "Track", name: "Northampton Shaleway", formula: "Saloons", surface: "Shale", version: "v2" },
  { type: "Track", name: "Buxton Raceway", formula: "F1/F2", surface: "Tarmac", version: "v3" },
  { type: "Mod", name: "OSCA F2 Car Pack", formula: "F2", surface: "N/A", version: "2026.04" },
  { type: "Mod", name: "OSCA F1 Car Pack", formula: "F1", surface: "N/A", version: "2026.04" },
  { type: "Guide", name: "rFactor Install Guide", formula: "All formulas", surface: "N/A", version: "Guide" },
];

const messerRecords = [
  { number: "647", name: "Oliver Smith", points: 3, status: "BANNED", through: "17/04/2026" },
  { number: "726", name: "Ethan James", points: 6, status: "BANNED", through: "24/04/2026" },
  { number: "929", name: "Driver Name", points: 10, status: "LIMIT REACHED", through: "Manual review" },
];

const navItems = [
  { id: "home", label: "Home" },
  { id: "bookings", label: "Bookings" },
  { id: "points", label: "Points" },
  { id: "results", label: "Results" },
  { id: "drivers", label: "Drivers" },
  { id: "downloads", label: "Downloads" },
  { id: "admin", label: "Admin" },
];

const pageMeta = {
  home: {
    title: "Online Stockcar Racing League",
    sub: "League information, fixtures, results, points and downloads for OSCA drivers.",
  },
  bookings: {
    title: "Bookings Hub",
    sub: "Pick the formula, check the booking list, then book yourself in.",
  },
  points: {
    title: "Points Charts",
    sub: "Championship standings by formula and points table.",
  },
  results: {
    title: "Latest Results",
    sub: "Recent meeting cards and full archived race results.",
  },
  drivers: {
    title: "Drivers",
    sub: "Driver list, grades, points and basic records.",
  },
  downloads: {
    title: "Downloads",
    sub: "Tracks, mods and guides needed for racing.",
  },
  admin: {
    title: "Admin",
    sub: "Protected admin tools for league management.",
  },
};

function emptyGradeGroups() {
  return {
    White: [],
    Yellow: [],
    Blue: [],
    Red: [],
    Superstar: [],
  };
}

function normaliseFormula(value) {
  const text = String(value || "").trim().toLowerCase();

  if (text === "saloon" || text === "saloons" || text === "sal") return "Saloons";
  if (text === "f1") return "F1";
  if (text === "f2") return "F2";

  return value || "F2";
}

function normaliseGradeName(grade) {
  const key = String(grade || "White")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

  if (key === "super" || key === "superstar" || key === "ss") return "Superstar";
  if (key === "yellow") return "Yellow";
  if (key === "blue") return "Blue";
  if (key === "red") return "Red";
  return "White";
}

function gradeClass(grade) {
  const key = String(grade || "White")
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `grade-${key || "white"}`;
}

function gradeShortName(grade) {
  const safeGrade = normaliseGradeName(grade);

  if (safeGrade === "Superstar") return "SS";
  if (safeGrade === "Red") return "RE";
  if (safeGrade === "Blue") return "BL";
  if (safeGrade === "Yellow") return "YE";
  return "WH";
}

function getGradeCarImage(formula, grade) {
  const formulaImages = gradeCarImages[formula];
  if (!formulaImages) return null;

  return formulaImages[normaliseGradeName(grade)] || null;
}

function GradeMarker({ formula, grade, size = "inline" }) {
  const safeGrade = normaliseGradeName(grade);
  const image = getGradeCarImage(formula, safeGrade);

  if (image) {
    return (
      <span className={`grade-art grade-art-${size}`} aria-hidden="true">
        <img src={image} alt="" />
      </span>
    );
  }

  return (
    <span
      className={`grade-dot ${gradeClass(safeGrade)} grade-dot-${size}`}
      aria-hidden="true"
    />
  );
}

function GradeLabel({ formula, grade, size = "inline", showText = true, className = "" }) {
  const safeGrade = normaliseGradeName(grade);
  const extraClass = className ? ` ${className}` : "";

  return (
    <span className={`grade-label grade-label-${size}${extraClass}`}>
      <GradeMarker formula={formula} grade={safeGrade} size={size} />
      {showText && <span className="grade-label-text">{safeGrade}</span>}
    </span>
  );
}

function GradeBadge({ grade, showFull = false }) {
  const safeGrade = normaliseGradeName(grade);

  return (
    <span className={`grade-badge ${gradeClass(safeGrade)}`}>
      <span>{showFull ? safeGrade : gradeShortName(safeGrade)}</span>
    </span>
  );
}

function toNumber(value, fallback = 0) {
  const text = String(value ?? "").trim();
  if (!text) return fallback;

  const number = Number(text.replace(/[^0-9.-]+/g, ""));
  return Number.isFinite(number) ? number : fallback;
}

function parseDateLoose(value) {
  const text = String(value || "").trim();

  if (!text) return null;

  const ukMatch = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);

  if (ukMatch) {
    const day = Number(ukMatch[1]);
    const month = Number(ukMatch[2]) - 1;
    const year = Number(ukMatch[3].length === 2 ? `20${ukMatch[3]}` : ukMatch[3]);
    const parsed = new Date(year, month, day);

    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) return parsed;

  return null;
}

function getDayName(dateText, fallback) {
  const parsed = parseDateLoose(dateText);

  if (!parsed) return fallback;

  return parsed.toLocaleDateString("en-GB", { weekday: "long" });
}

function sortDriversByNumber(a, b) {
  const aNum = Number(String(a.number).replace(/\D/g, ""));
  const bNum = Number(String(b.number).replace(/\D/g, ""));

  if (Number.isFinite(aNum) && Number.isFinite(bNum) && aNum !== bNum) {
    return aNum - bNum;
  }

  return String(a.number).localeCompare(String(b.number));
}

function splitTags(meetingInfo, surface) {
  const tags = String(meetingInfo || "")
    .split(/[,|;/\n]+/g)
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (surface && !tags.includes(surface)) {
    tags.push(surface);
  }

  return tags.length ? tags : ["National Points"];
}

function splitMeetingTags(meetingInfo) {
  return String(meetingInfo || "")
    .split("|")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function pickNextFixture(fixtures, formula) {
  const formulaFixtures = fixtures
    .filter((fixture) => normaliseFormula(fixture.formula) === formula)
    .filter((fixture) => fixture.date || fixture.venue || fixture.meetingInfo);

  if (!formulaFixtures.length) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dated = formulaFixtures
    .map((fixture) => ({
      fixture,
      date: parseDateLoose(fixture.date),
    }))
    .filter((item) => item.date);

  const future = dated
    .filter((item) => item.date >= today)
    .sort((a, b) => a.date - b.date);

  if (future.length) return future[0].fixture;

  const latestPast = dated.sort((a, b) => b.date - a.date);
  if (latestPast.length) return latestPast[0].fixture;

  return formulaFixtures[0];
}

function getFormulaCapacity(formula) {
  if (formula === "F1") return 40;
  return 36;
}

function buildBookingMeetings(drivers, fixtures) {
  const result = {};

  for (const formula of FORMULAS) {
    const fixture = pickNextFixture(fixtures, formula);
    const groups = emptyGradeGroups();

    const bookedDrivers = drivers
      .filter((driver) => driver.formula === formula)
      .filter((driver) => driver.booked)
      .sort(sortDriversByNumber);

    for (const driver of bookedDrivers) {
      const grade = normaliseGradeName(driver.grade);
      groups[grade].push(`${driver.number} ${driver.name}`);
    }

    const defaultDay =
      formula === "Saloons" ? "Tuesday" : formula === "F2" ? "Wednesday" : "Thursday";

    const defaultVenue =
      formula === "Saloons" ? "Saloons meeting" : formula === "F2" ? "F2 meeting" : "F1 meeting";

    const venue = fixture?.venue || defaultVenue;
    const date = fixture?.date || "";
    const time = fixture?.time || "8:00PM";
    const surface = fixture?.surface || "";
    const tags = splitTags(fixture?.meetingInfo || "", surface);
    const day = getDayName(date, defaultDay);

    result[formula] = {
      formula,
      day,
      date,
      venue,
      time,
      close: time ? `${time} start` : "Race night",
      status: "Open",
      capacity: getFormulaCapacity(formula),
      tags,
      download: venue,
      booked: bookedDrivers.length,
      groups,
      fixtureRaw: fixture?.raw || null,
    };
  }

  return result;
}

function bookingContainsDriver(meeting, driverNumber) {
  return Object.values(meeting.groups)
    .flat()
    .some((entry) => entry.split(" ")[0] === String(driverNumber));
}

function parseBookingEntry(entry) {
  const parts = String(entry || "").split(" ");

  return {
    number: parts[0] || "",
    name: parts.slice(1).join(" "),
  };
}

function getDriverTitles(number, formula, drivers) {
  const driver = drivers.find(
    (item) =>
      String(item.number) === String(number) &&
      normaliseFormula(item.formula) === normaliseFormula(formula),
  );

  return driver?.titles || [];
}

function getDriverForNumber(number, formula, drivers) {
  return drivers.find(
    (driver) =>
      driver.formula === formula &&
      String(driver.number) === String(number),
  );
}

function buildDriverProfile(driver, pointsData) {
  const safeDriver = {
    number: driver?.number || "—",
    name: driver?.name || "Unknown Driver",
    grade: normaliseGradeName(driver?.grade || "White"),
    formula: normaliseFormula(driver?.formula || "F2"),
    discord: driver?.discord || "Unknown",
    titles: driver?.titles || [],
    historicalTitles: driver?.historicalTitles || [],
    messerStatus: driver?.messerStatus || "No active bans or messers",
    booked: Boolean(driver?.booked),
    ...driver,
  };

  const formulas = FORMULAS.map((formula) => {
    const formulaPoints = pointsData?.[formula]?.tables || {};
    const nationalRows = formulaPoints.National?.rows || [];
    const nationalRow = nationalRows.find(
      (row) => String(row.number) === String(safeDriver.number),
    );
    const wqrRow = (formulaPoints.WQR?.rows || formulaPoints.WR?.rows || []).find(
      (row) => String(row.number) === String(safeDriver.number),
    );
    const wosRow = (formulaPoints.WoS?.rows || []).find(
      (row) => String(row.number) === String(safeDriver.number),
    );
    const wyRow = (formulaPoints["W+Y"]?.rows || []).find(
      (row) => String(row.number) === String(safeDriver.number),
    );

    const isPrimary = safeDriver.formula === formula;

    return {
      formula,
      colourClass:
        formula === "F1" ? "formula-f1" : formula === "F2" ? "formula-f2" : "formula-saloons",
      currentGrade: isPrimary ? safeDriver.grade : "White",
      nationalPoints: nationalRow?.points || 0,
      nationalPosition: nationalRow?.pos || "—",
      appearances: nationalRow?.apps || 0,
      average: nationalRow?.average != null ? nationalRow.average.toFixed(2) : "0.00",
      worldLabel: formula === "Saloons" ? "World Ranking" : "World Qualifying",
      worldPoints: wqrRow?.points || 0,
      wosPoints: wosRow?.points || 0,
      extraLabel: "W+Y",
      extraPoints: wyRow?.points || 0,
      bestMeeting: "—",
      worstMeeting: "—",
      bestFinish: "—",
      heatWins: "—",
      finalWins: "—",
      gnWins: "—",
      gnLabel: formula === "Saloons" ? "Allcomers Wins" : "GN Wins",
    };
  });

  const combined = formulas.reduce(
    (total, item) => {
      total.appearances += Number(item.appearances) || 0;
      total.points += Number(item.nationalPoints) || 0;
      return total;
    },
    { appearances: 0, points: 0 },
  );

  return {
    ...safeDriver,
    formulas,
    combined,
  };
}

function getPodiumClass(position) {
  if (Number(position) === 1) return "podium-gold-row";
  if (Number(position) === 2) return "podium-silver-row";
  if (Number(position) === 3) return "podium-bronze-row";
  return "";
}

function formatNumber(value) {
  if (value === null || value === undefined || value === "") return "—";
  return value;
}

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [activeProfile, setActiveProfile] = useState(null);
  const [liveState, setLiveState] = useState({
    loading: true,
    error: "",
    drivers: [],
    fixtures: [],
    points: {},
    results: [],
    sources: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadLiveData() {
      try {
        const response = await fetch("/api/bootstrap");

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();

        if (!data.ok) {
          throw new Error(data.error || "API returned ok=false");
        }

        if (cancelled) return;

        setLiveState({
          loading: false,
          error: "",
          drivers: Array.isArray(data.drivers) ? data.drivers : [],
          fixtures: Array.isArray(data.fixtures) ? data.fixtures : [],
          points: data.points || {},
          results: Array.isArray(data.results) ? data.results : [],
          sources: data.sources || null,
        });
      } catch (error) {
        if (cancelled) return;

        setLiveState({
          loading: false,
          error: error.message,
          drivers: [],
          fixtures: [],
          points: {},
          results: [],
          sources: null,
        });
      }
    }

    loadLiveData();

    return () => {
      cancelled = true;
    };
  }, []);

  const bookingMeetings = useMemo(
    () => buildBookingMeetings(liveState.drivers, liveState.fixtures),
    [liveState.drivers, liveState.fixtures],
  );

  function changePage(pageId) {
    setActivePage(pageId);
    setActiveProfile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openProfile(driverLike) {
    const knownDriver = liveState.drivers.find(
      (driver) =>
        String(driver.number) === String(driverLike.number) &&
        normaliseFormula(driver.formula) === normaliseFormula(driverLike.formula),
    );

    setActiveProfile({
      ...(knownDriver || {}),
      ...driverLike,
    });
  }

  const meta = pageMeta[activePage];

  return (
    <div className="site-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <button className="brand" onClick={() => changePage("home")}>
            <span className="brand-badge">O</span>
            <span>
              <strong>OSCA</strong>
              <em>Race Control</em>
            </span>
          </button>

          <nav className="nav-links">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={activePage === item.id ? "active" : ""}
                onClick={() => changePage(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        <header className="page-header">
          <div>
            <p className="eyebrow">OSCA</p>
            <h1>{meta.title}</h1>
            <p>{meta.sub}</p>
          </div>
        </header>

        <LiveDataBanner liveState={liveState} />

        {activePage === "home" && (
          <HomePage
            changePage={changePage}
            drivers={liveState.drivers}
            bookingMeetings={bookingMeetings}
            results={liveState.results}
          />
        )}

        {activePage === "bookings" && (
          <BookingsPage
            drivers={liveState.drivers}
            bookingMeetings={bookingMeetings}
            openProfile={openProfile}
          />
        )}

        {activePage === "points" && (
          <PointsPage
            pointsData={liveState.points}
            drivers={liveState.drivers}
            openProfile={openProfile}
          />
        )}

        {activePage === "results" && (
          <ResultsPage
            results={liveState.results}
            drivers={liveState.drivers}
            openProfile={openProfile}
          />
        )}

        {activePage === "drivers" && (
          <DriversPage
            drivers={liveState.drivers}
            openProfile={openProfile}
          />
        )}

        {activePage === "downloads" && <DownloadsPage />}
        {activePage === "admin" && <AdminPage />}
      </main>

      <ProfileDrawer
        key={activeProfile ? `${activeProfile.number}-${activeProfile.formula}` : "closed"}
        driver={activeProfile}
        pointsData={liveState.points}
        onClose={() => setActiveProfile(null)}
      />
    </div>
  );
}

function LiveDataBanner({ liveState }) {
  if (liveState.loading) {
    return (
      <section className="card pad page-gap">
        <strong>Loading live Google Sheets data…</strong>
      </section>
    );
  }

  if (liveState.error) {
    return (
      <section className="card pad page-gap">
        <strong>Live data failed to load</strong>
        <p className="context-line">
          {liveState.error}. Make sure both terminals are running:{" "}
          <code>npm run server</code> and <code>npm run dev</code>.
        </p>
      </section>
    );
  }

  return null;
}

function HomePage({ changePage, drivers, bookingMeetings, results }) {
  const totalBooked = Object.values(bookingMeetings).reduce(
    (sum, meeting) => sum + meeting.booked,
    0,
  );

  const latestResult = results[0];

  return (
    <>
      <section className="home-hero card">
        <div className="home-hero-main">
          <div className="hero-icon">🏁</div>
          <div>
            <h2>League control, without losing Discord</h2>
            <p>
              Discord stays the daily home for chat, booking buttons and race-night
              posts. The website becomes the clean place for points, results,
              downloads and driver records.
            </p>
          </div>
        </div>

        <div className="home-hero-side">
          <InfoRow label="Live drivers loaded" value={drivers.length} />
          <InfoRow label="Booked this week" value={totalBooked} />
          <InfoRow label="Archived results" value={results.length} />
        </div>
      </section>

      <section className="stat-grid">
        <StatCard accent="red" label="Next Meeting" value="Live" sub="Fixtures from Google Sheets" />
        <StatCard accent="green" label="Bookings" value={totalBooked} sub="Across live driver tabs" />
        <StatCard
          accent="blue"
          label="Latest Winner"
          value={latestResult?.finalWinner?.split(" ")[0] || "—"}
          sub={latestResult ? `${latestResult.formula} · ${latestResult.venue}` : "No result loaded"}
        />
        <StatCard accent="gold" label="Drivers" value={drivers.length} sub="Loaded from Drivers tabs" />
      </section>

      <section className="home-grid">
        <div className="card pad">
          <SectionTitle title="Forthcoming Fixtures" />
          <FixtureList bookingMeetings={bookingMeetings} />
          <button className="btn small-gap" onClick={() => changePage("bookings")}>
            View bookings
          </button>
        </div>

        <div className="card pad">
          <SectionTitle title="Latest Results" />
          <LatestResults compact results={results} />
          <button className="btn small-gap" onClick={() => changePage("results")}>
            View results
          </button>
        </div>
      </section>

      <section className="home-grid">
        <div className="card pad">
          <SectionTitle title="Driver Preview" />
          <DriverPreview drivers={drivers} />
          <button className="btn small-gap" onClick={() => changePage("drivers")}>
            View drivers
          </button>
        </div>

        <div className="card pad champion-card">
          <SectionTitle title="Current Website Status" />
          <div className="champion-box">
            <div className="champion-image">LIVE</div>
            <div>
              <strong>Drivers, bookings, points and archive results connected</strong>
              <span>Full result pages now use structured meeting points breakdown data.</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function FixtureList({ bookingMeetings }) {
  return (
    <div className="simple-list">
      {FORMULAS.map((formula) => {
        const meeting = bookingMeetings[formula];

        return (
          <div className="simple-row" key={meeting.formula}>
            <div>
              <strong>{meeting.formula}</strong>
              <span>
                {meeting.day} · {meeting.venue} · {meeting.time}
              </span>
            </div>
            <em>{meeting.tags.join(" · ")}</em>
          </div>
        );
      })}
    </div>
  );
}

function LatestResults({ compact = false, results }) {
  const list = compact ? results.slice(0, 3) : results.slice(0, 8);

  return (
    <div className="simple-list">
      {list.map((result) => (
        <div className="simple-row" key={result.id}>
          <div>
            <strong>
              {result.formula} · {result.venue}
            </strong>
            <span>
              {result.date} · Final: {result.finalWinner || "—"}
            </span>
          </div>
          <em>{result.topScorer || "—"}</em>
        </div>
      ))}
    </div>
  );
}

function DriverPreview({ drivers }) {
  const list = [...drivers].slice(0, 5);

  return (
    <div className="mini-table">
      {list.map((driver, index) => (
        <div className="mini-table-row" key={`${driver.formula}-${driver.number}`}>
          <span>{index + 1}</span>
          <strong>{driver.number}</strong>
          <em>{driver.name}</em>
          <GradeBadge grade={driver.grade} />
        </div>
      ))}
    </div>
  );
}

function BookingsPage({ drivers, bookingMeetings, openProfile }) {
  const [selectedFormula, setSelectedFormula] = useState("Saloons");
  const [selectedDriverNumber, setSelectedDriverNumber] = useState("");
  const [myBookings, setMyBookings] = useState({
    Saloons: false,
    F2: false,
    F1: false,
  });
  const [feedback, setFeedback] = useState(
    "Select a meeting, choose a driver, then book in or unbook.",
  );

  const selectedMeeting = bookingMeetings[selectedFormula];

  const formulaDrivers = useMemo(() => {
    return drivers
      .filter((driver) => driver.formula === selectedFormula)
      .sort(sortDriversByNumber);
  }, [drivers, selectedFormula]);

  const mockLoginDrivers = useMemo(() => {
    const unbookedFirst = formulaDrivers.filter((driver) => !driver.booked);
    const bookedFallback = formulaDrivers.filter((driver) => driver.booked);
    return [...unbookedFirst, ...bookedFallback].slice(0, 4);
  }, [formulaDrivers]);

  useEffect(() => {
    if (!mockLoginDrivers.length) {
      setSelectedDriverNumber("");
      return;
    }

    const selectedStillExists = mockLoginDrivers.some(
      (driver) => driver.number === selectedDriverNumber,
    );

    if (!selectedStillExists) {
      setSelectedDriverNumber(mockLoginDrivers[0].number);
    }
  }, [mockLoginDrivers, selectedDriverNumber]);

  const selectedDriver =
    mockLoginDrivers.find((driver) => driver.number === selectedDriverNumber) ||
    mockLoginDrivers[0] ||
    {
      number: "—",
      name: "No live drivers found",
      grade: "White",
      formula: selectedFormula,
      discord: "Unknown",
      messerStatus: "No active bans or messers",
      titles: [],
    };

  const isBanned = String(selectedDriver.messerStatus || "").toLowerCase().includes("banned");
  const isBooked = myBookings[selectedFormula];
  const alreadyListed = bookingContainsDriver(selectedMeeting, selectedDriver.number);

  const shownBookedCount = selectedMeeting.booked + (isBooked && !alreadyListed ? 1 : 0);
  const bookingPercent = Math.min(
    100,
    Math.round((shownBookedCount / selectedMeeting.capacity) * 100),
  );

  const visibleGroups = useMemo(() => {
    const groups = Object.fromEntries(
      GRADE_ORDER.map((gradeName) => [gradeName, [...(selectedMeeting.groups[gradeName] || [])]]),
    );

    if (isBooked && !alreadyListed && selectedDriver.number !== "—") {
      const gradeName = groups[selectedDriver.grade] ? selectedDriver.grade : "White";
      groups[gradeName] = [
        `${selectedDriver.number} ${selectedDriver.name}`,
        ...groups[gradeName],
      ];
    }

    return groups;
  }, [alreadyListed, isBooked, selectedDriver, selectedMeeting]);

  function handleBook() {
    if (isBanned) {
      setFeedback(
        `${selectedDriver.number} ${selectedDriver.name} cannot book in while banned.`,
      );
      return;
    }

    setMyBookings((current) => ({
      ...current,
      [selectedFormula]: true,
    }));

    setFeedback(
      `Prototype booking added for ${selectedDriver.number} ${selectedDriver.name}.`,
    );
  }

  function handleUnbook() {
    setMyBookings((current) => ({
      ...current,
      [selectedFormula]: false,
    }));

    setFeedback(
      `Prototype booking removed for ${selectedDriver.number} ${selectedDriver.name}.`,
    );
  }

  return (
    <>
      <section className="booking-meeting-switcher">
        {FORMULAS.map((formula) => {
          const meeting = bookingMeetings[formula];
          const active = meeting.formula === selectedFormula;
          const booked = myBookings[meeting.formula];
          const driverAlreadyInMeeting = bookingContainsDriver(meeting, selectedDriver.number);
          const displayedCount = meeting.booked + (booked && !driverAlreadyInMeeting ? 1 : 0);
          const percent = Math.min(
            100,
            Math.round((displayedCount / meeting.capacity) * 100),
          );
          const carImage = bookingCardCarImages[meeting.formula];

          return (
            <button
              key={meeting.formula}
              className={`booking-meeting-card formula-card-${meeting.formula.toLowerCase()} ${
                active ? "active" : ""
              }`}
              onClick={() => setSelectedFormula(meeting.formula)}
            >
              {carImage && (
                <img
                  className="booking-card-car-bg"
                  src={carImage}
                  alt=""
                  aria-hidden="true"
                />
              )}

              <span className="meeting-card-top">
                <span className={`formula-badge formula-${meeting.formula.toLowerCase()}`}>
                  {meeting.formula}
                </span>
                <span className="booking-status-pill">
                  {booked ? "You’re booked" : meeting.status}
                </span>
              </span>

              <strong>{meeting.venue}</strong>
              <em>
                {meeting.day} · {meeting.time}
              </em>

              <div className="booking-card-details">
                <span>Closes: {meeting.close}</span>
                <span>Download: {meeting.download}</span>
              </div>

              <div className="booking-card-tags">
                {meeting.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <span className="booking-card-count">
                {displayedCount}/{meeting.capacity} booked
              </span>

              <span className="booking-progress">
                <span style={{ width: `${percent}%` }}></span>
              </span>
            </button>
          );
        })}
      </section>

      <section className="booking-hub-layout page-gap">
        <div className="card pad booking-list-primary">
          <div className="booking-list-title-row">
            <div>
              <p className="eyebrow">Booking post</p>
              <h2>
                {selectedFormula} · {selectedMeeting.venue}
              </h2>
              <p>
                {selectedMeeting.day} · {selectedMeeting.time} start · {selectedMeeting.close}
              </p>
            </div>

            <div className="booking-big-count compact-count">
              <strong>{shownBookedCount}</strong>
              <span>{selectedMeeting.capacity} spaces</span>
            </div>
          </div>

          <div className="booking-main-progress-wrap">
            <div className="booking-progress booking-main-progress">
              <span style={{ width: `${bookingPercent}%` }}></span>
            </div>
          </div>

          <div className="booking-grade-columns">
            {GRADE_ORDER.map((gradeName) => {
              const names = visibleGroups[gradeName] || [];

              return (
                <div className="booking-grade-column" key={gradeName}>
                  <header>
                    <GradeLabel formula={selectedFormula} grade={gradeName} size="booking-header" />
                    <strong>{names.length}</strong>
                  </header>

                  <div className="booking-column-driver-list">
                    {names.map((entry) => {
                      const parsed = parseBookingEntry(entry);
                      const titles = getDriverTitles(parsed.number, selectedFormula, drivers);
                      const knownDriver = getDriverForNumber(parsed.number, selectedFormula, drivers);
                      const isYou = parsed.number === selectedDriver.number && isBooked;
                      const isKnownBanned = String(knownDriver?.messerStatus || "")
                        .toLowerCase()
                        .includes("banned");

                      return (
                        <button
                          type="button"
                          className={`booking-driver-card ${isYou ? "you" : ""} ${
                            isKnownBanned ? "warning" : ""
                          }`}
                          key={`${gradeName}-${entry}`}
                          onClick={() =>
                            openProfile({
                              ...(knownDriver || {}),
                              number: parsed.number,
                              name: parsed.name,
                              grade: gradeName,
                              formula: selectedFormula,
                              titles,
                              discord: knownDriver?.discord || "Unknown",
                              messerStatus:
                                knownDriver?.messerStatus || "No active bans or messers",
                            })
                          }
                        >
                          <span className="booking-driver-main">
                            <strong>{parsed.number}</strong>
                            <span>{parsed.name}</span>
                          </span>

                          <TitlePreview titles={titles} />

                          <span className="booking-driver-footer">
                            {isYou && <em>You</em>}
                            {isKnownBanned && <em className="danger-chip">Banned</em>}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="booking-control-stack">
          <div className="card pad booking-action-card">
            <SectionTitle
              title="My Booking"
              sub="Prototype login selector using live drivers."
            />

            <div className="mock-driver-selector">
              {mockLoginDrivers.map((driver) => (
                <button
                  key={`${driver.formula}-${driver.number}`}
                  className={driver.number === selectedDriverNumber ? "active" : ""}
                  onClick={() => {
                    setSelectedDriverNumber(driver.number);
                    setFeedback(`Selected ${driver.number} ${driver.name}.`);
                  }}
                >
                  <strong>{driver.number}</strong>
                  <span>{driver.name}</span>
                  <em>
                    <GradeBadge grade={driver.grade} showFull />
                  </em>
                </button>
              ))}
            </div>

            <div className={`booking-driver-card-large ${isBanned ? "banned" : ""}`}>
              <div>
                <span className="booking-driver-number">#{selectedDriver.number}</span>
                <strong>{selectedDriver.name}</strong>
                <em className="booking-driver-meta-line">
                  <GradeBadge grade={selectedDriver.grade} showFull />
                  <span>Discord {selectedDriver.discord}</span>
                </em>
              </div>

              <span className={`driver-status-badge ${isBanned ? "danger" : "ok"}`}>
                {isBanned ? "Banned" : isBooked || alreadyListed ? "Booked" : "Clear"}
              </span>
            </div>

            <div className="booking-action-row">
              <button
                className="btn booking-primary-btn"
                onClick={handleBook}
                disabled={isBooked || alreadyListed || isBanned || selectedDriver.number === "—"}
              >
                {isBooked || alreadyListed ? "Already booked" : "Book me in"}
              </button>

              <button className="btn" onClick={handleUnbook} disabled={!isBooked}>
                Unbook me
              </button>
            </div>

            <div className="booking-feedback">{feedback}</div>
          </div>

          <div className="card pad booking-side-panel">
            <SectionTitle title="Before You Race" />

            <div className="booking-checklist">
              <div className="booking-check-item complete">
                <strong>Track</strong>
                <span>{selectedMeeting.download}</span>
              </div>

              <div className={`booking-check-item ${isBanned ? "blocked" : "complete"}`}>
                <strong>Ban check</strong>
                <span>{isBanned ? selectedDriver.messerStatus : "No active ban"}</span>
              </div>

              <div className={`booking-check-item ${isBooked || alreadyListed ? "complete" : ""}`}>
                <strong>Booking state</strong>
                <span>{isBooked || alreadyListed ? "Booked into this meeting" : "Not booked yet"}</span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}

function TitlePreview({ titles }) {
  if (!titles || titles.length === 0) {
    return null;
  }

  const visibleTitles = titles.slice(0, 2);
  const remaining = titles.length - visibleTitles.length;

  return (
    <span className="booking-title-preview">
      <span className="title-count">🏆 {titles.length}</span>
      <span className="title-preview-text">
        {visibleTitles.join(" · ")}
        {remaining > 0 ? ` · +${remaining}` : ""}
      </span>
    </span>
  );
}

function PointsPage({ pointsData, drivers, openProfile }) {
  const [formula, setFormula] = useState("F2");
  const [table, setTable] = useState("National");
  const [search, setSearch] = useState("");

  const formulaPoints = pointsData?.[formula]?.tables || {};
  const tableOptions = Object.keys(formulaPoints);

  useEffect(() => {
    if (tableOptions.length > 0 && !tableOptions.includes(table)) {
      setTable(tableOptions[0]);
    }
  }, [formula, table, tableOptions]);

  const activeRows = formulaPoints?.[table]?.rows || [];

  const visibleRows = activeRows.filter((row) => {
    return `${row.number} ${row.name}`.toLowerCase().includes(search.toLowerCase());
  });

  function getDriverForRow(row) {
    return (
      drivers.find(
        (driver) =>
          driver.formula === formula &&
          String(driver.number) === String(row.number),
      ) || {
        number: row.number,
        name: row.name,
        formula,
        grade: "White",
        discord: "Unknown",
        titles: [],
      }
    );
  }

  return (
    <section className="card pad points-card">
      <div className="points-page-top">
        <SectionTitle
          title="Points Charts"
          sub="Live standings from the OSCA points sheets."
        />

        <div className="points-count-pill">
          <strong>{visibleRows.length}</strong>
          <span>drivers</span>
        </div>
      </div>

      <div className="filters-simple filters-compact">
        <div className="search-box">
          <label>Search</label>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Driver number or name"
          />
        </div>

        <ToggleBlock
          label="Formula"
          options={["F2", "F1", "Saloons"]}
          value={formula}
          onChange={setFormula}
        />

        <ToggleBlock
          label="Table"
          options={tableOptions.length ? tableOptions : ["National"]}
          value={table}
          onChange={setTable}
        />
      </div>

      <p className="context-line">
        Showing {formula} · {formulaPoints?.[table]?.label || table}
      </p>

      <div className="table-wrap points-table-wrap">
        <table className="points-table">
          <thead>
            <tr>
              <th className="col-pos">Pos</th>
              <th className="col-number">No.</th>
              <th>Name</th>
              <th className="col-grade">Grade</th>
              <th className="col-numeric">Points</th>
              <th className="col-numeric">Average</th>
              <th className="col-numeric">Apps</th>
              <th className="col-action">Profile</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const driver = getDriverForRow(row);
              const podiumClass = getPodiumClass(row.pos);

              return (
                <tr
                  className={podiumClass}
                  key={`${formula}-${table}-${row.pos}-${row.number}`}
                >
                  <td className="col-pos">
                    <span className="rank">{row.pos}</span>
                  </td>
                  <td className="col-number">{row.number}</td>
                  <td className="driver-name-cell">{row.name}</td>
                  <td className="col-grade">
                    <GradeBadge grade={driver.grade} />
                  </td>
                  <td className="col-numeric">
                    <strong>{row.points}</strong>
                  </td>
                  <td className="col-numeric">{formatNumber(row.average)}</td>
                  <td className="col-numeric">{formatNumber(row.apps)}</td>
                  <td className="col-action">
                    <button
                      className="btn profile-btn"
                      onClick={() =>
                        openProfile({
                          ...driver,
                          number: row.number,
                          name: row.name,
                          formula,
                        })
                      }
                    >
                      Profile
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ResultsPage({ results, drivers, openProfile }) {
  const [selectedResult, setSelectedResult] = useState(null);
  const [historyState, setHistoryState] = useState({
    loading: false,
    error: "",
    data: null,
  });

  async function openResult(result) {
    setSelectedResult(result);
    setHistoryState({
      loading: true,
      error: "",
      data: null,
    });

    try {
      const params = new URLSearchParams({
        formula: result.formula,
        startRow: String(result.historyStartRow),
        meetingId: String(result.meetingId || ""),
        date: String(result.date || ""),
      });

      const response = await fetch(`/api/results/history?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.error || "API returned ok=false");
      }

      setHistoryState({
        loading: false,
        error: "",
        data: data.result,
      });
    } catch (error) {
      setHistoryState({
        loading: false,
        error: error.message,
        data: null,
      });
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (selectedResult) {
    return (
      <FullResultPage
        result={selectedResult}
        historyState={historyState}
        drivers={drivers}
        openProfile={openProfile}
        onBack={() => {
          setSelectedResult(null);
          setHistoryState({ loading: false, error: "", data: null });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <section className="card pad">
      <SectionTitle
        title="Latest Results"
        sub="Compact archive cards from Archive_Index."
      />

      <div className="result-card-grid compact-results-grid">
        {results.slice(0, 18).map((result) => (
          <article className="result-summary-card compact-result-card" key={result.id}>
            <div className="result-card-banner">
              <span className={`formula-badge formula-${result.formula.toLowerCase()}`}>
                {result.formula}
              </span>
              <em>{result.date}</em>
            </div>

            <h3>{result.venue}</h3>

            <div className="tag-row compact-tag-row">
              {splitMeetingTags(result.meetingInfo).map((tag) => (
                <span className="tag-pill" key={tag}>
                  {tag}
                </span>
              ))}
            </div>

            <div className="result-spotlight">
              <div>
                <span>Final Winner</span>
                <strong>{result.finalWinner || "—"}</strong>
              </div>
              <div>
                <span>Top Scorer</span>
                <strong>{result.topScorer || "—"}</strong>
              </div>
            </div>

            <div className="result-card-footer">
              <span>{result.booked || "—"} booked</span>
              <span>{result.messers || 0} messers</span>
              <button className="btn blue" onClick={() => openResult(result)}>
                Open
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FullResultPage({ result, historyState, drivers, openProfile, onBack }) {
  const history = historyState.data;
  const races = history?.races || {};
  const simplePoints = history?.points || [];
  const pointsBreakdown = history?.pointsBreakdown || [];

  const hasChamp = pointsBreakdown.some((row) => Number(row.champ) > 0);
  const hasBonus = pointsBreakdown.some((row) => Number(row.bonus) > 0);
  const hasGn = pointsBreakdown.some((row) => Number(row.gn) > 0);

  function getDriverForBreakdownRow(row) {
    return (
      drivers.find(
        (driver) =>
          driver.formula === result.formula &&
          String(driver.number) === String(row.number),
      ) || {
        number: row.number,
        name: row.name,
        formula: result.formula,
        grade: row.grade || "White",
        discord: "Unknown",
        titles: [],
      }
    );
  }

  return (
    <>
      <section className="result-hero">
        <div className="card result-title-card compact-result-title">
          <button className="btn" onClick={onBack}>
            ← Latest results
          </button>

          <div className="result-title-content">
            <p className="eyebrow">Full meeting result</p>
            <h2>
              {result.formula} · {result.venue}
            </h2>
            <p>
              {result.date} · {result.meetingInfo || "National Points"}
            </p>

            <div className="tag-row">
              {splitMeetingTags(result.meetingInfo).map((tag) => (
                <span className="tag-pill" key={tag}>
                  {tag}
                </span>
              ))}
              <span className="tag-pill">{result.booked} booked</span>
              <span className="tag-pill">{result.messers || 0} messers</span>
            </div>
          </div>
        </div>

        <div className="card winner-grid compact-winner-grid">
          <WinnerCard label="Final Winner" value={result.finalWinner || "—"} sub="Archive_Index" />
          <WinnerCard label="Top Scorer" value={result.topScorer || "—"} sub="Archive_Index" />
          <WinnerCard label="Booked" value={result.booked || "—"} sub="Archive_Index" />
          <WinnerCard label="Messers" value={result.messers || 0} sub="Archive_Index" />
        </div>
      </section>

      <section className="card pad page-gap">
        <SectionTitle title="Race Results" />

        {historyState.loading && <p className="context-line">Loading ResultsHistory block…</p>}
        {historyState.error && <p className="context-line">Could not load result: {historyState.error}</p>}

        {!historyState.loading && !historyState.error && Object.keys(races).length > 0 && (
          <RaceResultsBoard races={races} />
        )}

        {!historyState.loading && !historyState.error && Object.keys(races).length === 0 && (
          <p className="context-line">No race lines found in this ResultsHistory block.</p>
        )}
      </section>

      <section className="card pad page-gap">
        <div className="points-page-top">
          <SectionTitle
            title="Meeting Points Breakdown"
            sub="Structured rows from MeetingPointsBreakdown."
          />

          <div className="points-count-pill">
            <strong>{pointsBreakdown.length || simplePoints.length}</strong>
            <span>drivers</span>
          </div>
        </div>

        {pointsBreakdown.length > 0 ? (
          <div className="table-wrap meeting-points-table">
            <table>
              <thead>
                <tr>
                  <th className="col-number">No.</th>
                  <th>Name</th>
                  <th className="col-grade">Grade</th>
                  <th className="col-numeric">Heat</th>
                  <th className="col-numeric">Final</th>
                  {hasGn && <th className="col-numeric">{result.formula === "Saloons" ? "AC" : "GN"}</th>}
                  {hasChamp && <th className="col-numeric">Champ</th>}
                  {hasBonus && <th className="col-numeric">Bonus</th>}
                  <th className="col-numeric">Total</th>
                  <th className="col-action">Profile</th>
                </tr>
              </thead>
              <tbody>
                {pointsBreakdown.map((row, index) => {
                  const driver = getDriverForBreakdownRow(row);
                  const podiumClass = index < 3 ? getPodiumClass(index + 1) : "";

                  return (
                    <tr key={`${row.number}-${index}`} className={podiumClass}>
                      <td className="col-number">{row.number}</td>
                      <td className="driver-name-cell">{row.name || driver.name || "—"}</td>
                      <td className="col-grade">
                        <GradeBadge grade={row.grade || driver.grade} />
                      </td>
                      <td className="col-numeric">{row.heat}</td>
                      <td className="col-numeric">{row.final}</td>
                      {hasGn && <td className="col-numeric">{row.gn}</td>}
                      {hasChamp && <td className="col-numeric">{row.champ}</td>}
                      {hasBonus && <td className="col-numeric">{row.bonus}</td>}
                      <td className="col-numeric">
                        <strong>{row.total}</strong>
                      </td>
                      <td className="col-action">
                        <button
                          className="btn profile-btn"
                          onClick={() =>
                            openProfile({
                              ...driver,
                              number: row.number,
                              name: row.name || driver.name,
                              grade: row.grade || driver.grade,
                              formula: result.formula,
                            })
                          }
                        >
                          Profile
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : simplePoints.length > 0 ? (
          <div className="table-wrap meeting-points-table">
            <table>
              <thead>
                <tr>
                  <th>Driver</th>
                  <th className="col-numeric">Points</th>
                </tr>
              </thead>
              <tbody>
                {simplePoints.map((row, index) => (
                  <tr key={`${row.driver}-${index}`}>
                    <td>{row.driver}</td>
                    <td className="col-numeric">
                      <strong>{row.points}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="context-line">No meeting points block found for this result.</p>
        )}
      </section>
    </>
  );
}

function DriversPage({ drivers, openProfile }) {
  const [formula, setFormula] = useState("All");
  const [grade, setGrade] = useState("All");
  const [search, setSearch] = useState("");

  const visibleDrivers = drivers.filter((driver) => {
    const matchesFormula = formula === "All" || driver.formula === formula;
    const matchesGrade = grade === "All" || normaliseGradeName(driver.grade) === grade;
    const matchesSearch = `${driver.number} ${driver.name}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFormula && matchesGrade && matchesSearch;
  });

  return (
    <section className="card pad">
      <SectionTitle title="Driver List" sub={`${visibleDrivers.length} live drivers shown`} />

      <div className="filters-simple drivers-filter filters-compact">
        <div className="search-box">
          <label>Search</label>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Driver number or name"
          />
        </div>

        <ToggleBlock
          label="Formula"
          options={["All", "Saloons", "F2", "F1"]}
          value={formula}
          onChange={setFormula}
        />

        <ToggleBlock
          label="Grade"
          options={["All", "White", "Yellow", "Blue", "Red", "Superstar"]}
          value={grade}
          onChange={setGrade}
        />
      </div>

      <div className="driver-list">
        {visibleDrivers.map((driver) => (
          <div className="driver-row" key={`${driver.formula}-${driver.number}`}>
            <div className="driver-row-main">
              <strong>
                {driver.number} · {driver.name}
              </strong>

              <span className="driver-row-meta">
                <span>{driver.formula}</span>
                <span>·</span>
                <GradeBadge grade={driver.grade} showFull />
                <span>·</span>
                <span>{driver.discord}</span>
                {driver.booked && (
                  <>
                    <span>·</span>
                    <span>Booked</span>
                  </>
                )}
              </span>
            </div>

            <button className="btn profile-btn" onClick={() => openProfile(driver)}>
              Profile
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function DownloadsPage() {
  const [type, setType] = useState("All");
  const [search, setSearch] = useState("");

  const visibleDownloads = downloads.filter((download) => {
    const matchesType = type === "All" || download.type === type;
    const matchesSearch = `${download.name} ${download.formula} ${download.surface}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesType && matchesSearch;
  });

  return (
    <section className="card pad">
      <SectionTitle title="Downloads" />

      <div className="filters-simple downloads-filter filters-compact">
        <div className="search-box">
          <label>Search</label>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Track, mod or guide"
          />
        </div>

        <ToggleBlock
          label="Type"
          options={["All", "Track", "Mod", "Guide"]}
          value={type}
          onChange={setType}
        />
      </div>

      <div className="download-list">
        {visibleDownloads.map((download) => (
          <div className="download-row" key={download.name}>
            <div>
              <strong>{download.name}</strong>
              <span>
                {download.type} · {download.formula} · {download.surface} ·{" "}
                {download.version}
              </span>
            </div>
            <button className="btn">Download</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function AdminPage() {
  const [section, setSection] = useState("Race Control");

  const actionsBySection = {
    "Race Control": ["Server Open", "Server Closed", "Post Next Race", "Post Race Result", "Meeting Complete"],
    Bookings: ["Post Saloons Booking", "Post F2 Booking", "Post F1 Booking"],
    Results: ["Archive Results", "Rearchive Meeting", "Post Results"],
    Points: ["Rebuild Points", "Rebuild Stats", "Take Grade Snapshot"],
    Members: ["Sync Members", "Check Missing Discord IDs"],
    Messers: ["Sync Messer Roles", "Open Messer Records", "Export Review List"],
    Downloads: ["Add Download", "Check Broken Links"],
    "Data Health": ["Run Health Check", "Check Duplicate Numbers"],
  };

  return (
    <>
      <section className="card pad">
        <SectionTitle title="Admin Sections" />

        <div className="admin-tabs">
          {Object.keys(actionsBySection).map((item) => (
            <button
              key={item}
              className={section === item ? "active" : ""}
              onClick={() => setSection(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="card pad page-gap">
        <SectionTitle title={section} />

        {section === "Messers" && <MesserTable />}

        <div className="admin-button-grid">
          {actionsBySection[section].map((action) => (
            <button className="btn" key={action}>
              {action}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function MesserTable() {
  return (
    <div className="table-wrap admin-table">
      <table>
        <thead>
          <tr>
            <th>Driver</th>
            <th>Name</th>
            <th>Points</th>
            <th>Status</th>
            <th>Ban Through</th>
          </tr>
        </thead>
        <tbody>
          {messerRecords.map((record) => (
            <tr key={record.number}>
              <td>{record.number}</td>
              <td>{record.name}</td>
              <td>{record.points}</td>
              <td>{record.status}</td>
              <td>{record.through}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfileDrawer({ driver, pointsData, onClose }) {
  const [selectedFormula, setSelectedFormula] = useState(driver?.formula || "F2");

  useEffect(() => {
    if (driver?.formula) {
      setSelectedFormula(driver.formula);
    }
  }, [driver?.formula]);

  if (!driver) {
    return <aside className="profile-drawer"></aside>;
  }

  const profile = buildDriverProfile(driver, pointsData);
  const currentFormula =
    profile.formulas.find((item) => item.formula === selectedFormula) ||
    profile.formulas[1];

  const currentTitles = profile.titles || [];
  const historicalTitles = profile.historicalTitles || [];
  const selectedGrade = currentFormula?.currentGrade || profile.grade || "White";

  return (
    <aside className="profile-drawer open">
      <div className="profile-clean-header">
        <div className="profile-number-block">
          <span>#{profile.number}</span>
        </div>

        <div className="profile-title-block">
          <p>OSCA Driver Profile</p>
          <h3>{profile.name}</h3>
          <div className="profile-meta-line">
            <GradeBadge grade={selectedGrade} showFull />
            <span>{selectedFormula}</span>
            <span>{profile.discord}</span>
          </div>
        </div>

        <button className="profile-close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="profile-body">
        {currentTitles.length > 0 && (
          <div className="profile-title-strip">
            {currentTitles.map((title) => (
              <span className="title-chip" key={title}>
                {title}
              </span>
            ))}
          </div>
        )}

        <div className="profile-summary-grid">
          <ProfileSummary label="Total Points" value={profile.combined.points || "—"} />
          <ProfileSummary label="Apps" value={profile.combined.appearances || "—"} />
          <ProfileSummary label="Final Wins" value="—" />
          <ProfileSummary
            label="Status"
            value={String(profile.messerStatus || "").toLowerCase().includes("banned") ? "Banned" : "Clear"}
          />
        </div>

        <div className="profile-tabs">
          {profile.formulas.map((item) => (
            <button
              key={item.formula}
              className={selectedFormula === item.formula ? "active" : ""}
              onClick={() => setSelectedFormula(item.formula)}
            >
              {item.formula}
            </button>
          ))}
        </div>

        <div className="profile-detail-card compact-profile-card">
          <div className={`profile-detail-heading ${currentFormula.colourClass}`}>
            <h4>{currentFormula.formula}</h4>
            <GradeLabel
              formula={currentFormula.formula}
              grade={currentFormula.currentGrade}
              size="profile-large"
              className="profile-grade-label"
            />
          </div>

          <div className="profile-section-grid">
            <ProfileSection
              title="Standings"
              rows={[
                ["National", currentFormula.nationalPoints || "—"],
                ["Position", currentFormula.nationalPosition],
                ["Apps", currentFormula.appearances || "—"],
                ["Average", currentFormula.average],
                [currentFormula.worldLabel, currentFormula.worldPoints || "—"],
                ["WoS", currentFormula.wosPoints || "—"],
                [currentFormula.extraLabel, currentFormula.extraPoints || "—"],
              ]}
            />

            <ProfileSection
              title="Performance"
              rows={[
                ["Best Meeting", currentFormula.bestMeeting || "—"],
                ["Worst Meeting", currentFormula.worstMeeting || "—"],
                ["Best Finish", currentFormula.bestFinish],
              ]}
            />

            <ProfileSection
              title="Wins"
              rows={[
                ["Heats", currentFormula.heatWins || "—"],
                ["Finals", currentFormula.finalWins || "—"],
                [currentFormula.gnLabel, currentFormula.gnWins || "—"],
              ]}
            />
          </div>
        </div>

        <div className="profile-lower-grid compact-profile-lower">
          <div className="profile-small-panel">
            <h5>Status</h5>
            <p className="muted-text">{profile.messerStatus || "No active bans or messers"}</p>
            <InfoRow label="Discord" value={profile.discord || "Unknown"} />
            <InfoRow label="Booked" value={profile.booked ? "Yes" : "No"} />
          </div>

          <div className="profile-small-panel">
            <h5>Titles</h5>

            <div className="profile-title-mini">
              <span>Current</span>
              {currentTitles.length > 0 ? (
                <div className="profile-chip-row">
                  {currentTitles.map((title) => (
                    <span className="title-chip" key={title}>
                      {title}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="muted-text">None</p>
              )}
            </div>

            <div className="profile-title-mini">
              <span>Historical</span>
              {historicalTitles.length > 0 ? (
                <div className="profile-chip-row">
                  {historicalTitles.map((title) => (
                    <span className="title-chip" key={title}>
                      {title}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="muted-text">None</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function ProfileSummary({ label, value }) {
  return (
    <div className="profile-summary-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ProfileSection({ title, rows }) {
  return (
    <div className="profile-section">
      <h5>{title}</h5>
      <div className="profile-row-list">
        {rows.map(([label, value]) => (
          <div className="profile-data-row" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function RaceResultsBoard({ races }) {
  return (
    <div className="race-results-board">
      {Object.entries(races).map(([raceName, raceDrivers]) => (
        <RaceResultLine key={raceName} raceName={raceName} drivers={raceDrivers} />
      ))}
    </div>
  );
}

function RaceResultLine({ raceName, drivers }) {
  const isFinal = /final|champ/i.test(raceName) && !/gn|allcomers/i.test(raceName);
  const displayName = raceName === "Final" ? "A Final" : raceName;
  const podiumLabels = ["1st", "2nd", "3rd"];

  return (
    <div className={`race-result-row ${isFinal ? "feature-race" : ""}`}>
      <div className="race-result-label">{displayName}</div>

      <div className="race-result-list">
        {drivers.map((driver, index) => {
          const isPodium = isFinal && index < 3;

          return (
            <span
              className={`race-result-driver ${
                isPodium ? `podium-driver podium-${index + 1}` : ""
              }`}
              key={`${raceName}-${driver}-${index}`}
            >
              {isPodium && <span className="race-position-label">{podiumLabels[index]}</span>}
              <span>{driver}</span>
              {index < drivers.length - 1 && <span className="race-comma">,</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({ accent, label, value, sub }) {
  return (
    <div className={`card stat accent-${accent}`}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      <div className="sub">{sub}</div>
    </div>
  );
}

function WinnerCard({ label, value, sub }) {
  return (
    <div className="winner-card">
      <div className="label">{label}</div>
      <div className="winner-value">{value}</div>
      <div className="sub">{sub}</div>
    </div>
  );
}

function SectionTitle({ title, sub }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
    </div>
  );
}

function ToggleBlock({ label, options, value, onChange }) {
  return (
    <div className="toggle-block">
      <div className="toggle-label">{label}</div>
      <div className="toggle-row">
        {options.map((option) => (
          <button
            key={option}
            className={`toggle-btn ${option === value ? "active" : ""}`}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}