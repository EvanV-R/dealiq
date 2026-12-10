# DealIQ Final Project Proposal

## What I am building

DealIQ helps me evaluate a rental property by checking the rent I think it can earn and showing how much cash would be left if I collected less.

## Who it is for

I am building DealIQ for myself as a Babson student studying real estate. When I look at a duplex, I want to answer two questions: Are similar units actually renting for what I expect? If my estimate is too high, can the property still cover its expenses and mortgage payments?

## Three project ideas

DealIQ is the project I chose and presented. While planning the final version, I also considered two alternatives.

1. **DealIQ** — A tool for me to research a rental property, enter my assumptions, and see how a change in rent affects cash flow.
2. **Hotel Comp Finder** — A tool for students working on hotel development projects like my Newton project to compare nearby hotels by room count, meeting space, and target guest.
3. **Pilot Layover Planner** — A tool for my uncle, who is a pilot, to enter his layover hotel and the time he needs to be back, then see which activities he has time to do.

## Why I chose DealIQ

In my demo, a sample duplex generates about $6,724 in annual cash flow if both units bring in $5,500 a month combined. When I lower the rent by 10%, annual cash flow drops to about $454. Seeing that difference made me want to take the project further. Before I trust the result, I want to know where the $5,500 estimate came from.

The hotel idea came from my real estate development class. One difficulty I ran into on that project was figuring out whether two hotels were comparable. For example, total event space can include a ballroom at one hotel and several small meeting rooms at another. I would need to check individual floor plans to make that comparison useful.

For the layover planner, I would need examples from my uncle’s schedule to understand how much time he can realistically use after getting to the hotel. DealIQ is something I can use myself, and I can check its calculations against a property example from class.

## What the user does

The user starts by entering a US property address or loading the sample duplex. They review the available rental listings and enter their own purchase price, total monthly rent, vacancy, annual operating expenses, and loan terms.

The user moves a slider to see what happens if rent comes in lower than expected. The base case and downside case appear next to each other so the user can see exactly what changed. They can then request an AI review or save the deal to revisit later.

## Data

| Source | What DealIQ uses it for |
| --- | --- |
| Census Geocoder | Match the address to coordinates and a census tract. |
| RentCast | Retrieve an estimated rent and nearby rental listings with asking prices. |
| Census ACS | Show the tract’s median gross rent and the period it covers. |
| FRED | Show a dated national mortgage-rate benchmark so the user can compare it with their own loan terms. |
| Mapbox | Display the subject property and comparable rentals when coordinates are available. |
| OpenRouter | Send the calculated scenarios to a model that explains the results and suggests a question to investigate. |

The user chooses the assumptions used in the calculator. Looking up an address should never silently replace a number the user entered. One saved deal stays in the browser on the same device. Private API keys are stored in Vercel’s environment settings.

## Features

1. **Research an address.** Show the property on a map, display comparable asking rents, and identify the source of each result.
2. **Compare scenarios.** Calculate net operating income, annual cash flow, cap rate, cash-on-cash return, and the monthly rent needed to break even.
3. **Estimate five-year returns.** Show projected annual cash flows, the sale price, the remaining loan balance, and the estimated return after selling.
4. **Generate an AI review.** Explain which assumption has the biggest effect on the deal and give the user a specific question to investigate.
5. **Save a deal.** Let the user save, restore, or delete one property scenario on their device.

## States and tests

These are the checks I plan to run on the live website after the final code change.

| State | What I will do | What I expect to see |
| --- | --- | --- |
| Empty | Open the final dashboard in a private window. | The assumptions are blank, the results show dashes, and I can load a sample deal. |
| In use | Load the sample duplex and set the rent reduction to 10%. | Annual cash flow is about $6,724 in the base case and $454 in the downside case. |
| Invalid input | Enter a negative purchase price and try to generate a review. | The results clear and the form identifies the invalid price. |
| Loading | Request an AI review using a valid scenario. | A progress message appears and the review button is disabled while the request runs. |
| Error and recovery | Load the site, go offline, and request a review. Reconnect and try again. | An error appears, my assumptions stay in place, and I can retry. |
| Partial market data | Research an address for which one provider has no result. | The missing result is labeled and the other available evidence still appears. |
| Long AI answer | Display a long review at phone width and scroll to its final sentence. | I can read the whole response without text being cut off or having to scroll sideways. |
| Missing model key | Request a review on a preview deployment without the OpenRouter key configured. | The app explains why the review is unavailable and the calculator still works. |
| Saved deal | Change the sample rent, save the deal, refresh, and restore it. Then delete it. | My edited rent and slider setting return. After deletion, I can no longer restore the deal. |

## How I will check the AI feature

- **Sample duplex with a 10% rent reduction:** The review should reference both cash-flow figures, explain why the mortgage payment stays the same, and ask how I verified the rent.
- **Same property with 100% down:** The review should recognize that there is no mortgage payment and explain an operating risk that still matters.
- **Same property with higher expenses:** The review should recognize that both net operating income and cash flow fall. Any market figure it mentions should come from information the app actually supplied.

I will repeat these checks whenever I change the model instructions.

## What I do not know yet

A development check matched a Boston address through Census Geocoder and returned a dated mortgage-rate benchmark from FRED. I still need to verify the services that require credentials on the public deployment, including whether an AI review completes successfully there.

The biggest real estate question is how to compare one rental listing with an entire duplex. My sample uses $5,500 in combined monthly rent for two units. A nearby apartment listed at $2,700 might support that assumption if both units are similar, but I would want to check the bedroom count and whether utilities are included before using it. That is why I want users to see the underlying listings and choose their own rent assumption.