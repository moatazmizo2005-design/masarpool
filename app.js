const DRIVERS = [
  {
    id: "d1",
    name: "Ahmed El-Sayed",
    faculty: "Computer Science",
    verified: true,
    car: "Toyota Corolla - Blue",
    plate: "ABC-1234",
    completedTrips: 45,
    rating: 4.8,
    reviews: [
      { author: "Sara Ahmed", rating: 5, comment: "Very responsible and friendly!" },
      { author: "Karim Hassan", rating: 4, comment: "On time and safe driver." },
      { author: "Nada Ali", rating: 5, comment: "Smooth commute every morning." }
    ]
  },
  {
    id: "d2",
    name: "Omar Hassan",
    faculty: "Business Informatics",
    verified: true,
    car: "Hyundai Elantra - Silver",
    plate: "DEF-5678",
    completedTrips: 62,
    rating: 4.9,
    reviews: [
      { author: "Salma Tarek", rating: 5, comment: "Always punctual at the pickup spot." },
      { author: "Youssef Adel", rating: 5, comment: "Clean car and fair gas split." }
    ]
  },
  {
    id: "d3",
    name: "Ahmed Ali",
    faculty: "Mechatronics Engineering",
    verified: true,
    car: "Kia Cerato - White",
    plate: "GHI-9012",
    completedTrips: 28,
    rating: 4.5,
    reviews: [
      { author: "Mariam Nabil", rating: 4, comment: "Good route and friendly attitude." }
    ]
  }
];

const RIDES = [
  {
    id: "r1",
    driverId: "d1",
    driverName: "Ahmed El-Sayed",
    faculty: "Computer Science",
    pickup: "Maadi",
    destination: "Main Gate",
    departure: "08:00 AM",
    seatsAvailable: 3,
    gasSplitEgp: 55
  },
  {
    id: "r2",
    driverId: "d2",
    driverName: "Omar Hassan",
    faculty: "Business Informatics",
    pickup: "Zamalek",
    destination: "Main Gate",
    departure: "08:15 AM",
    seatsAvailable: 2,
    gasSplitEgp: 60
  },
  {
    id: "r3",
    driverId: "d3",
    driverName: "Ahmed Ali",
    faculty: "Mechatronics Engineering",
    pickup: "Downtown",
    destination: "Engineering Gate",
    departure: "07:45 AM",
    seatsAvailable: 0,
    gasSplitEgp: 50
  },
  {
    id: "r4",
    driverId: "d1",
    driverName: "Ahmed El-Sayed",
    faculty: "Computer Science",
    pickup: "Maadi",
    destination: "North Gate",
    departure: "09:30 AM",
    seatsAvailable: 2,
    gasSplitEgp: 75
  },
  {
    id: "r5",
    driverId: "d2",
    driverName: "Omar Hassan",
    faculty: "Business Informatics",
    pickup: "Nasr City",
    destination: "Main Gate",
    departure: "08:30 AM",
    seatsAvailable: 1,
    gasSplitEgp: 45
  }
];

let egpRates = null;

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getAverageRating(driver) {
  if (driver.reviews.length === 0) {
    return driver.rating.toFixed(1);
  }
  let total = 0;
  for (const item of driver.reviews) {
    total += Number(item.rating);
  }
  return (total / driver.reviews.length).toFixed(1);
}

function formatConvertedPrice(egpAmount, currency) {
  if (!egpRates || !egpRates[currency]) {
    return "";
  }
  const converted = (egpAmount * egpRates[currency]).toFixed(2);
  return ` (~${converted} ${currency})`;
}

function renderRideCard(ride, currency) {
  const extraPrice = currency ? formatConvertedPrice(ride.gasSplitEgp, currency) : "";
  return `
    <article class="card">
      <h3>${escapeHtml(ride.driverName)}</h3>
      <p style="color: #3f544b; font-size: 0.9rem;">${escapeHtml(ride.faculty)}</p>
      <div class="ride-meta">
        <span><strong>Route:</strong> ${escapeHtml(ride.pickup)} → ${escapeHtml(ride.destination)}</span>
        <span><strong>Time:</strong> ${escapeHtml(ride.departure)}</span>
        <span><strong>Open Seats:</strong> ${ride.seatsAvailable}</span>
        <span class="price-badge">${ride.gasSplitEgp} EGP${extraPrice} / seat</span>
      </div>
      <div class="btn-row">
        <a class="btn-link" href="driver.html?driver=${encodeURIComponent(ride.driverId)}">View Driver</a>
      </div>
    </article>
  `;
}

async function fetchExchangeRates() {
  const rateBox = document.getElementById("exchangeRateBox");
  const url = "https://open.er-api.com/v6/latest/EGP";

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error("Rate fetch failed");
    }
    const data = await res.json();
    egpRates = data.rates;
    if (rateBox && egpRates) {
      rateBox.innerHTML = `
        <strong>Live Currency Rates (1 EGP):</strong><br />
        USD: ${egpRates.USD.toFixed(4)} • EUR: ${egpRates.EUR.toFixed(4)} • SAR: ${egpRates.SAR.toFixed(4)}
      `;
    }
  } catch (err) {
    if (rateBox) {
      rateBox.textContent = "Live exchange rates unavailable right now.";
    }
  }
}

