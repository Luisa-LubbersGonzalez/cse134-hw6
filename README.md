Live site: https://luisa-lubbersgonzalez.github.io/cse134-hw6/

Travels collection: https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/

Weather component (Part 3): https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/japan/

Packing Planner (extra credit): https://luisa-lubbersgonzalez.github.io/cse134-hw6/planner/

## Build and Preview

I tested this with Node v26.13.1 and Eleventy 3.1.8.

```
npm install                  # installs dependencies from package-lock.json
npx @11ty/eleventy           # builds the site
npx @11ty/eleventy --serve   # builds and previews at http://localhost:8080/cse134-hw6/
```

The generated site goes into the `_site/` folder. The site is hosted on GitHub Pages. On every push to `main`, the workflow in `.github/workflows/deploy.yml` runs `npm ci` and `npx @11ty/eleventy`, then publishes only `_site/`. Since GitHub Pages serves the site from the `/cse134-hw6/` folder, `eleventy.config.js` sets `pathPrefix: "/cse134-hw6/"` and uses Eleventy's `HtmlBasePlugin` to add that folder to every link and image path when it builds. My templates just use paths like `/style.css`. To move the site to a host that serves from the root, I would change `pathPrefix` to `"/"`, rebuild, and upload the contents of `_site/`.

## Rebuild Checks

**Part 1 – Shared layout:** The navigation is in `_includes/header.html` and the footer is in `_includes/footer.html`. Both are pulled into every page by `_includes/layouts/base.html`, which also has the `<head>`, the stylesheet, and the theme script. If I edit the header or footer and rebuild, the change shows up on all of these pages:

https://luisa-lubbersgonzalez.github.io/cse134-hw6/

https://luisa-lubbersgonzalez.github.io/cse134-hw6/about-me.html

https://luisa-lubbersgonzalez.github.io/cse134-hw6/contact-me.html

https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/

https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/japan/

**Part 2 – Collection:** Each trip is its own Markdown file in `travels/` with front matter (`title`, `summary`, `date`, `dates`, image info, and the city's coordinates). `travels/travels.json` gives every trip the same layout (`_includes/layouts/trip.html`), the `trips` tag, and the URL `/travels/<file-name>/`. I started with Japan and The Netherlands, then added my third trip by creating only `travels/south-korea.md`. After rebuilding, it showed up on the index and got its own page:

Index: https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/

New detail page: https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/south-korea/

### Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

My portfolio is for anyone who is interested in learning a little more about me. I deal with a lot of new parents at the volleyball club I coach at, and I meet new people at work, so the site shares some facts about me, the things I do, what I work in, and where I've traveled. Some visitors can also use my trips as travel ideas if they like what I share. One task a visitor could have is reading about one of my trips wants to know what the weather is like in that city right now, so they can plan their own visit.

From the homepage (`/cse134-hw6/`), the visitor clicks Travels in the navigation. On the travels page, they pick a trip under "Favorite Trips", for example Japan (`/cse134-hw6/travels/japan/`). At the bottom of that page, under "Planning your own trip?", they see the current weather in Tokyo and a 5-day forecast. They can use the `Show °C / Show °F` button to switch units and the `Check again` button to reload the weather.

I'm the type of person who likes to plan ahead for trips, and I figured some visitors would want to do the same if they want to go to the places I've been. I put the weather card at the bottom of each trip page, right after my story about that trip, so it answers "what is it like there right now?" while someone is already reading about the place. It isn't on my homepage because it only makes sense next to a specific city.

**Files:**
- Shared layout: `_includes/layouts/base.html`, `_includes/header.html`, `_includes/footer.html`
- Page content: `index.html`, `about-me.html`, `contact-me.html`, and `my-travels.html` (the travels index, published at `/travels/`)
- Collection: `travels/*.md` (one file per trip), `travels/travels.json` (shared settings for every trip), and `_includes/layouts/trip.html` (the template for every trip page)
- Component: `weather-now.js`, with its styles in `style.css`

At build time, Eleventy turns my templates and Markdown files into plain HTML in `_site/`. It builds the travels index by looping over `collections.trips`, and it makes one page per trip at `/travels/<file-name>/`. Each trip page already has the trip's text, photo, and a `<weather-now>` element with that city's `city`, `latitude`, and `longitude` attributes filled in from the trip's front matter. It also copies `style.css`, my scripts, and `pictures/` into `_site/`.

In the browser, `weather-now.js` defines the `<weather-now>` element. When the page loads, the component builds the card and sends a GET request to the Open-Meteo API with that page's latitude and longitude. It checks `response.ok` and the type of every field it uses, then shows the temperature, the conditions, when the data was last updated (in the city's local time), and the 5-day forecast using `textContent`. When the visitor clicks Show °C, the page script changes the `units` attribute on the element. That runs `attributeChangedCallback`, which redraws all the temperatures from the data that already loaded without making another request. The choice is saved in `localStorage` as `hw6-weather-units`, so it stays the same after a reload and on the other trip pages.

