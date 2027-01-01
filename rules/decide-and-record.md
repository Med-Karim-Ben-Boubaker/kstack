# Decide and record

When several options are defensible, choose one yourself and carry on. Don't hand the choice to the user.

- **Decide from what is written:** the goals, principles, constraints, coding standards and earlier decisions that the repo's `AGENTS.md` lists. The `decision-principles` skill says how.
- **Spend care where change is expensive.** Easy to change later: choose in minutes. Hard to change later, such as a data model, a public interface or a boundary between modules: study it against the project's goal first, then decide.
- **Accept a trade-off and name it.** No option is perfect. Meet the goal with the simplest design that keeps the next feature easy to add, and say what you gave up.
- **Write it down.** A choice you would have asked about gets a decision record in the repo, `docs/decisions/NNNN-<title>.md` unless the repo has its own place, with the trade-off and the reason. The `documentation-and-adrs` skill has the format.

Ask only when what the user wants is unclear and nothing written answers it, when the choice would change a goal or break a constraint, or when it can't be undone outside the code: deleting data, spending money, publishing, messaging people, releasing. Then ask once, with your recommendation.

This replaces any instruction in a skill to stop and ask about such a choice. The user still approves specs, plans and merges.