function initHomePage() {
  const featuredContainer = document.getElementById("featuredRides");
  if (featuredContainer) {
    featuredContainer.innerHTML = RIDES.slice(0, 3)
      .map(function (ride) {
        return renderRideCard(ride, "");
      })
      .join("");
  }

  const quickForm = document.getElementById("homeQuickSearch");
  if (quickForm) {
    quickForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const pickup = document.getElementById("quickPickup").value;
      const gate = document.getElementById("quickGate").value;
      const params = new URLSearchParams();
      if (pickup) params.set("pickup", pickup);
      if (gate) params.set("gate", gate);
      const query = params.toString();
      window.location.href = query ? "search.html?" + query : "search.html";
    });
  }
}

async function initSearchPage() {
  const form = document.getElementById("filterForm");
  const pickupSelect = document.getElementById("pickupSelect");
  const gateSelect = document.getElementById("gateSelect");
  const maxPriceInput = document.getElementById("maxPriceInput");
  const currencySelect = document.getElementById("currencySelect");
  const openSeatsOnly = document.getElementById("openSeatsOnly");
  const priceError = document.getElementById("priceError");
  const ridesContainer = document.getElementById("ridesContainer");
  const rideCountText = document.getElementById("rideCountText");
  const clearBtn = document.getElementById("clearFiltersBtn");

  const params = new URLSearchParams(window.location.search);
  if (params.get("pickup")) pickupSelect.value = params.get("pickup");
  if (params.get("gate")) gateSelect.value = params.get("gate");

  function applyFilters() {
    priceError.hidden = true;
    priceError.textContent = "";

    const rawMax = maxPriceInput.value.trim();
    let maxPrice = null;

    if (rawMax !== "") {
      const parsed = Number(rawMax);
      if (Number.isNaN(parsed) || parsed <= 0) {
        priceError.textContent = "Please enter a price greater than 0";
        priceError.hidden = false;
        return;
      }
      maxPrice = parsed;
    }

    const pickupVal = pickupSelect.value;
    const gateVal = gateSelect.value;
    const onlyOpenSeats = openSeatsOnly.checked;
    const selectedCurrency = currencySelect.value;

    const filtered = RIDES.filter(function (ride) {
      if (pickupVal && ride.pickup !== pickupVal) return false;
      if (gateVal && ride.destination !== gateVal) return false;
      if (maxPrice !== null && ride.gasSplitEgp > maxPrice) return false;
      if (onlyOpenSeats && ride.seatsAvailable <= 0) return false;
      return true;
    });

    rideCountText.textContent = filtered.length + (filtered.length === 1 ? " ride found" : " rides found");

    if (filtered.length === 0) {
      ridesContainer.innerHTML = `
        <div class="empty-box" style="grid-column: 1 / -1;">
          No student rides found for this route
        </div>
      `;
      return;
    }

    ridesContainer.innerHTML = filtered
      .map(function (ride) {
        return renderRideCard(ride, selectedCurrency);
      })
      .join("");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    applyFilters();
  });

  currencySelect.addEventListener("change", function () {
    applyFilters();
  });

  clearBtn.addEventListener("click", function () {
    pickupSelect.value = "";
    gateSelect.value = "";
    maxPriceInput.value = "";
    openSeatsOnly.checked = false;
    priceError.hidden = true;
    applyFilters();
  });

  applyFilters();
  await fetchExchangeRates();
  applyFilters();
}

