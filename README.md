# Still Cold

A UX case study and clickable prototype for reporting a Toronto rental with no heat.

**This is a student concept. It is not a City of Toronto service and sends nothing anywhere.** To report a real heating problem, call 311.

- Case study: https://yoishik16.github.io/still-cold/
- Prototype: https://yoishik16.github.io/still-cold/prototype/

![The prototype telling a tenant that the City has missed its deadline](img/late.png)

## What it changes

1. Asks what the heat is doing first, and shows how soon the City aims to contact you for each answer.
2. Puts a date on every step, and says so when one is missed.
3. Gives the decision in writing, with the reason and what to do if you disagree.
4. Asks "Is your home warm now?" before a report can close. "Still cold" reopens the same report.

## What is real and what isn't

- The 21°C rule, the season, the 24 hour and five day contact times and the 48 hour visit rule come from City documents and the Ombudsman's 2025 report. The case study links each one.
- The address, report number, officer visit and findings in the prototype are made up.
- The landlord message and temperature list work with your own details. They stay in your browser.
- **It has not been tested with tenants yet.** The case study lists each assumption and its status.

## Run it

No build step or dependencies.

```
python3 -m http.server 8123
```

Open http://localhost:8123. Run `npm test` for the rules. With the server running and Playwright installed, `node tests/walkthrough.mjs` clicks through every path in a browser.

`tools/heat_requests.py` recounts the 311 requests from the City's open data, and `node tools/build.mjs` redraws the chart.

## Credits

311 data: City of Toronto, [Open Government Licence – Toronto](https://open.toronto.ca/open-data-license/). Fonts: Overpass and Piazzolla, SIL Open Font License. Code: MIT.
