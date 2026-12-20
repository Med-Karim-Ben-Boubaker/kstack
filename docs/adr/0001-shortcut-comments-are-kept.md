# Shortcut comments are kept

kstack forbids comments that explain our own code, but a deliberate shortcut keeps a `shortcut: <limit>, <when to upgrade>` comment, adopted from ponytail. Pushing agents to write less code means more solutions that knowingly handle less than the general case; without a mark beside the code, the next reviewer "fixes" the shortcut back into the code we chose not to write, or its limit is crossed with no warning.

## Considered Options

- **Record the limit outside the code** (PR body, ticket): keeps the no-comments rule whole, but the limit ends up far from the code it limits and gets lost.
- **Forbid shortcuts**: less code would then have to handle every case in general, which costs the code we are trying not to write.

## Consequences

A shortcut comment is allowed only with both parts, the limit and the upgrade trigger; one missing either is a review finding. review-code checks the shortcuts in the files a diff touches and flags a change that crosses a limit.
