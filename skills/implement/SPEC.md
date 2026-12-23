# Implementing a spec

A spec is a parent ticket with one long-lived **feature branch**. Its child tickets merge into that branch by themselves: no approval and no CI. Only the feature branch goes to the default branch, and the user merges it.

1. **Open.** Read the spec, its children and what blocks what. Create `feature/<spec>-<slug>` from the default branch in its own worktree, push it, and open a draft merge request once it has a commit.
2. **Build the children.** Take every open child with no assignee and no open blocker, in parallel. Each runs **Build** and **Verify** of [SKILL.md](SKILL.md) in its own worktree. You start its test, build and QA agents yourself, with only the ticket and a link to the spec.
3. **Merge each child** into the feature branch as soon as its scenarios are green, its QA is done and it has no conflict. Close its ticket by hand, naming the branch, remove its branch and worktree, and take the children it unblocked. Tell the user in one line: `Build: 3 of 5 tickets merged`.
4. **Finish.** When every child is merged, merge the default branch in and run the full suite and the pipeline's checks once, locally. Each child had its QA already, so review only what the merges changed. Write the body with `write-pr` and mark it ready.
5. **Close.** After the user approves, merge with a merge commit, so the default branch keeps one commit per child and the whole feature can be reverted at once. Close the parent, and remove the feature branch and its worktree.

Merge the default branch into the feature branch daily. Feature branches never nest.

**Stopping early:** unassign each child that did not merge and comment where it stands. Its branch and worktree stay for the next run.
