# DealIQ

DealIQ helps me decide whether a rental property is worth a closer look. I can research an address, enter my financing assumptions, and see how much cash I would have left if the property rented for less than I expected.

[Open the live DealIQ website](https://dealiq-ashy.vercel.app/)

## Who I built it for

I’m Evan, a Babson student studying real estate. When I look at a duplex, one of the first numbers I question is the rent. An estimate can look reasonable on paper, but a small change can wipe out most of the annual cash flow. I built DealIQ so I could check the evidence for a rent assumption and immediately see what happens if I’m wrong.

## How to use it

1. Open the site. It starts with a fictional Boston duplex. Click **Load sample deal** whenever you want to reset the assumptions.
2. Look at the highlighted **Annual cash flow** row. The base case uses the rent you entered. The downside case applies the reduction selected on the slider.
3. Move **Downside rent reduction** from **10% to 17%**. For the sample, the downside result goes from a $454 annual surplus to a $3,935 annual loss.
4. To research a property, enter a US street address and click **Research address**. One address I tested was `331 Brookline St, Needham, MA 02492`.
5. Review the Census match, neighborhood rent, RentCast estimate, and nearby rental listings. Click **Show map** to see the property and any comparable listings with coordinates.
6. Enter the purchase price, total monthly rent for all units, expenses, vacancy, and financing terms you want to evaluate. Researching an address leaves those assumptions under your control.
7. Click **Generate AI review** to request a short explanation of the base case, the downside risk, and one question to investigate. If the model returns empty text, the site labels the result **Calculator summary (AI review unavailable)**. A timeout or rate limit produces an error message.

## How the calculator works

DealIQ calculates both scenarios in JavaScript before it requests an AI review.

| Metric | Calculation |
| --- | --- |
| Collected annual rent | Monthly rent × 12, adjusted for the scenario’s rent reduction and vacancy |
| Net operating income | Collected annual rent minus annual operating expenses |
| Annual debt service | Monthly mortgage payment × 12 |
| Annual cash flow | Net operating income minus annual debt service |
| Cap rate | Net operating income divided by purchase price, expressed as a percentage |
| Cash-on-cash return | Annual cash flow divided by the down payment plus closing costs, expressed as a percentage |

The sample uses **$5,500 in total monthly rent** and **5% vacancy**. A 10% rent reduction cuts potential annual rent by $6,600. After vacancy, the property collects $6,270 less. The mortgage payment stays fixed, so annual cash flow drops by that same $6,270, from about **$6,724 to $454**.

## Data sources and technology

| Source | How DealIQ uses it |
| --- | --- |
| US Census Geocoder | Matches a US address and returns its coordinates and census tract. |
| Census American Community Survey | Provides the tract’s median gross rent and the survey period. |
| RentCast | Provides an estimated monthly rent and up to three nearby rental comparables. |
| FRED | Displays a dated national 30-year fixed mortgage-rate benchmark from Freddie Mac beside the loan interest field. |
| Mapbox Static Images | Displays a map on demand. The green pin marks the property and orange pins mark rentals with available coordinates. |
| OpenRouter | Receives the calculated scenario through `/api/review` and requests a short rental-property review. |

I used HTML, CSS, and vanilla JavaScript for the interface. Vercel hosts the site and runs the JavaScript functions in `api/`. The frontend uses native browser APIs. Private provider keys are stored in Vercel environment settings. The browser receives a public Mapbox token for the map.

## Tests

**Final desktop and mobile checks — December 11, 2026**

I opened the deployed site in a Chrome Incognito window on my laptop and checked the redesigned comparison on my phone.

| Test | What I did | What happened |
| --- | --- | --- |
| Public access | Opened the live URL in an Incognito window. | Passed. The site opened without asking me to sign in. |
| Initial state | Looked at the page before clicking anything. | The fictional duplex was already loaded. My proposal called for blank fields on first visit, so the implemented starting state differs from the plan. |
| Sample in use | Loaded the sample and checked the highlighted annual cash-flow row at a 10% rent reduction. | Passed. Base annual cash flow was $6,724 and downside annual cash flow was $454. |
| Slider sensitivity | Increased the rent reduction to 17%. | Passed. The base stayed at $6,724 and the downside fell to −$3,935, a difference of $10,659 per year. |
| Phone layout | Opened the live site on my phone, read both cash-flow values, and moved the slider. | Passed. I could read both amounts and adjust the slider without scrolling sideways. |

### Other live tests during development

These results describe what I observed during development. The desktop and mobile checks above are the ones I confirmed after the redesign.

| Test | What happened |
| --- | --- |
| Census address and neighborhood lookup | `1000 Washington St, Boston, MA 02118` matched tract `25025070402`. The page displayed a neighborhood median gross rent of $2,512 per month for 2019–2023. |
| Partial property data | During one lookup of the Needham property, Census timed out. RentCast still displayed an estimated $3,950 per month and three comparable listings. The Census lookup worked on a later attempt. |
| Map | After a successful property lookup, I clicked **Show map** and the map appeared on the live site. |
| Mortgage benchmark | The deployed FRED endpoint returned a numeric mortgage rate and an observation date. |
| Missing AI key | The review endpoint showed a missing-key message. After the production environment variable was available to the deployment, the request reached OpenRouter. |
| AI timeout and rate limit | Requests that timed out or reached a provider limit produced an error message. I used the Vercel and OpenRouter logs to identify the cause. |
| Empty AI response | The app displayed **Calculator summary (AI review unavailable)**. At a 17% reduction, the summary correctly reported $6,724 in base annual cash flow and −$3,935 in downside annual cash flow. |
| Model-written review | A completed model-written review on the live page remains unverified. The calculator summary is generated by DealIQ. |

### Remaining proposal tests

I have not confirmed final-build results for invalid input, the loading indicator, offline recovery, a long AI answer on a phone, an all-cash AI review, or an AI review after increasing operating expenses. The saved-deal test also remains incomplete because the save, restore, and delete controls were not implemented in this version.

## User test

Ian, my roommate, tried DealIQ on the live site. He said it worked well when he used it, but his main criticism was that the dashboard looked bland and basic.

I used that feedback to decide which result deserved more emphasis. The most important number to me is the cash left after operating expenses and mortgage payments. I increased the contrast and highlighted the **Annual cash flow** row so someone could find that number quickly in both scenarios. I later gave the comparison panel a navy background and the cash-flow row a mint background. I checked the result on both my laptop and my phone.

[First dashboard change after Ian’s user test — commit 23f9ab4](https://github.com/EvanV-R/dealiq/commit/23f9ab493180e3839ad553caaf6867418d0ae195)

## AI output I changed

One piece of AI-generated work I changed was the original dashboard styling. The comparison table displayed all the financial metrics with similar visual weight. After Ian tried it, his feedback made me reconsider what a first-time visitor’s eye would go to.

I chose to emphasize annual cash flow because moving the slider can turn a profitable deal into a loss. I changed the styling and verified it with the sample: at 10%, the highlighted downside value was $454. At 17%, that same value became −$3,935. On my phone, I could see the change without scrolling sideways.

[Commit showing the change to the AI-generated design](https://github.com/EvanV-R/dealiq/commit/23f9ab493180e3839ad553caaf6867418d0ae195)

## What I learned

The biggest technical lesson was that an API request can succeed without producing something useful for the person using the site. During one test, OpenRouter returned a successful response, but the model reached its output limit without sending any visible review text. Comparing the Vercel warning with the OpenRouter log helped me understand why. I added the labeled calculator summary so a user could still read the scenario results and tell where the explanation came from.

I also learned to ask what a rent figure covers. One nearby listing was labeled “Unit 1.” Its asking rent could describe one apartment, while my duplex assumption covers both units together. That is why the page asks users to check the unit coverage of each comparable before using it in their assumptions.

## Current scope

This version researches a property and compares **first-year rental scenarios**. Saving a deal in the browser and calculating five-year sale proceeds were included in my proposal and remain open items. The calculator, property research, and map can be used independently of the AI review.