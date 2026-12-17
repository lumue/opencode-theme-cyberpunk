# Issue tracker: Forgejo

Issues for this repo live in the Forgejo tracker at
`https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk`.

## Access

Use the Gitea-compatible REST API at `/api/v1` with the token in the environment.
Never write the token into a file, a commit, or a message.

```bash
API="${FORGEJO_URL%/}/api/v1/repos/lumue-net/opencode-theme-cyberpunk"
curl -sS -H "Authorization: token $FORGEJO_TOKEN" "$API/issues?state=open"
```

`FORGEJO_URL` and `FORGEJO_TOKEN` are already exported in this shell. If either is
missing, or a call returns 401/403, stop and tell the user what is missing instead
of guessing.

## Conventions

- One issue per ticket; the issue title is the ticket title.
- The body follows the ticket template: `## What to build`, `## Acceptance criteria`,
  `## Blocked by`, and `## Parent` when the work came from another issue.
- Forgejo has no native blocking or sub-issue edges. A ticket's blocking edges are
  the `## Blocked by` section listing `#<number>` references; it is unblocked when
  every issue it names is closed.
- Triage state is a label (see `triage-labels.md`), never a body line.
- Keep the body as the spec; questions and progress notes go in comments.

## When a skill says "publish to the issue tracker"

Create issues in dependency order, blockers first, so each `Blocked by` can name
real numbers. Apply `ready-for-agent` unless told otherwise. Report the new
numbers back to the user.

## When a skill says "fetch the relevant ticket"

Read `GET /issues/{index}` for the body and `GET /issues/{index}/comments` for the
history. The user usually passes the number or URL directly.
