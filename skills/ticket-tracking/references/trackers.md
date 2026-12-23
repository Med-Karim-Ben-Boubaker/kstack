# Tracker Commands

Used when the repo has no `docs/agents/issue-tracker.md`. The remote says which tracker it is (`git remote -v`).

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
| Create a label | `gh label create "..." --description "..."` | `glab label create --name "..." --description "..."` |
| Open a merge request | `gh pr create --title "..." --body-file <file>` | `glab mr create --title "..." --description "$(cat <file>)" --yes` |
| Comment on it | `gh pr comment <n> --body-file <file>` | `glab mr note <n> --message "$(cat <file>)"` |

Read a description before you replace it, and write back everything you are not changing.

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