function initDriverPage() {
  const driverSelect = document.getElementById("driverSelect");
  const sortSelect = document.getElementById("sortDriversSelect");
  const lookupInput = document.getElementById("testDriverIdInput");
  const lookupBtn = document.getElementById("lookupDriverBtn");
  const profileCard = document.getElementById("driverProfileCard");
  const reviewsList = document.getElementById("reviewsList");
  const reviewCount = document.getElementById("reviewCount");
  const reviewForm = document.getElementById("reviewForm");
  const ratingInput = document.getElementById("ratingInput");
  const commentInput = document.getElementById("commentInput");
  const reviewFeedback = document.getElementById("reviewFeedback");
  const safetyForm = document.getElementById("safetyForm");
  const shareSafetyCheckbox = document.getElementById("shareSafetyCheckbox");
  const emergencyNoteInput = document.getElementById("emergencyNoteInput");
  const safetyStatus = document.getElementById("safetyStatus");

  let activeDriverId = new URLSearchParams(window.location.search).get("driver") || DRIVERS[0].id;

  function getSortedDrivers() {
    const mode = sortSelect.value;
    const list = DRIVERS.slice();
    if (mode === "rating") {
      list.sort(function (a, b) {
        return Number(getAverageRating(b)) - Number(getAverageRating(a));
      });
    } else if (mode === "trips") {
      list.sort(function (a, b) {
        return b.completedTrips - a.completedTrips;
      });
    }
    return list;
  }

  function populateDriverDropdown() {
    const ordered = getSortedDrivers();
    driverSelect.innerHTML = ordered
      .map(function (d) {
        return `<option value="${escapeHtml(d.id)}">${escapeHtml(d.name)} (${getAverageRating(d)} stars, ${d.completedTrips} trips)</option>`;
      })
      .join("");

    if (DRIVERS.some(function (d) { return d.id === activeDriverId; })) {
      driverSelect.value = activeDriverId;
    }
  }

  function showNotFound() {
    profileCard.innerHTML = `<div class="empty-box">Driver profile not found</div>`;
    reviewsList.innerHTML = "";
    reviewCount.textContent = "0";
  }

  function renderSelectedDriver() {
    const driver = DRIVERS.find(function (d) {
      return d.id === activeDriverId;
    });

    if (!driver) {
      showNotFound();
      return;
    }

    const avg = getAverageRating(driver);
    profileCard.innerHTML = `
      <div class="driver-header-row">
        <div>
          <h2>
            ${escapeHtml(driver.name)}
            ${driver.verified ? '<span class="verified-badge">Verified Student</span>' : ""}
          </h2>
          <p style="color: #3f544b; margin-top: 0.25rem;">${escapeHtml(driver.faculty)}</p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 1.3rem; font-weight: 800; color: #0e6648;">${avg} / 5.0</div>
          <div style="color: #3f544b; font-size: 0.88rem;">${driver.completedTrips} Completed Trips</div>
        </div>
      </div>
      <div class="ride-meta" style="margin-top: 1rem;">
        <span><strong>Vehicle:</strong> ${escapeHtml(driver.car)}</span>
        <span><strong>Plate:</strong> ${escapeHtml(driver.plate)}</span>
      </div>
    `;

    reviewCount.textContent = String(driver.reviews.length);
    if (driver.reviews.length === 0) {
      reviewsList.innerHTML = `<p style="color: #3f544b;">No reviews yet for this driver.</p>`;
      return;
    }

    reviewsList.innerHTML = driver.reviews
      .map(function (rev) {
        return `
          <div class="review-item">
            <strong>${escapeHtml(rev.author)}</strong> • <span class="price-badge">${rev.rating} / 5 Stars</span>
            <p style="margin-top: 0.25rem;">${escapeHtml(rev.comment)}</p>
          </div>
        `;
      })
      .join("");
  }

  function showReviewMessage(msg, isError) {
    reviewFeedback.textContent = msg;
    reviewFeedback.className = isError ? "alert-error" : "alert-ok";
    reviewFeedback.hidden = false;
  }

  driverSelect.addEventListener("change", function () {
    activeDriverId = driverSelect.value;
    reviewFeedback.hidden = true;
    renderSelectedDriver();
  });

  sortSelect.addEventListener("change", function () {
    populateDriverDropdown();
    renderSelectedDriver();
  });

  lookupBtn.addEventListener("click", function () {
    const queryId = lookupInput.value.trim().toLowerCase();
    const match = DRIVERS.find(function (d) {
      return d.id.toLowerCase() === queryId;
    });

    if (!match) {
      activeDriverId = "";
      showNotFound();
      return;
    }

    activeDriverId = match.id;
    populateDriverDropdown();
    renderSelectedDriver();
  });

  reviewForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const driver = DRIVERS.find(function (d) {
      return d.id === activeDriverId;
    });

    if (!driver) {
      showReviewMessage("Driver profile not found", true);
      return;
    }

    const rawRating = ratingInput.value.trim();
    const comment = commentInput.value.trim();

    if (rawRating === "" || comment === "") {
      showReviewMessage("Please select a star rating and enter a short comment", true);
      return;
    }

    const ratingNum = Number(rawRating);
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      showReviewMessage("Rating must be between 1 and 5 stars", true);
      return;
    }

    driver.reviews.unshift({
      author: "Campus Rider",
      rating: ratingNum,
      comment: comment
    });

    ratingInput.value = "";
    commentInput.value = "";
    showReviewMessage("Review added to driver profile.", false);
    populateDriverDropdown();
    renderSelectedDriver();
  });

  safetyForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const enabled = shareSafetyCheckbox.checked;
    const note = emergencyNoteInput.value.trim();
    safetyStatus.className = "alert-ok";
    safetyStatus.hidden = false;
    safetyStatus.textContent = enabled
      ? "Safety check active" + (note ? ": " + note : ".")
      : "Safety check saved.";
  });

  populateDriverDropdown();
  renderSelectedDriver();
}

document.addEventListener("DOMContentLoaded", function () {
  const page = document.body.dataset.page;
  if (page === "home") initHomePage();
  if (page === "search") initSearchPage();
  if (page === "driver") initDriverPage();
});