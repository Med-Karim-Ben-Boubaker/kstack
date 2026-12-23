# Tracker Commands

The remote says which tracker it is (`git remote -v`).

## Everyday Commands

| To | GitHub (`gh`) | GitLab (`glab`) |
|---|---|---|
| List | `gh issue list --state open --limit 200 --json number,title,labels,assignees` | `glab issue list -O json --per-page 100` |
| Read | `gh issue view <n> --comments` | `glab issue view <n> --comments` |
| Create | `gh issue create --title "..." --body-file <file> --label "..."` | `glab issue create --title "..." --description "$(cat <file>)" --label "..." --yes` |
| Edit the description | `gh issue edit <n> --body-file <file>` | `glab issue update <n> --description "$(cat <file>)"` |
| Change labels | `gh issue edit <n> --add-label "..." --remove-label "..."` | `glab issue update <n> --label "..." --unlabel "..."` |
| Claim | `gh issue edit <n> --add-assignee @me` | `glab issue update <n> --assignee @me` |
| Comment | `gh issue comment <n> --body "..."` | `glab issue note <n> --message "..."` |
| Close | `gh issue close <n> --comment "..."` | `glab issue note <n> --message "..."`, then `glab issue close <n>` |
| List the labels | `gh label list --limit 200` | `glab api "projects/:id/labels?per_page=100"`, which includes the group's |
| Create a label | `gh label create "..." --description "..."` | `glab label create --name "..." --description "..."` |
| Open a merge request | `gh pr create --title "..." --body-file <file>` | `glab mr create --title "..." --description "$(cat <file>)" --yes` |
| Mark it ready | `gh pr ready <n>` | `glab mr update <n> --ready` |
| Can it merge? | `gh pr view <n> --json mergeable` | `glab api "projects/:id/merge_requests/<n>"`, field `detailed_merge_status` |
| Comment on it | `gh pr comment <n> --body-file <file>` | `glab mr note <n> --message "$(cat <file>)"` |

Read a description before you replace it, and write back everything you are not changing.

- **New project:** `gh repo create <owner>/<name> --private --source . --remote origin`, or `glab repo create <name> --private --defaultBranch main` and then `git remote add origin <url>` if it isn't set.
- **Issues turned off:** `gh repo edit --enable-issues`, or `glab api -X PUT "projects/:id" -f issues_enabled=true`.
- **Scoped labels on GitLab** (`status::ready`): adding one replaces the other of its scope. This needs a paid plan; without it, remove the old one in the same command.
- **Closing on merge:** `Closes #<n>` works only when the merge request goes into the default branch. Check the ticket afterwards, and close it by hand if it is still open.
- **Duplicates on GitLab:** a comment `/duplicate #<original>` links the original and closes the ticket.
- **Images on GitLab:** `glab api` can't upload files. Use `curl` with `--form "file=@<image>"` on `projects/<id>/uploads`; the answer's `markdown` field goes into the comment.

## Child Tasks on GitHub

```bash
gh issue edit <task> --parent <feature>
gh issue edit <task> --add-blocked-by <blocker>
gh issue view <feature> --json subIssues
```

An older `gh` lacks these flags: update it.

## Child Tasks on GitLab

An issue's children must have the type `task`. Create it, then set its parent through GraphQL; check the result, because `/add_child` in a note can report success and attach nothing.

```bash
iid=$(glab api -X POST "projects/:id/issues" -f title="..." -f description="$(cat <file>)" -f issue_type=task -f labels="..." | jq .iid)
gid() { glab api graphql -f query='query { project(fullPath: "<group>/<project>") { workItems(iids: ["'"$1"'"]) { nodes { id } } } }' | jq -r '.data.project.workItems.nodes[0].id'; }
glab api graphql -f query='mutation { workItemUpdate(input: {id: "'"$(gid "$iid")"'", hierarchyWidget: {parentId: "'"$(gid <feature>)"'"}}) { errors } }'
glab api graphql -f query='query { project(fullPath: "<group>/<project>") { workItems(iids: ["<feature>"]) { nodes { widgets { ... on WorkItemWidgetHierarchy { children { nodes { iid state title } } } } } } } }'
```

`glab issue view`, `update`, `note` and `close` work on a task by its number.

## Blockers

Start a blocked Task's description with `Blocked by: #<n>`. Where the tracker has blocking links, add them too: they show in its interface. On GitLab they need a paid plan:

```bash
glab api -X POST "projects/:id/issues/<task>/links" -f target_project_id=<project id> -f target_issue_iid=<blocker> -f link_type=is_blocked_by
```
