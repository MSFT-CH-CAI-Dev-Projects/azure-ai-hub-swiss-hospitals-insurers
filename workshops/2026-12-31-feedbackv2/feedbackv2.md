# Feedback for Demo

Current state: First Use case is implemented, ready for review

Most of the feedback I orient myself to is written in the [previous workshop folder](../2026-12-30-demo-feedback/README.md). I am following up here because I am not satisfied how the feedback was incorporated, meaning I am not happy with the current state of the demo. So make sure to again checkout this feedback.

## General questions

- Can use case runs be persisted, using e.g. Storage account (or what Azure service would you recommend)? or not possible?
- When doing "Live fortsetzen" -> "Ablehnen", I can, in a text field, enter the reason for rejection. But I cannot override the entry itself. Is this because you assume that there must be evidence for an entry? I find this a bit problematic, because it can be, that while parsing the document, Document Intelligence makes a mistake or maybe a change was discussed but not documented, hence a human must be able to manually override this value/text.
- I don't understand how to continue after this step: There is nothing to do?: ![alt text](image-7.png)


## Homescreen

currently, the home screen looks as follows:


![alt text](image.png)

but the idea was to also display official logos from Azure, not just text, e.g. also show the official Document Intelligence and Foundry logos. This is something that should happen for all demos that we display, show not just the title of the service, but also its logo/icon. Whenever you cannot find the official logo from the official Microsoft page (https://learn.microsoft.com/en-us/azure/architecture/icons/), you can download an icon from the internet, but I think everything should be in that downloadable zip file.


## Kostengutsprache für Arzneimittel

![alt text](image-1.png)

I expected the description of the use case to be longer and more descriptive, both from a use case / business perspective and from a technical perspective. I expect 2 separate sections (one use case description, one technical description). I know that I said that the description should be short and concise, but not that short. I mean currently its just 2 sentences and 1 small diagram:

![alt text](image-2.png)

I expected a much more sophisticated description and diagram.

### Azure Architektur:

![alt text](image-3.png)

What the hell is this?! You cannot be serious that this is your idea of an Azure architecture diagram. This is not a descriptive (component) diagram, this is simply a listing of components. Official logo from Microsoft Foundry and Container Apps are missing as well.

Also, the overall technical solution description of the solution is missing.

If it makes it easier, we can have that diagram as a picture of svg file, which we blend in, when the user wants to see the Azure Architecture.


### Live fortsetzen

![alt text](image-4.png)

again, any kind of sophisticated description and explanation + Azure icons are missing.

### Loading screen

![alt text](image-5.png)

Azure icons are missing.

### Offene Punkte

![alt text](image-6.png)

Why is there always the button "Fall wechseln", while I am in the middle of performing the use case?
