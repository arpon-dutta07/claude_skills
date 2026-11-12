# claude-skills repo

Arpon's Claude Code skills, one folder per skill in `skills/<name>/`. Each is linked into `~/.claude/skills/<name>` with a directory junction, so editing either path edits the same files.

## Adding a new skill

1. Create it in `skills/<name>/` (SKILL.md with `name` and `description` front matter).
2. Link it: PowerShell `New-Item -ItemType Junction -Path "$HOME\.claude\skills\<name>" -Target "C:\Users\arpan\claude-skills\skills\<name>"`.
3. Add a row to the table in `README.md`.

## Keep skills portable

No personal paths, handles, voice IDs or keys as requirements. Write "on the author's PC this is `C:\...`" and give the general rule for everyone else.

## story-reel kit

The live puppet kit is `C:\Users\arpan\remotion-motion-graphics\src\story-kit`. Before a commit, refresh the shared copy: `node scripts/sync-story-kit.mjs`.

## Git

Do not commit or push unless Arpon asks. When he says push: run the kit sync, check `git status`, scan the diff for secrets and personal paths, commit with a clear message, then push.
