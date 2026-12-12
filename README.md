Live site: https://YOUR-SITE.netlify.app/
Travels collection: https://YOUR-SITE.netlify.app/travels/
Weather component (Part 3): https://YOUR-SITE.netlify.app/travels/japan/

## Build and Preview

Tested with Node `vXX.X.X` (run `node -v` and put your version here) and Eleventy 3.1.8.

    npm install                  # install dependencies from package-lock.json
    npx @11ty/eleventy           # build the site
    npx @11ty/eleventy --serve   # build and preview at http://localhost:8080

The generated site is written to `_site/`. To deploy anywhere else, upload the contents of `_site/`, or set the host's build command to `npx @11ty/eleventy` and its publish folder to `_site` (already set in `netlify.toml`).

## Rebuild Checks

**Part 1: shared layout.** The navigation is in `_includes/header.html`, the footer is in `_includes/footer.html`, and both are pulled into every page by `_includes/layouts/base.html`. Editing either one and rebuilding updates all of these pages:
- https://YOUR-SITE.netlify.app/
- https://YOUR-SITE.netlify.app/about-me.html
- https://YOUR-SITE.netlify.app/contact-me.html
- https://YOUR-SITE.netlify.app/travels/
- https://YOUR-SITE.netlify.app/travels/japan/

**Part 2: collection.** Each trip is a Markdown file in `travels/`, and `travels/travels.json` gives every trip the same layout (`_includes/layouts/trip.html`), tag, and URL pattern. I added my third trip by creating only `travels/YOUR-THIRD-TRIP.md`. After rebuilding, it appeared on the index and got its own page:
- Index: https://YOUR-SITE.netlify.app/travels/
- New detail page: https://YOUR-SITE.netlify.app/travels/YOUR-THIRD-TRIP/

### 1 Visitor Task and Design Decisions

  My portfolio is for anyone who is interested to learn a little more about me. I've included some facts about me, some of the things I do, what I work in, and where I've traveled to. **One task:** A visitor reading about my trips wants to know what the weather is like in that city right now, so they can plan their own visit. 
 
  From the homepage, there are three links that users can navigate to: About Me, Contact Me, or My Travels. If a user wished to know more about me, they would follow that appropriate link. If anyone had any questions or concerns, and weren't sure how to reach me, they can use the Contact Me link. And lastly, the My Travels page detail a little more information about me, but specifically the trips that I have been on recently. Users can also seek to use my page as a travel idea resource, if they like what I share of my experiences. It is in the Travel page that I have added my web component, to let user's know of the current weather in those locations.

  I chose to add the web component there because I am the type of person who likes to plan ahead for trips, and figured that some users would want the same, if they desire to travel to the same places I have. People visiting my page out of curiosity of who I am, and my personality, can also get a glimpse of the trips and activities I like to do, and maybe take inspiration from what I share. 

  The files that define the shared layout are: `_includes/layouts/base.html` (head, styles, scripts), `_includes/header.html` (nav), `_includes/footer.html` (footer). The files with content are `index.html`, `about-me.html`, `contact-me.html`, and `my-travels.html` (the travels index, published at `/travels/`). The collection of trips is located as `travels/*.md` (one file per trip), and `travels/travels.json` has the shared settings for every trip. The web component is located in `weather-now.js`.
 
  At build time, the SSG I chose produces the travels index I created by looping over `collections.trips`, and it makes one page per trip at `/travels/<file-name>/`. Each trip page already includes the trip's text, photo, and a `<weather-now>` element with that city's `city`, `latitude`, and `longitude` attributes filled in from the trip's front matter. It also copies `style.css`, the scripts, and `pictures/` into `_site/`.


### 2

I tested on my deployed site at `luisa-lubbersgonzalez.github.io/cse134-hw6/travels/japan/`.

*Use your Part 3 checks to answer this question. Part 3 grades how the component works on your site. Part 4 grades how you explain that behavior and support it with evidence. On your deployed site, what did the visitor see when the request succeeded, when you blocked it, and when you unblocked it and retried? What could the visitor still read or navigate to with JavaScript disabled? Point to the code or markup that handles those cases*


### 3 Progressive Enhancement

Progressive enhancement means starting from the bottom and working up, so it starts with a basic version that works for everyone. With a website, that would look like establishing solid and correct HTML, to then add CSS and JavaScript elements later, if the browser supports them. Graceful degradation is the opposite; where you build the full product first, and then go back to make sure the details are still working. My site mostly demonstrated progressive enhancement. Using the SSG Eleventy, I am generating every page as HTML first, without the additional CSS or JavaScript to start. I then apply my weather card, as it was sitting empty in pure HTML before 'weather-now.js'. My contact form works in a similar way. 


### 4

  Assuming that the API I used for my portfolio, Open-Meteo, was often down and unavailable, a visitor would just see an empty card and no weather updates. To try and keep the page useful, I would load whatever weather update was successfully sent last. I would make sure to take note of that update's date, so that user's are aware that the information they are seeing might not be the most current and informative. 

  To ensure this, I would change `weather-now.js` so that after a successful load from the API, the data and time of the save would be loaded in `localStorage` with a key for each of the three (or eventually more) cities with `JSON.stingify` inside of a `try/catch` loop like the other storage code I have. In the `catch` part of `loadWeather()` I could read in the cached date. If the data is available, it is valid JSON with the correct types, and is less than 6 hours old, it will be shown with a "saved at" message in the status line. If there is no data cached, or the data is broken, or the latest update is too old, it will then display the appropriate error message I have.

  The tradeoff for this solution is that users would still get some valuable data, despite the API issues that are being experienced. However, users who are in a rush or don't see the message about it being old data and could make one assumption, and be surprised and misinformed of accurate ones. The expiration time I have also set for the feature is another choice I took into effect. I didn't want to give users data that is too old and wrong, or too new and not really accurate for the timeframe. 

  To test this change, I would load a trip page normally to fill the cache to start. I would then block 'api.open-meteo.com' in the DevTools and click "Check again" on the page. The weather that was saved in the cache should then appear with the "saved at" label I have set. I would then clear the cache (site data) and check again, and also check with data that is cached for more than 6 hours, to make sure it falls back to my original error message. To make sure that nothing breaks or stays with cached data, I would then unblock the API again and check that live data has replaced the cached data and the label "saved at" has gone away. 


### 5

![AI code review of weather-now.js part 1](pictures/part1.png)
![AI code review of weather-now.js part 2](pictures/part2.png)
![AI code review of weather-now.js part 3](pictures/part3.png)
![AI code review of weather-now.js part 4](pictures/part4.png)

The AI recommended that I create `const` for `Fahrenheit` and `Celsius` in my code instead of having several lines like `savedUnits === "Fahrenheit"` or `newUnits = "celsius"`. I would support this change because potential misspellings of either word could affect the users experience, whether that's with regular users, or people who rely on screen readers that don't get the correct grammar needed. 

*What did the AI recommend? Point to the code in your repository that supports or contradicts its reasoning. Would you adopt, revise, or reject the suggestion? Why? What would you test before making the change?*