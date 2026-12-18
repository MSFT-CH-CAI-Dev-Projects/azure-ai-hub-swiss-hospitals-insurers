# UC-010: Avatar-based onboarding and role-play training

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 5/10. Swiss healthcare employers need to retain and onboard staff, and AI role-play shows early learning effects in studies. There's no evidence yet that an avatar adds value over a text or voice role-play.

## Workflow and value

### Hospital

- **Audience and setting:** New nurses, medical secretaries, and administrative staff in a Swiss hospital during their first weeks, plus the training or quality teams that onboard them.
- **Current workflow and problem:** New staff read directives and attend introductions, but rarely get to practise tricky situations, such as a caller asking for a patient's documents, before they meet them. Practising with colleagues or actors costs time that teams don't have. The size of this gap is an assumption that needs validation with hospital training teams.
- **Expected benefit:** Let new staff practise a typical situation safely and repeatedly, with feedback tied to defined learning goals and approved training material. No measured learning or retention effect is claimed.

### Insurer

- **Audience and setting:** New customer service and benefits staff at a Swiss health insurer, and the teams that train them.
- **Current workflow and problem:** New staff need to handle requests that touch on data protection and confidentiality, for example a relative asking for an insured person's documents. Training is often reading material plus shadowing. The gap is an assumption that needs validation with insurer training teams.
- **Expected benefit:** The same as in the hospital: safe, repeatable practice with feedback on agreed learning goals. No measured effect is claimed.

## Demo scope

- **Scenario:** The presenter selects the perspective and starts a role-play. An avatar plays a fictional caller who asks for a copy of a fictional document: in the hospital view a discharge report for a relative, in the insurer view a basic-insurance benefits statement for a family member. The learner answers by typing or by choosing from scripted answers, and the presenter can play prerecorded synthetic speech instead. The avatar reacts, for example by insisting or getting impatient. After the dialogue, the demo shows which expected checks the learner named, such as verifying identity and authorization, which they missed, and when the request should go to a responsible office. Each feedback point links to a section of a fictional, approved training document. If the learner asks something outside the scenario, the avatar stays in role or ends the exercise and refers to the training team.
- **AI contribution:**
  - A language model plays the defined role within a scripted scenario and adapts to the learner's answers.
  - Speech and avatar services give the role a voice and a face.
  - After the dialogue, AI compares the learner's answers with the predefined learning goals and cites the training material.
  - AI doesn't grade, rank, or certify the learner, and doesn't give legal or clinical advice outside the approved material.
- **Human oversight and limitations:**
  - The responsible training or data-protection office approves scenarios, learning goals, and training material before use. Hospital and insurer exercises use separate checklists, because disclosure rules differ.
  - The exercise is for practice only. It isn't used to assess performance, and results aren't stored per person in the demo.
  - Out of scope: live microphone input, real training records, HR systems, real persons' likeness or voice, and patient-specific clinical content.
- **Demo acceptance criteria:**
  - Each feedback point links to the learning goal and the section of the approved training material it relies on. A missed check is shown as missed, not invented as covered.
  - The role-play runs for both perspectives with a visible perspective label, and each perspective uses its own disclosure checklist.
  - Learner input is typed, scripted, or prerecorded synthetic speech. No live microphone input is used.
  - A question outside the scenario gets no improvised answer.
  - Every demo screen shows the active perspective, that the data and characters are synthetic, and that the feedback needs review by the training team.
  - Dialogue and feedback follow the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 6 (onboarding and training with avatars)

### Process and rules

- FDPIC: [Patient data disclosure](https://www.edoeb.admin.ch/en/patient-data-disclosure). Explains professional secrecy and when patient data may be disclosed, which is the content of the hospital scenario. It doesn't cover the insurer scenario.
- Fedlex: [Federal Act on the General Part of Social Insurance Law (ATSG), Art. 33](https://www.fedlex.admin.ch/eli/cc/2002/510/de#art_33). Everyone who carries out social insurance law must keep confidentiality towards third parties. This is the core rule for the insurer checklist.
- Fedlex: [Health Insurance Act (KVG), Art. 1 and Art. 84a](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de#art_84_a). Art. 1 applies the ATSG to basic health insurance, and Art. 84a lists the narrow cases in which data may be disclosed despite that confidentiality. The insurer scenario therefore covers basic insurance only.
- FDPIC: [Authorisation to release records for insurance purposes](https://www.edoeb.admin.ch/en/authorisation-to-release-records-for-insurance-purposes). Explains how social insurers and private insurers under the Insurance Contract Act (VVG) obtain and handle health data differently. This is why supplementary insurance is left out of the demo.
- FDPIC: [Monitoring employees: video surveillance in the workplace](https://www.edoeb.admin.ch/en/video-surveillance-in-the-workplace). Behavioural monitoring of employees is prohibited, which is why the exercise must not become a hidden performance assessment. The guidance covers video surveillance specifically.
- Federal Office of Public Health: [Neues Bundesgesetz über die Arbeitsbedingungen in der Pflege](https://www.bag.admin.ch/de/neues-bundesgesetz-ueber-die-arbeitsbedingungen-in-der-pflege). The proposed nursing working-conditions law aims to reduce early exits from the profession. It's a draft and doesn't show that onboarding alone improves retention.

### Challenge and evidence

- Swiss Health Observatory: [Nachwuchsbedarf und -angebot an Pflege- und Betreuungspersonal](https://statistik.admin.ch/de/asset/36793865). Projects that Swiss training will cover only 40 to 55 percent of future nursing staff needs for 2024 to 2033. It's a forecast, not an observed attrition rate.
- JMIR Medical Education: [Effects of a generative AI virtual patient on serious illness communication skills](https://pmc.ncbi.nlm.nih.gov/articles/PMC13683997/). In a US randomized trial with 51 learners, AI role-play with feedback improved blinded communication ratings compared with reading material. The sample was small, and the comparison wasn't with human role-play.
- JMIR Formative Research: [AI virtual patient simulator versus actor-based simulation](https://pmc.ncbi.nlm.nih.gov/articles/PMC12634008/). UK medical students improved with both, but AI training was slightly inferior and less liked than actors. Outcomes were self-reported.
- BMC Nursing: [Generative AI patient simulation and perceived clinical competency](https://pmc.ncbi.nlm.nih.gov/articles/PMC12272990/). A small crossover trial with 44 nursing students gives preliminary evidence for perceived benefits. Measures were self-reported.

## Critique

- No source shows that an avatar adds learning value over a text or voice role-play. The avatar makes the demo memorable but adds cost and complexity. Build the role-play and feedback first, and add the avatar as a layer.
- It's close to [UC-008](uc-008-case-file-policy-agent.md), which answers questions from the same directives. The difference is practice with feedback versus look-up. Use different scenarios so the demos don't feel like the same agent twice.
- Training platforms with AI role-play already exist. Keep the demo focused on a Swiss-specific scenario, such as data disclosure under professional secrecy, to be credible.
- Feedback on staff behaviour is sensitive under Swiss employment and data protection rules. Make clear in the demo that nothing is stored or reported to managers.
- The insurer scenario is limited to basic insurance under the KVG and ATSG. Supplementary insurance under the VVG follows different rules. Have the insurer's data protection office confirm the checklist before showing it.
