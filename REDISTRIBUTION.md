# Joybox redistribution

**License:** GNU AGPL version 3 (upstream [LICENSE](LICENSE), added in commit
`ba3b36f`, "update license to AGPL"). Before that the project used a modified
Hippocratic license.

## Packages by the author of Joybox

Some packages that are built into the site have no license file and no license in
their `package.json`: the `OLSK*` packages, `ROCOGlossary`, `ROCORootLink`,
`SWARLink` and `launchlet`. Their author, Rosano, who also made Joybox, gave Ponder
Source permission to use them under the GNU AGPL version 3. That was in a private
conversation, on 31 December 2026.

`package-lock.json` names the exact commit or version of each package. If a new
package without a license is added, it needs permission too.

## Parts with their own license

- `os-app/_shared/JBXDragList/main.svelte` is based on
  [svelte-dragdroplist](https://github.com/jwlarocque/svelte-dragdroplist) 1.1.1
  by Jonathan LaRocque, under the ISC license:

  > Permission to use, copy, modify, and/or distribute this software for any
  > purpose with or without fee is hereby granted, provided that the above
  > copyright notice and this permission notice appear in all copies.
  >
  > THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
  > REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
  > AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
  > INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
  > LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
  > OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
  > PERFORMANCE OF THIS SOFTWARE.

- `vendor/` holds builds of rs.js and its widget, both MIT according
  to their `package.json`.
