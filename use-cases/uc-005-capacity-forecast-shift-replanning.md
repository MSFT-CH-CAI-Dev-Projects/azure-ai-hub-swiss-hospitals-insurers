# UC-005: Bed and theatre forecast with fair shift replanning

**Status:** Draft

**Perspectives:** Hospital

## Workflow and value

- **Audience and setting:** Ward managers and nursing management in a hospital who plan staffing for wards, the emergency department, and operating theatres, especially when staff call in sick at short notice.
- **Current workflow and problem:** When nurses call in sick early in the morning or emergency admissions pile up, ward managers phone through lists of colleagues to find cover. The workshop source describes two problems: the same willing colleagues tend to be asked again and again, and short-notice changes can breach working-time rules such as minimum rest periods. How often this happens is an assumption that needs validation with nursing management.
- **Expected benefit:** Show expected bed and staffing demand for the next 48 to 72 hours, and propose replacement shifts that respect configured working-time rules and spread extra shifts evenly. No measured staffing or satisfaction improvement is claimed.

## Demo scope

- **Scenario:** The presenter opens a dashboard for a fictional hospital with synthetic occupancy history, a theatre schedule, and a shift plan for fictional staff. The presenter triggers a sick call for a night shift on a ward. The demo shows the forecast for that ward, then the top three replacement options. Each option shows the skills match, the rule check, and how it affects the fairness of extra-shift distribution. The ward manager picks one, and the demo shows a simulated request to that person.
- **AI contribution:**
  - A forecasting model estimates bed occupancy and staffing demand per ward, and operating-theatre utilization against planned theatre capacity, for the next 48 to 72 hours from synthetic history, the synthetic theatre schedule, and calendar factors.
  - An optimization solver proposes replacement shifts that satisfy configured hard rules (rest periods, maximum working time, required skills) and score well on a transparent fairness measure.
  - A language model explains each option in the selected language, including why other staff were excluded.
- **Human oversight and limitations:**
  - If no replacement satisfies the hard rules, the demo says so, names the rules that block every candidate, and leaves the roster unchanged. Hard rules are never relaxed to produce an option. The ward manager handles escalation outside the demo.
  - The ward manager chooses whether to use any option. Nothing is sent to staff without that choice, and the request in the demo is simulated.
  - The working-time rules are a configured illustration based on the Swiss Labour Act (ArG) and its ordinances. They are not a legal compliance check. Rules from collective employment agreements (GAV) vary and are out of scope unless configured.
  - The fairness measure is a simple, documented heuristic, such as the number of recent extra shifts. Show how it is calculated.
  - The demo uses only aggregated synthetic occupancy data and fictional staff. It contains no patient data.
  - Out of scope: integration with a real rostering system, payroll, and sending real messages.
- **Demo acceptance criteria:**
  - The forecast shows expected demand per ward and expected theatre utilization against capacity for at least the next 48 hours, with the uncertainty range visible.
  - After a sick call, the demo shows up to three options. Each passes all configured hard rules, and the demo shows which rules were checked.
  - A second synthetic sick call with no eligible replacement shows "No feasible option under the configured rules" with the blocking rules, and the roster stays unchanged.
  - Excluded staff show the reason, for example too little rest or a missing skill.
  - The fairness score and its calculation are visible for every option.
  - The request to staff is only simulated after the ward manager selects an option.
  - The screen shows the hospital perspective, the synthetic-data notice, and "Review by the ward manager" on AI output.
  - Explanations follow the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 5 (PDF section 3)

### Process and rules

- State Secretariat for Economic Affairs (SECO): [Working and rest times](https://www.seco.admin.ch/de/arbeits-und-ruhezeiten). Includes the daily rest period of at least eleven consecutive hours.
- SECO: [Guidance on Ordinance 2 to the Labour Act (ArGV 2)](https://www.seco.admin.ch/de/wegleitung-argv-2). Special working-time rules, including Art. 15 for hospitals and clinics.
- Swiss Federal Office of Public Health: [New federal act on working conditions in nursing](https://www.bag.admin.ch/de/neues-bundesgesetz-ueber-die-arbeitsbedingungen-in-der-pflege). Covers advance notice of rosters and compensation for short-notice assignments. This is a draft before Parliament, not current law.

### Challenge and evidence

- Swiss Federal Office of Public Health: [Implementing the nursing initiative](https://www.bag.admin.ch/de/umsetzung-pflegeinitiative-artikel-117b-bv). States that the shortage of skilled nursing staff is getting worse.
- International Journal of Nursing Studies: [Work-schedule management in psychiatric hospitals (Gehri et al., 2023)](https://pubmed.ncbi.nlm.nih.gov/37619391/). A cross-sectional survey of nurses in Swiss psychiatric hospitals links schedule management, including short-notice shifts, to emotional exhaustion and intention to leave.
- Swiss Medical Weekly: [icumonitoring.ch, hospital-level ICU occupancy forecasts (2020)](https://www.research-collection.ethz.ch/entities/publication/b62e8c04-36a0-40a9-8c4a-69a4e52ef523). A Swiss example of occupancy forecasting during COVID-19, not validation of routine ward forecasts.
- PLOS Digital Health: [Systematic review of length-of-stay prediction (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9931263/). International. Many models stay limited to the hospital that built them, which is why this demo treats forecasts as planning support.