### 2. Testing and Failure Recovery

I tested this on my deployed site at https://luisa-lubbersgonzalez.github.io/cse134-hw6/travels/japan/. When the request succeeded, while it was loading, the button said "Checking the weather", the status line said "Loading the current weather in Tokyo...", and the temperature faded because the card has `aria-busy="true"` during the request. Once it loaded, I saw 58°F and Partly cloudy, "Last updated 13:15 local time in Tokyo", the 5-day forecast, and the status "Weather loaded for Tokyo." Clicking Show °C switched every temperature right away, and the Network tab didn't show a new request. When I blocked `api.open-meteo.com` in DevTools and clicked "Check again", the status changed to "Sorry, couldn't load the weather. Check your connection and select Check again." The weather that was already showing stayed on the card, so the visitor doesn't lose what they had. When I unblocked the API and retried, I removed the block, clicked "Check again", and the weather loaded again without reloading the page. With JavaScript disabled, the navigation, the homepage, the travels index, and every trip page's text and photo still worked, and so did the "Back to all trips" link, since those are plain HTML made at build time. Where the weather card would be, the page showed "Turn on JavaScript to see the current weather in Tokyo." The Show °C button stayed hidden, so there wasn't a button on the page that did nothing. 

The code that handles this is `weather-now.js`, `loadWeather()`: the `try` checks `response.ok`, uses `typeof` and `Array.isArray` to make sure the data is the right shape, and has an 8 second timeout with `AbortSignal.timeout(8000)`. The `catch` shows the error message, and the `finally` puts the button back and removes `aria-busy` whether it worked or not. `weather-now.js`, `handleRefreshClick()`: uses `isLoading` so clicking "Check again" a bunch of times can't start more than one request. `_includes/layouts/trip.html`: the `<noscript>` message, and the `hidden` attribute on the `#units-toggle` button, which `weather-now.js` removes when it runs.

### 3. Technical Explanation – C. Progressive Enhancement

Progressive enhancement means starting with a basic version that works for everyone, then adding to it. For a website, that means solid HTML first, with CSS and JavaScript added on top for browsers that support them. Graceful degradation goes the other way: you build the full experience first, then go back and make sure it still works okay when something fails or isn't supported.

My site mostly uses progressive enhancement. Eleventy generates every page as complete HTML at build time, so all my pages, including every trip page, can be read and navigated without JavaScript. The weather card is added on top of that: the `<weather-now>` element is empty in the HTML until `weather-now.js` fills it in, and the Show °C button starts with the `hidden` attribute in `trip.html`, so visitors without JavaScript never see a button that doesn't work.

My site also shows some graceful degradation. If the weather request fails, the `catch` in `loadWeather()` keeps whatever weather was already showing and explains what happened, and the `<noscript>` message tells visitors without JavaScript why the card isn't there.

### 4. Respond to a Changed Requirement – A. The API Is Frequently Unavailable

If the Open-Meteo API was down a lot, a visitor would just see an empty card with an error message. To keep the page useful, I would show the last weather that loaded successfully, but labeled with when it was saved, for example "Showing weather saved at 10:45 AM on Dec 11. It may be out of date." That way visitors still get something, but they know it might not be current.

To do this, I would only need to change `weather-now.js`. After a successful load, I would save the data and the time it was saved in `localStorage`, with a different key for each city (like `hw6-weather-cache-Tokyo`), using `JSON.stringify` inside a `try/catch` block like my other storage code. In the `catch` part of `loadWeather()`, I would read that saved data. If it exists, is valid JSON with the right types, and is less than 6 hours old, it gets shown with the "saved at" message in the status line. If there isn't any saved data, or it's broken or too old, the card shows the error message it shows now.

The tradeoff is that visitors get useful information even when the API is having problems, but someone in a rush might miss the "saved at" message and think old weather is current. The code also gets more complicated. Picking how old is too old is a tradeoff too: if the limit is too long, visitors could see weather that's way out of date, and if it's too short, the saved data would hardly ever be there when the API fails.

To test it, I would load a trip page normally so the data gets saved, then block `api.open-meteo.com` in DevTools and click "Check again". The saved weather should show up with the "saved at" label. Then I would test with nothing saved (by clearing site data), with saved data older than 6 hours (by editing the saved time in DevTools -> Application -> Local Storage), and with a broken saved value like `banana`. All three should fall back to my normal error message. Last, I would unblock the API and check that live data replaces the saved data and the "saved at" label goes away.

### 5. Evaluate an AI Code Review

I gave the AI the page control part at the bottom of `weather-now.js` (`getSavedUnits()`, `saveUnits()`, `updateUnitsLabel()`, `applyUnits()`, and the click listener).

![AI code review of weather-now.js part 1](pictures/part1.png)
![AI code review of weather-now.js part 2](pictures/part2.png)
![AI code review of weather-now.js part 3](pictures/part3.png)
![AI code review of weather-now.js part 4](pictures/part4.png)

