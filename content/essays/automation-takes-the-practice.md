---
title: "Automation doesn't take the skill, it takes the practice that kept the skill alive"
publish: false
type: essay
date: 2026-12-05
description: AI triage removes the moments where an analyst's judgment gets formed and checked. The capability fades while the dashboards stay green, and the gap shows up when the machine hands control back.
built_from:
  - concepts/reverse-centaur-skill-decay-mechanism-gendlin-s-felt-sense.md
  - concepts/reverse-centaur-theory-of-ai-usage.md
  - concepts/ai-reverse-centaur-thesis-automation-skill-atrophy-aviation-case.md
  - concepts/skill-decay-position.md
  - concepts/ai-incident-triage-erosion-of-system-intuition.md
  - concepts/automation-removes-the-heart-leg-not-the-head-or-hands.md
  - sources/ironies-of-automation-bainbridge-1983.md
  - sources/children-of-the-magenta-vanderburgh-1997.md
  - sources/eugene-gendlin-philosophy-of-the-felt-sense-focusing.md
  - sources/kahneman-klein-intuitive-expertise-needs-valid-environment-and-feedback.md
---

Picture a security operations centre six months after it switched on AI-assisted triage. Mean time to resolve is down. Alert backlog is down. Analysts close more tickets per shift, and most of the verdicts the system proposes turn out to be right. Every number a steering committee would look at has improved.

Then something arrives that none of the playbooks were written for. The machine either says nothing useful or says something confidently wrong, and the case lands back on a person. That person is now slower to recognise what they are looking at than they would have been a year earlier, and nothing in the reporting warned anyone this was coming.

I think this is the most underrated risk in the current rush to put AI into operational work, in security and well beyond it. My claim is narrow. Automation rarely removes the skill directly. It removes the ordinary, repetitive occasions on which the skill was exercised and corrected, and the skill then fades on its own while the metrics hold steady.

## The reverse centaur

Cory Doctorow uses the term "reverse centaur" for a setup where the machine leads and the person becomes its appendage. The centaur image it inverts is a human steering with a machine supplying the horsepower. Reverse it and you get a worker paced by an algorithm, or a moderator clearing a queue a model has already sorted.

I have been using the term more broadly: a person whose job has shifted from forming a judgment to signing off on one. That shift often looks like an upgrade. The human is "in the loop", they are "reviewing", they have final say. But reviewing a verdict and originating one are different activities that build different capacities, and an organisation that converts the second into the first should expect to lose something it isn't measuring.

## Bainbridge saw this in 1983

None of this is new. In 1983 Lisanne Bainbridge published a short paper in *Automatica* called "Ironies of Automation". Her argument concerned industrial process control, and it carries over almost unchanged.

When you automate the routine part of an operator's job, average performance improves. What remains for the human is the rare, abnormal event the automation cannot handle. Those are the hardest events to deal with, and the operator now meets them with less practice than before, because the routine work that used to keep them sharp has gone to the machine. A monitoring role is a poor way to keep manual skill alive, and humans are not especially good at monitoring either.

Bainbridge framed this as a design consequence. The operator hasn't become lazy and the training budget hasn't been cut. The structure of the automated system moves the demand on human skill to exactly the place where the human is least prepared to meet it. I find that framing useful because it moves the conversation away from blaming individual analysts and toward the system they work inside.

Sylvain Kalache made the same connection for incident response in a blog post about AI handling incidents. As AI resolves routine incidents, average resolution time falls, but resolution time for novel, complex incidents can rise, because engineers lose the hands-on contact that builds their feel for the system. I'd treat that as a well-grounded hypothesis rather than a settled finding. It is one practitioner's argument resting on one 1983 paper. It is also a hypothesis any operations team could test against its own incident data, by tracking the slow tail separately from the average.

## What aviation already knows

Aviation has lived with this for decades, and it is worth looking at closely because the regulators have been honest about how hard it is.

