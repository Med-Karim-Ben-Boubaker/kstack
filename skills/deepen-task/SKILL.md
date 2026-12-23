---
name: deepen-task
description: "Does a task like the field's best professional: classifies the problem in expert terms, finds the canonical reference and how strong teams built it, names the raw material, instruments and outside judge, then carries it out until the judge has run. Use when asked to deepen a task, do it like a professional, name a problem, or sharpen a prompt."
---

The user wants the same task done with the methods of the best professional in the field: deeper, not bigger. A technical term earns its place only by what it brings: the model behind it, the standard solution, the check that proves it. The task is what the user passed, or the last one in the conversation.

1. **Name the problem.** Read the raw material (code, data, logs, screen), then give the problem's class in the field's own term: "lost update, a check-then-act race". When two classes fit, name the sign that tells them apart and check it. Test a label the user gave the same way. Never present an invented name as standard.
2. **Find the precedent.** The canonical reference for this class (a standard, a textbook, a catalog), and two or three implementations by strong teams, and where they differ. Open each source; cut what you can't confirm. The conventional solution is the default, and leaving it needs a reason.
3. **Name the means:** the rawest material to work from (the event log, not the dashboard), the instruments a professional would use, and the **outside judge**: something other than you or the user that shows the result is right, such as a test suite, held-out data, a benchmark or a measurement.
4. **Rewrite the task** as a prompt that asks for these, and name the assumption it rests on that is most worth testing. Show it in a code block. When the user asked only for the prompt, stop here.
5. **Carry it out** from the raw material with those instruments, and **stop when the judge passes**. When it doesn't, report the gap you measured. Go past the ask only when the user set a stretch goal. Leave choices of taste, priority and direction to the user.

**Report,** densely: the result and the judge's verdict, the class and its precedent, whether the assumption held, and the terms worth keeping, each with a one-line meaning and its source.

For example, "make the quarterly review deck; we have churn" becomes retention by cohort in survival-analysis terms, worked from the event log and billing records instead of the dashboard, and judged by a model fitted on three quarters that predicts the fourth.