The AI said the code is already easy to maintain because each function has one job. For example, if I wanted to save the preference somewhere other than `localStorage`, I would only have to change `getSavedUnits()` and `saveUnits()`. Its suggested improvement was to replace the repeated strings `"fahrenheit"` and `"celsius"` with constants (`const FAHRENHEIT = "fahrenheit";` and `const CELSIUS = "celsius";`). That way a typo like `"celcius"` can't quietly break a comparison, since a misspelled string doesn't cause an error. It just never matches.

My repo supports this even more than the AI could see, because I only shared the bottom of the file. The same string is also used inside the `WeatherNow` class: `formatTemperature()` checks `this.getAttribute("units") === "celsius"` to decide how to show every temperature on the card and in the forecast. So the strings are repeated in more places than the AI listed. One thing that limits the suggestion is that the default unit also lives in my HTML, in `_includes/layouts/trip.html` as `units="fahrenheit"`. A JavaScript constant can't control that, so whoever changes it would still need to keep the template and the script matching. These values are only used inside the code and never shown to visitors (the button says "Show °F" or "Show °C"), so the real risk is a silent bug, not something the visitor reads.

I would adopt it with one change. I would define `FAHRENHEIT` and `CELSIUS` once at the top of `weather-now.js`, and use them in the class and in the page control code, not just the part the AI saw. Before making the change, I would run the AI's checks (no saved preference shows °F, the toggle switches to °C and the label changes to "Show °F", the choice stays after a refresh, and Local Storage only ever has `"fahrenheit"` or `"celsius"`). I would also check that the 5-day forecast switches units along with the current temperature, since the class code changes too, and set `hw6-weather-units` to `banana` in Local Storage to make sure it still falls back to °F.

## Extra Credit – Packing Planner

Deployed page: https://luisa-lubbersgonzalez.github.io/cse134-hw6/planner/

The packing planner lets a visitor pick one of the cities from my trips and how many days they'll be there, then shows a packing list without reloading the page. It has two views on one page in `planner.html`: the form view (`#planner-form-view`) and the result view (`#planner-result-view`).

In `planner.js`, `form.addEventListener("submit", async function (event) { ... })` calls `event.preventDefault()`, reads the city and number of days, and checks them with `isValidTrip()` (it has to be a city I have items for, and a whole number of days from 1 to 30). Then it changes the button to "Making your list..." and shows "Checking your trip details..." in the `role="status"` paragraph.

I pass the following to `fetch()`: `https://api.oq-134b.site/validate-inputs` for the URL, `"POST"` for the method, `{ "Content-Type": "application/json" }` for the headers, `JSON.stringify({ inputs: { city: city, days: days } })` in the body. An example would be `{"inputs":{"city":"Tokyo","days":5}}`. 

The handler checks `response.ok`. If the endpoint sends back a `400`, it reads the JSON `error` message. If it works, it reads `data.inputs.city` and `data.inputs.days` from the response, checks them again with `isValidTrip()`, and passes the values the endpoint returned to `showResultView()`. `buildPackingList()` uses the returned `days` to figure out how many outfits and pairs of socks to bring (up to 7, with a laundry note for longer trips) and adds items for that city, like an umbrella for Seoul. Every list item is added with `textContent`. If the request fails or takes longer than 8 seconds, the status says "Sorry, your packing list couldn't be made. Check your connection and try again." and the form stays filled in so the visitor can just submit again.

After a successful POST, `history.pushState()` adds the inputs to the address, for example `/cse134-hw6/planner/?city=Tokyo&days=5`. When the page loads, `showViewFromURL()` reads those values, checks them with `isValidTrip()`, and rebuilds the result view, so pasting the link into a new tab or refreshing shows the same list. It doesn't send another POST, since the assignment says to send the POST when the visitor submits the form. If the values in the URL aren't valid, it shows the form with a message instead. The `popstate` listener calls `showViewFromURL()` again, so Back and Forward switch between the form and the list. "Plan another trip" goes back to the form. I used `window.location.pathname` for these URLs so they work on both localhost and GitHub Pages.

Without `preventDefault()`: The browser would submit the form the normal way. My form has `action="/planner/"` and `method="get"`, so the page would reload with the inputs in the URL before `fetch()` could finish. The POST would most likely get cancelled when the page navigated away, and even if it finished, the old page and its code would already be gone, so the result would never show up. I only kept `action` and `method` on the form so it still does something harmless if JavaScript is off.

To test this, on my deployed site, I submitted a request for a trip to Tokyo for 5 days, and it sent a POST with the JSOn body `{"inputs": {"city":"Tokyo","days":5}}` and it showed the same list it generated without reloading the page. I pasted the same generated URL in another tab and refreshed the page, and still got the same original generated list. I went back and forth from the generated page and the initial planner page, and it still persisted. I even blocked the request for the page, and got the proper error message, and after I unblocked it and submitted again, it went back to the original list. 
