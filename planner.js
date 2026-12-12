const PLANNER_API_URL = "https://api.oq-134b.site/validate-inputs";

const CITY_ITEMS = {
  Tokyo: [
    "Really comfortable walking shoes, as you'll be walking A LOT", 
    "A coin purse for the yen you'll be using and accumulating", 
    "A small portable fan for the summer, and nice warm layers for the winter", 
    "A small backpack to carry around", 
    "A portable charger",
    "A reusable bag to carry items you purchase",
    "A small notebook, if you want to collect the stamps that are located at different train stations or other popular attractions"
  ], 
  Amsterdam: [
    "Shoes that are okay to walk on cobblestone and long distances", 
    "A plug adapter for European outlets(!)", 
    "Layers for the changing weather",
    "A bag that's not too loose or low hanging",
    "A portable charger",
    "Patience, because bikers will be everywhere"
  ], 
  Seoul: [
    "An umbrella for unexpected rainfall",
    "Comfortable walking shoes",
    "A portable charger",
    "A reusable bag to carry any items you purchase",
    "A small portable fan for the summer", 
  ]
};

const form = document.querySelector("#planner-form");
const citySelect = document.querySelector("#planner-city");
const daysInput = document.querySelector("#planner-days");
const submitButton = form.querySelector('button[type="submit"]');
const statusMessage = document.querySelector("#planner-status");
const formView = document.querySelector("#planner-form-view");
const resultView = document.querySelector("#planner-result-view");
const resultHeading = document.querySelector("#planner-result-heading");
const summary = document.querySelector("#planner-summary");
const packingList = document.querySelector("#planner-list");
const backButton = document.querySelector("#planner-back");

let isSending = false;

function isValidTrip(city, days) {
  return Object.hasOwn(CITY_ITEMS, city) && Number.isInteger(days) && days >= 1 && days <= 30;
}

function plural(count, word) {
  if (count === 1) {
    return count + " " + word;
  } 
return count + " " + word + "s";
}

function buildPackingList(city, days) {
  const items = [];
  const outfits = Math.min(days, 7);

  if (days > 7) {
    items.push(plural(outfits, "outfit") + " (plan to do laundry at least once)");
  } else {
    items.push(plural(outfits, "outfit"));
  }
  items.push(plural(outfits, "pair") + " of socks and underwear");
  items.push("2 pairs of pajamas");
  items.push("Toiletries and any medicine you need (make sure to check you can take it into the country first!)");
  items.push("Phone charger");
  if (days >= 5) {
    items.push("A small bag for dirty clothes");
  }

  for (const item of CITY_ITEMS[city]) {
    items.push(item);
  }
  return items;
}

function showFormView() {
  resultView.hidden = true;
  formView.hidden = false;
  document.title = "Packing Planner | Luisa Lubbers Gonzalez";
}

function showResultView(city, days, moveFocus) {
  summary.textContent = "Packing list for " + plural(days, "day") + " in " + city + ":";

  packingList.textContent = "";
  for (const item of buildPackingList(city, days)) {
    const listItems = document.createElement("li");
    listItems.textContent = item;
    packingList.appendChild(listItems);
  }

  formView.hidden = true;
  resultView.hidden = false;
  document.title = "Packing list for " + city + " | Luisa Lubbers Gonzalez";

  if (moveFocus) {
    resultHeading.focus();
  }
}

function showViewFromURL(moveFocus) {
  const params = new URLSearchParams(window.location.search);

  if (params.has("city") || params.has("days")) {
    const city = params.get("city");
    const days = Number(params.get("days"));

    if (isValidTrip(city, days)) {
      citySelect.value = city;
      daysInput.value = days;
      statusMessage.textContent = "";
      showResultView(city, days, moveFocus);
      return;
    }
    statusMessage.textContent = "That link didn't have a trip I recognize, so here's a fresh planner.";
  }
  showFormView();
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (isSending) {
    return;
  }

  const city = citySelect.value;
  const days = Number(daysInput.value);

  if (!isValidTrip(city, days)) {
    statusMessage.textContent = "Please choose a city and enter a whole number of days from 1 to 30.";
    return;
  }

  isSending = true;
  submitButton.textContent = "Making your list...";
  statusMessage.textContent = "Checking your trip details...";

  try {
    const response = await fetch(PLANNER_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ inputs: { city: city, days: days } }),
            signal: AbortSignal.timeout(8000)
        });

    if (!response.ok) {
      let serveError = "";
      try {
        const errorData = await reponse.json();
        if (typeof errorData?.error === "string") {
                    serverError = errorData.error;
                }
            } catch (parseError) {
                // The error response wasn't JSON, so just use the status below
            }
            throw new Error(serverError || "Request failed with status " + response.status);
        }

        const data = await response.json();
        const returnedCity = data?.inputs?.city;
        const returnedDays = data?.inputs?.days;

        if (!isValidTrip(returnedCity, returnedDays)) {
            throw new Error("The response was missing the trip details");
        }

        statusMessage.textContent = "";
        const params = new URLSearchParams({ city: returnedCity, days: returnedDays });
        history.pushState(null, "", "?" + params.toString());
        showResultView(returnedCity, returnedDays, true);
    } catch (error) {
        console.error(error);
        statusMessage.textContent = "Sorry, your packing list couldn't be made. Check your connection and try again.";
    } finally {
        isSending = false;
        submitButton.textContent = "Make my packing list";
    }
});

backButton.addEventListener("click", function () {
    history.pushState(null, "", window.location.pathname);
    showFormView();
    citySelect.focus();
});

window.addEventListener("popstate", function () {
    showViewFromURL(true);
});

showViewFromURL(false);