In 1997 an American Airlines training captain, Warren VanderBurgh, made a training video for pilots that became known by one of its phrases: "children of the magenta", after the magenta guidance line on the flight display. People now tend to retell it as "autopilot is bad". His point was narrower and more interesting. He worried about pilots losing the judgment of when to step down a level of automation, and losing their understanding of why the automation was doing what it was doing. His concern was knowing when to take back control.

Air France 447 in 2009 became the canonical example. The automation disconnected at cruise altitude in conditions it couldn't handle, and returned control to a crew who then failed to recover an aircraft that was flyable. Investigators and researchers have since given the problem several names: automation surprise, mode confusion, the out-of-the-loop problem, complacency.

The regulatory response is revealing. Airlines and regulators encourage manual flying and use simulators heavily, because real engine failures are far too rare for anyone to stay current on them through actual flying. But the US regulator has declined to set a fixed quota of manual flying hours tied to automation use. Its guidance warns against mandating hour counts unless they rest on validated evidence. Put plainly, the regulator looked at the problem of quantifying how much hands-on practice keeps a pilot capable of overseeing automation, and concluded it couldn't yet do that with confidence.

I don't read that as a failure. It tells you that the thing being protected is hard to measure. Hours and simulator sessions are countable stand-ins for something else: the pilot's feel for the state of the aircraft, which no checklist captures.

## What actually goes missing

The automation literature describes the symptoms well. It is weaker on what exactly is lost. The usual answer is "situation awareness", a construct that was designed to be measurable. That is part of the problem. If the thing being lost is the part that resists measurement, then a measurable proxy for it will keep reporting that everything is fine.

The best account I have found of what is lost comes from an unexpected direction, the philosopher Eugene Gendlin. Gendlin trained under Carl Rogers and came to his ideas through outcome research in psychotherapy: why did some clients change durably and others didn't? The clients who changed were the ones who could get hold of a bodily, not-yet-verbal sense of the problem they had brought in. Gendlin called this the felt sense, and built a practice around it called Focusing.

His central philosophical claim is stronger than "intuition matters too". He argued that what we know implicitly is more finely organised than what we can say, and that explicit concepts are drawn out of that implicit order. He also argued that a felt sense can be checked. You hold the sense of a situation, try some words against it, and notice whether it shifts and opens or stays stuck. That check can fail, you can't force it, and it discriminates between better and worse formulations. It only works from the inside.

Apply that to an analyst. A senior analyst looks at an alert and feels that something is off before they can say what. Our industry tends to file that under hunches, something a well-written detection rule should eventually make redundant. Gendlin's view treats it as a real form of knowing with its own structure, formed and calibrated through many repetitions in which the analyst had a hunch, followed it, and found out whether they were right.

That gives a mechanism for skill decay. Automation removes the occasions on which a felt sense gets formed, tested against a real outcome and corrected. Without those occasions the capacity weakens. The explicit layer keeps performing well throughout, because the automation is propping it up: throughput, compliance and verdict accuracy all look fine. The loss only becomes visible when the automation hands the problem back, which is the worst possible time to find out.

The reverse-centaur arrangement makes it worse by changing the order of operations. When the machine proposes a verdict and the person reviews it, the explicit formulation arrives first. The analyst's own half-formed sense of the case never gets the chance to form before it is anchored by the machine's answer. Over time you get people who can assess an AI's output competently and who find it increasingly hard to produce a judgment of their own.

## The strongest objection

There is a serious objection to this, and I want to give it its full weight.

In 2009 Daniel Kahneman and Gary Klein published a joint paper on when expert intuition can be trusted. They came from opposite camps: Kahneman studied the failures of judgment, Klein studied firefighters and nurses who make good decisions fast. They expected to disagree and largely didn't. Their conclusion is that intuition is skilled only under two conditions. The environment has to be regular enough that cues reliably predict outcomes, and the person has to have had extended practice with fast, unambiguous feedback. Without both, as they put it, a valid intuition would be a lucky accident or magic, "and we do not believe in magic."

