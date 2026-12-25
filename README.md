# N700 NMOS EXPLORER: the NMOS nodes and what is in them

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **N700 NMOS Explorer Nodes** | EVERY NMOS NODE FOUND | [#nmosexplorer](https://xtm.wbsps.ca/#nmosexplorer) | new module | [wbs-is04](https://github.com/WardBeckSystems/N9012-NMOS-IS-04.WBSps.ca/tree/main/rust/src) |
| **N700 NMOS Explorer Resources** | WHAT IS IN A NODE | [#nmosexplorer](https://xtm.wbsps.ca/#nmosexplorer) | new module | [wbs-is04](https://github.com/WardBeckSystems/N9012-NMOS-IS-04.WBSps.ca/tree/main/rust/src) |
| **N700 NMOS Explorer Resource** | ONE RESOURCE, ITS CHAIN AND ITS SOUND | [#nmosexplorer](https://xtm.wbsps.ca/#nmosexplorer) | new module | [wbs-is04](https://github.com/WardBeckSystems/N9012-NMOS-IS-04.WBSps.ca/tree/main/rust/src) |
<!-- /made:top -->

NMOS-Explorer.WBSps.ca lists each AMWA NMOS node that the Ward-Beck Audio Tap finds, the resources of a node, and the
picked resource with its fields, its peaks and its loudness.

- The XTM shows it under **NMOS → NMOS EXPLORER**.
- The user asked for it (user, 2026-12-14: "MXL explorer should be duplicated into nmos as a whole new rack for NMOS
  explorer"). It has the same three modules as
  [MXL EXPLORER](https://github.com/WardBeckSystems/X700-MXL-Explorer.WBSps.ca): a node is what a domain is there.
- This repo holds the face only. The Tap finds and reads the nodes in
  [NMOS-IS-04.WBSps.ca](https://github.com/WardBeckSystems/N9012-NMOS-IS-04.WBSps.ca) (`GET /api/is04`), and meters a flow
  in MXL-Explorer.WBSps.ca (`GET /api/mxl/explorer/flow`).

| Module | What it does |
|---|---|
| **NODES** | A row for each node. |
| **RESOURCES** | A row for each device, source, flow, sender or receiver of the open node. |
| **RESOURCE** | The picked resource: its fields, the steps to its node, device, source, flow and sender, and its meter. |

Each module has the model number **N700**. The foot of a module tells what it is: IS-04 NODES, IS-04 RESOURCES, IS-04
RESOURCE.

## Front

<!-- made:front -->
<img src="docs/front.png" alt="The front of the N700 NMOS Explorer Nodes" height="420">
<img src="docs/front-n700-is-04-resources.png" alt="The front of the N700 NMOS Explorer Resources" height="420">
<img src="docs/front-n700-is-04-resource.png" alt="The front of the N700 NMOS Explorer Resource" height="420">
<!-- /made:front -->

## In its bucket

<!-- made:bucket -->
<img src="docs/bucket.png" alt="The whole bucket: NMOSEXPLORER in the XTM" width="100%">
<!-- /made:bucket -->

## Its board

<!-- made:board -->
Hold the model number N700 for 0.6 s: the board opens.

<img src="docs/pcb.png" alt="The board: IN, GUIDE, CIRCUIT, SETTINGS, OUT" width="100%">
<!-- /made:board -->

## How to use

<!-- made:use -->
Open the XTM at [#nmosexplorer](https://xtm.wbsps.ca/#nmosexplorer). The [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) must run on the same computer.

**N700 NMOS Explorer Nodes**

1. PUSH NEXT to see more nodes.
2. PICK a node in NODES.
3. WATCH IS-04 RESOURCES show only its parts.

**N700 NMOS Explorer Resources**

1. PICK a kind, for example SENDERS.
2. PUSH FIND and type a name.
3. PUSH NEXT to see more lines.
4. PICK a line.
5. WATCH it open in IS-04 RESOURCE.

**N700 NMOS Explorer Resource**

1. PICK SENDERS in IS-04 RESOURCES.
2. PICK a sender of this Tap.
3. WATCH PEAK move when it has sound.
4. PUSH FLOW to open its flow.
5. PUSH BACK to return to the sender.
6. WATCH the name of the sender come back.
<!-- /made:use -->

Open **NMOS → NMOS EXPLORER**, with the Tap running. Pick a node, then a kind, then a line: RESOURCE shows its fields. Push
FLOW, SOURCE or DEVICE to go along the chain, and BACK to return. The steps of each module are in
[module.json](module.json).

## Controls

| Module | Control | What it does |
|---|---|---|
| NODES | Row | Lamp: green = its API answers, red = it does not (the tooltip gives the fault). Screen: its name (green = open). Then the count of its resources. A click opens the node: RESOURCES shows only its own. ALL NODES shows all. |
| RESOURCES | DEVICES … RECEIVERS | The kind that the list shows, with its count. |
| RESOURCES | FIND | Click it and type words: they are looked for in the names, the second lines and the ids. |
| RESOURCES | Row | Lamp: green = there (a sender or receiver: active). Then the name and the format or transport. A click picks it. |
| NODES, RESOURCES | BACK, NEXT | Turn the pages. A page holds the rows that fit the module. |
| RESOURCE | NODE, DEVICE, SOURCE, FLOW, SENDER | Opens what this resource names: from a sender to its flow, to its source, to its device. |
| RESOURCE | BACK | The resource before. |
| RESOURCE | PEAK, LOUDNESS, 5 MINUTES | Only for a resource of this Tap, which carries its MXL flow as a tag. `NOT ON AIR`: nothing wants that flow now, so it has no audio. |

It only reads. To connect a sender to a receiver, use NMOS IS-05.

## Ins and outs

<!-- made:io -->
In: data only, no audio; out: nothing.
<!-- /made:io -->

## API

<!-- made:api -->
The Tap answers on `http://localhost:8467`. The answers below are from a Tap with no settings, cut where "…" stands. Send a body with `curl -s localhost:8467/<route> -d '<body>'`. The plugin `is04` of the Tap answers here; its code is not in this repo.

**`GET /api/is04`**

```json
{
  "apis": [],
  "kinds": {
    "nodes": { "total": 0, "page": 0, "pages": 1, "rows": [] },
    "devices": { "total": 0, "page": 0, "pages": 1, "rows": [] },
    "sources": { "total": 0, "page": 0, "pages": 1, "rows": [] },
    "flows": { "total": 0, "page": 0, "pages": 1, "rows": [] },
    "senders": { "total": 0, "page": 0, "pages": 1, "rows": [] },
    "receivers": { "total": 0, "page": 0, "pages": 1, "rows": [] }
  },
  "open": null,
  "reading": true,
  "node": null
}
```

**`POST /api/is04`**

```jsonc
{"add":"http://192.0.2.10:8010","query":true}
   → { "ok": true }
{"remove":"http://192.0.2.10:8010"}
   → { "ok": true }
```

**`GET /api/nmos-toolkit`**

```json
{
  "supervised": false,
  "stopped_by_user": false,
  "restarts": 0,
  "checked": true,
  "docker": "stopped",
  "version": null,
  "installed": false,
  "running": false,
  "registry": false,
  "testing": false,
  "busy": null,
  "error": null,
  "fix": {
    "title": "Start Docker",
    "why": "Docker is installed but its daemon is not running.",
    "options": [{ "…": "3 keys" }, "… 1 more"]
  },
  "links": {
    "registry": "http://192.0.2.20:8010/admin/",
    "testing": "http://192.0.2.20:5000/",
    "query": "http://192.0.2.20:8010/x-nmos/query/"
  },
  "…": "1 more key"
}
```

**`POST /api/nmos-toolkit`**
<!-- /made:api -->

The query of `GET /api/is04` (from `rust/src/list.rs` in NMOS-IS-04.WBSps.ca):

| Key | Value |
|---|---|
| `kind` | One kind only: `nodes`, `devices`, `sources`, `flows`, `senders` or `receivers`. |
| `rows` | Rows on a page, 1 … 200. The default is 8. |
| `<kind>` | The page number of that kind, from 0. Example: `senders=1`. |
| `node` | A node id. The reply lists only the resources of that node. |
| `q` | Words to find in the label, the second line or the id. |
| `<kind>_g`, `<kind>_s` | A group of the kind, and a family in that group. |
| `open` | `<kind>/<id>`. The reply gives that resource with all its fields. |

`POST /api/is04`: `add` takes an `http://` address of a Node API. With `"query": true`, it is a Query API.
`remove` takes away an address that you added.

`POST /api/nmos-toolkit`: the body is `{"do": "install"}`, `{"do": "launch"}` or `{"do": "stop"}`.

The face also reads `GET /api/mxl/explorer` (the domains) and `GET /api/mxl/explorer/flow?domain=…&flow=…&since=…`
(the meter of an MXL (Media eXchange Layer) flow).

## Hooks and handles

<!-- made:hooks -->
### DSP and engine

Crate [`wbs-is04`](https://github.com/WardBeckSystems/N9012-NMOS-IS-04.WBSps.ca/tree/main/rust/src)

| Public item | What it does |
|---|---|
| `fn plug()` (`plugin`) | Registers the IS-04 plugin with the host. |
| `const KINDS: [&str; 6] = ["nodes", "devices", "sources", "flows", "senders" …` (`store`) | The six IS-04 resource kinds, in their order on the bucket. |
| `fn start()` (`store`) | Loads the APIs added by hand, and starts the two Bonjour finders and the reader. |
| `fn control(d: &Map<String, Value>) -> Result<Value, String>` (`store`) | POST /api/is04 {add \| remove: "http://host:port"}: adds a Node API by hand ({add, query: true}: a Query API). |
| `fn start()` (`toolkit`) | Starts the watcher thread. |
| `fn status() -> Value` (`toolkit`) | GET /api/nmos-toolkit: the state, the fix and the links. |
| `fn devices() -> Vec<wbs_plugin::Device>` (`toolkit`) | Gives the toolkit's two containers as devices (GET /api/plugins): the nmos-cpp registry (:8010, announced by the Tap while it runs) and the AMWA testing tool (:5000). |
| `fn control(d: &Map<String, Value>) -> Result<Value, String>` (`toolkit`) | POST /api/nmos-toolkit {do: "install" \| "launch" \| "stop"}: starts the action in the background. |
| `fn start()` | Starts the finders and the toolkit's watcher. |

### Face

| Export | File | What it is |
|---|---|---|
| `const KINDS` | [web/explorer.ts](web/explorer.ts) | The kinds of the RESOURCES module, in the order of its keys. |
| `const explorer` | [web/explorer.ts](web/explorer.ts) | The one state of the explorer. |
| `class NmosExplorerView` | [web/index.ts](web/index.ts) | The view of NMOS EXPLORER. |

`data-*` handles (the code looks for them): `data-nmx-alarm`, `data-nmx-back`, `data-nmx-bars`, `data-nmx-fields`, `data-nmx-find`, `data-nmx-graph`, `data-nmx-kind`, `data-nmx-link`, `data-nmx-list`, `data-nmx-m`, `data-nmx-metering`, `data-nmx-name`, `data-nmx-node`, `data-nmx-page`, `data-nmx-res`, `data-nmx-s`, `data-nmx-title`, `data-nmx-total`, `data-nmx-turn`, `data-title`.

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-meter-ch`, `data-nmx-dead`, `data-rack-units`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

## Reuse it

<!-- made:reuse -->
- **As a crate**: the DSP is [`wbs-is04`](https://github.com/WardBeckSystems/N9012-NMOS-IS-04.WBSps.ca/tree/main/rust/src), in its own repo.
- **Its engine** is the plugin `is04` of the [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap): use it through the routes above.
- **As a face**: the XTM mounts this repo as `NMOS-Explorer.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder. The XTM uses it so (`src/app.ts`):

  ```ts
  mountLazy(nmosexplorerStageElement, () => import('../NMOS-Explorer.WBSps.ca/web'), (loaded, element) => new loaded.NmosExplorerView(element).build());
  ```
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

- **The data:** any program can read `GET /api/is04` (the resources) and `GET /api/mxl/explorer/flow` (the meter of a
  flow) on the Tap. The code that finds the nodes is the crate `wbs-is04` in NMOS-IS-04.WBSps.ca.
- **The face:** `new NmosExplorerView(element).build()` draws the three modules into an element of the XTM. It needs the
  XTM's screens, keys and meters (the imports at the top of `web/index.ts`).

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md). From the XTM's folder:

```sh
node tools/module-test.mjs NMOS-Explorer.WBSps.ca
```
<!-- /made:test -->

## Files

| File | Job |
|---|---|
| `web/index.ts` | The face: the three modules and their clicks |
| `web/explorer.ts` | The state: the polls of `/api/is04` and of the flow meter, only while the bucket shows |
| `web/nmos-explorer.css` | The face's layout |
| `module.json` | The cards of the modules: what each one is, its core code and its steps |
| `test/module-test.json` | The checks for `tools/module-test.mjs` (see [TEST.md](TEST.md)) |

## MIDI 2.0

The MIDI (Musical Instrument Digital Interface) 2.0 profile is a draft. It is not registered with the MIDI Association.
Read [midi/README.md](midi/README.md) and [midi/profile.json](midi/profile.json). The tool `tools/midi2_profiles.py`
(WBSps.ca) writes them. Do not edit them by hand.

The profile names the plugin `is04`, bucket CONTROL. It lists no parameters.

## Install and deploy

1. Install the Ward-Beck Audio Tap on your computer. On Linux, get the download from the
   [Tap README](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap#-quick-start) and run `bash install.sh`.
2. Open the XTM (Ward-Beck XTM console) at https://xtm.wbsps.ca.
3. Open **NMOS → NMOS EXPLORER**.

For a developer: the XTM builds the face. In the XTM folder, run `npm install`, then `npm run dev` for a local page or
`npm run build` to write `dist/`. The maintainer deploys the site with `python3 deploy.py` from the XTM folder. This
repo has no deploy step of its own.

## Licence

Licensed under the Apache License 2.0 (see LICENSE and NOTICE). © 2016 Tony Kuzub, contributor and maintainer.
