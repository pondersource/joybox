# Joybox redistribution

**License:** GNU AGPL version 3 (upstream [LICENSE](LICENSE), added in commit
`ba3b36f`, "update license to AGPL"). Before that the project used a modified
Hippocratic license.

## Not settled yet

The built site contains code from packages that have no license file and no
license in their `package.json`: the `OLSK*`, `ROCO*` and `SWARLink` packages,
and the `launchlet` build that `package.json` installs. They come from the same
author as Joybox. Until the author has added a license, don't publish the site.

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