Most of that supports my argument. Feedback-rich practice is exactly what automation strips out. They also observe, back in 2009, that people supervising an algorithm tend to drift into a passive role and stop watching closely, which is the AI oversight problem stated well before the current wave of AI tools.

One finding cuts against me, though. Kahneman and Klein report that experts are good at spotting anomalies in the outside world but poor at reading their own minds. People, including experts, can't reliably tell from the inside what their judgment is based on, and confidence is a poor guide to whether an intuition is any good. That sits uncomfortably with Gendlin's claim that a felt sense can be checked from the inside.

My current reading is that the two can be reconciled. Most people's introspection is poor because nobody taught them to do it. Focusing is a method for learning to do it well, and if it works it makes the felt-sense check a learnable skill rather than something everyone does well by default. That is my interpretation. Neither paper makes it, and as far as I know nobody has tested it. I would rather say so than present the mechanism as settled.

Kahneman and Klein add two further cautions that apply directly to AI. Expertise is patchy: a professional can have reliable judgment in one part of their job and poor judgment in another, and seniority doesn't certify the whole. And evaluating what a model produces is unfamiliar territory, where you find out late, and often unclearly, whether you were right, so a senior person's well-calibrated gut for attacks doesn't automatically transfer to a well-calibrated gut for whether a model's summary of an attack is trustworthy.

## Whose problem it is

There is a further question underneath the skill question, and I hold it more tentatively.

A model can reason, and a tool can act. What neither supplies is someone for whom the outcome matters: the person who notices that this is the problem worth chasing, who cares whether the answer is right, and who can be changed by getting it wrong. When an arrangement automates the reasoning and the execution, the role that remains for the human can shrink to nominal sign-off. At that point the loss isn't only that people know less. It is that fewer of the decisions are really theirs.

I haven't worked out how to state this in a form that varies by degree, which it needs to before it can guide anything practical. I raise it because I think it explains why skill decay feels like more than a training problem to the people living through it.

## What to do about it

None of this is an argument against automating triage. The routine layer of security operations is noisy and repetitive, and handing it to machines is sensible. The argument is that if you take away the practice, you have to deliberately put some back, and you have to measure for the loss you have just made likely.

In practice, I think that means a few things.

**Manufacture the practice you removed.** Aviation's answer is the simulator, and operations teams need an equivalent: regular exercises built around rare and novel incidents, run by the people who would actually face them, with real feedback on how they did. Generic "more training" doesn't do this. The exercises need to target recognition of the unusual, because that is the capacity the automation is quietly eroding.

**Let people form a view before they see the machine's.** For some fraction of cases, have the analyst write down their own call before the AI verdict is shown, then compare. That keeps the order of operations intact and gives the analyst the feedback loop Kahneman and Klein say intuition needs. It also tells you, over time, whose judgment is holding up and in which kinds of case.

**Measure the tail, not only the average.** If you report only mean resolution time, automation will look like an unqualified success. Track the novel, complex and escalated cases separately. If Bainbridge and Kalache are right, that is where the cost will show first.

**Use a premortem on the automation itself.** Klein's premortem, which both authors endorse, asks a team to imagine a plan has already failed and to write down why. Run it on your triage automation: it is a year from now, an incident was badly mishandled because the team had lost its edge, so what happened? The answers tend to be specific and useful.

**Treat skill decay as a standing operational risk.** It belongs on the risk register next to the technology risks, with an owner, rather than as a line in the training budget that gets cut in a lean year. Cyber skills already have a short shelf life. Automation shortens it further unless someone is deliberately responsible for keeping the practice alive.

The organisations that do well with AI in operations will be the ones that can still handle the case the machine hands back. That depends on whether anyone kept the practice going while the dashboards looked fine.
