# DealIQ Product Requirements

## Who I am building this for

I am building DealIQ for myself as a Babson real estate student. When I screen a duplex, I want to know whether nearby asking rents support my estimate and how much cash the property would generate if I collected less.

## What I decided after the demo

My demo showed that a 10% reduction in rent could take a sample deal from about $6,724 in annual cash flow to $454. The calculator answered “What happens if I’m wrong?” but left me with another question: “Where did my rent estimate come from?”

One suggestion was to leave the map and market data for later. I decided to include address research in the final so I can check the rent assumption before relying on the results. I also want to choose which rent goes into the calculator. A nearby listing might show rent for one apartment, while my duplex calculation uses rent for both units combined.

## What the user does

1. Enter a US property address or load the fictional sample duplex.
2. Review the available market evidence and choose a total monthly rent assumption.
3. Enter the purchase price, vacancy, annual expenses, and loan terms.
4. Move the rent reduction slider and compare the base and downside cases.
5. Review the five-year projection, request an AI review, or save the deal.

## Requirements and acceptance checks

### 1. Research an address

Use Census Geocoder to match the address, RentCast for estimated rent and nearby rental listings, Census ACS for neighborhood rent context, FRED for a dated mortgage-rate benchmark, and Mapbox to display the property and available comps.

**Done when:** Each result identifies its source. If one provider has no data, the other results still appear. Researching an address preserves the rent the user entered.

### 2. Compare the base and downside cases

Calculate net operating income, annual debt service, annual cash flow, cap rate, cash-on-cash return, and break-even monthly rent. Label rent as monthly and expenses as annual. Treat vacancy and a reduction in rent as separate assumptions.

**Done when:** Loading the sample and moving the slider to 10% reduces projected monthly rent from $5,500 to $4,950. The annual mortgage payment stays the same, and annual cash flow falls from about $6,724 to $454.

### 3. Project a five-year exit

Let the user adjust annual NOI growth, exit cap rate, and selling costs. Show annual cash flows, projected sale price, remaining loan payoff, net sale proceeds, and five-year IRR when a unique return can be calculated.

**Done when:** Raising the exit cap rate on the sample deal lowers the projected sale price while leaving year-one NOI unchanged.

### 4. Generate an AI review

Use OpenRouter to send the calculated scenarios to a model. Ask it to compare cash flow, explain a risk specific to the deal, and suggest one question the user should investigate. The application calculates the financial figures in code.

**Done when:** The review uses the figures on screen. For a purchase with 100% down, it recognizes that debt service is zero. If the assumptions change while a request is running, an old review cannot appear as the answer for the new deal.

### 5. Save a deal on this device

Save the address, numeric assumptions, and slider setting in the browser. Provide controls to restore or delete the saved deal.

**Done when:** I can change the rent to $5,200 and the slider to 15%, save, refresh, and restore both values. After deletion, the saved deal is no longer available.

## Required states

The empty dashboard offers a sample deal. Valid inputs display results. Invalid inputs identify the field to fix and clear outdated figures. During research or AI review, the user sees a loading message. Failed requests keep the current assumptions and allow a retry. Long AI responses wrap on a phone. If the AI service is unavailable, the calculator remains usable.

## Later list

- Save multiple properties and compare them side by side.
- Sync saved deals across devices.
- Export an investment report.

## Final verification

I will test the states listed in PROPOSAL.md on the deployed site, watch a real person use it, and make a change based on what I observe. After the last code change, I will rerun the tests and record the date, results, and user-test commit in README.md.
