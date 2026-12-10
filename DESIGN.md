# DealIQ Design

## What the dashboard should make easy

During my demo, the clearest moment was moving the rent reduction slider to 10% and watching annual cash flow drop from $6,724 to $454. I want to keep that interaction easy to see in the final version. Someone should be able to change one assumption and immediately see which numbers moved.

## Layout

At the top of the page, show the DealIQ name, the heading “Rental underwriting,” and a “Load sample deal” button. Label the sample duplex as fictional when it is loaded.

Arrange the dashboard in four sections:

1. **Market evidence.** Put the address input and “Research address” button together. Below them, show the matched address, available rental comps, neighborhood rent, mortgage-rate benchmark, and map. Identify the source of each result.
2. **Deal assumptions and scenario comparison.** On a laptop, put the editable assumptions on the left and the results on the right. Keep the downside rent slider directly below the table so I can move it while watching both columns.
3. **Five-year exit analysis.** Show the five annual cash flows first. Follow those with the projected sale price, remaining mortgage payoff, net sale proceeds, and estimated five-year IRR.
4. **Investment committee review.** Put the AI review below the calculations. The user can read the explanation and scroll back to check the figures it refers to.

## Colors and type

Use a dark navy header, a light gray page background, and white panels with thin borders. Use dark teal for primary buttons. Use dark amber for downside figures and keep the “Downside” column heading visible so the color has a clear meaning.

Use serif headings and a system sans-serif font for labels, buttons, and numbers. Right-align dollar amounts and percentages so values are easy to compare down a column.

## Input labels and financial results

Keep labels visible after a user types. Use “Total monthly rent ($)” and explain that it includes all units. Use “Annual operating expenses ($)” and explain that mortgage payments are calculated separately. These distinctions matter for a duplex because entering one unit’s rent or one month’s expenses would change the result substantially.

Use three columns in the results table: Metric, Base case, and Downside. Keep both annual cash-flow figures on the same row. Show the selected percentage beside the slider and the break-even monthly rent below the comparison.

## Market evidence

Show the observation date beside the mortgage rate and the survey period beside the Census rent figure. List available rental comps with their asking rents. Keep the research results separate from the editable assumptions so the user can decide whether a comp is appropriate before changing the total rent.

## What the user sees in each state

| State | Design behavior |
| --- | --- |
| Empty | Show blank assumptions, dashes for uncalculated results, and a visible “Load sample deal” button. |
| In use | Update the base and downside results as the user edits an assumption or moves the slider. |
| Invalid input | Identify the field that needs attention and clear any figures based on the previous valid input. |
| Loading | Show progress in the section where the user started the request. Disable that action while it runs. |
| Error | Show the message beside the failed action. Keep the user’s inputs available so they can retry. |
| Partial data | Identify the unavailable source and display the evidence returned by the other providers. |
| Missing AI key | Explain the issue in the review section. Keep the scenario results visible. |
| Long AI answer | Wrap the text inside the review panel so the final sentence can be read on a phone. |
| Saved deal | Show which deal was saved and provide clearly labeled restore and delete buttons. |

## Phone and keyboard use

On a phone, stack the assumptions above the comparison table. Keep the base and downside values side by side. Allow buttons and long addresses to wrap within the screen.

Give inputs, buttons, and the slider a visible keyboard focus outline. Keep their tab order consistent with the order they appear on the page.
