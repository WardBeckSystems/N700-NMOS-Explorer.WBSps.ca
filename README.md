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

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

- N700 NMOS Explorer Nodes
- N700 NMOS Explorer Resources
- N700 NMOS Explorer Resource

### N700 NMOS Explorer Nodes

#### What it is for

This module lists each NMOS node that the Audio Tap finds. NMOS (Networked Media Open Specifications) is the way that network media equipment tells what it has. Start here when you want to look into one device.

#### How it works

The Tap finds nodes by Bonjour, from registries and from addresses added by hand. It reads each one again every 20 s while you look. The node that you pick here sets what IS-04 RESOURCES lists, and it opens in IS-04 RESOURCE. The three modules only read.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Alarm screen** | Shows NO TAP or NO NMOS when the list cannot be read. It is dark in normal use. |
| 2 | **NODES** | Lists ALL NODES first, then each node with its number of resources. A green lamp means that the node is there. A red lamp and NO ANSWER mean that an address does not answer. Push a line to open that node. |
| 3 | **BACK** | Shows the page before. |
| 4 | **Page screen** | Shows the page and the number of pages. |
| 5 | **NEXT** | Shows the next page. |

#### How to open one node

1. Find the name of the device in NODES. Push NEXT if necessary.
2. Push its line.
3. Look at IS-04 RESOURCES beside it.
4. Push ALL NODES to go back to the full list.

**Result:** IS-04 RESOURCES shows only the parts of that node, and IS-04 RESOURCE shows its fields.

#### How to find out why a node does not answer

1. Look for a line with a red lamp and NO ANSWER.
2. Hold the pointer on the line.
3. Read the address and the cause.
4. Make sure that the device has power and that its network cable is in.

**Result:** The line becomes green when the device answers again.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The alarm screen shows NO TAP. | The Audio Tap does not run on this computer. | Start the Ward-Beck Audio Tap on this computer. If you do not have it, push the NO TAP screen to download it. |
| The alarm screen shows NO NMOS. | The Tap runs, but it has no NMOS IS-04 part. | Install a full version of the Audio Tap. |
| A device is not in the list. | It does not announce itself, and no registry has it. | Type its address in IS-04 DISCOVERY on the NMOS IS-04 tab, and push ADD there. |

### N700 NMOS Explorer Resources

#### What it is for

This module lists what is in a node: its devices, sources, flows, senders and receivers. Use it to find one sender or receiver among many.

#### How it works

The list follows the node that you pick in IS-04 NODES. With ALL NODES it shows the resources of the whole network. The keys at the top select one kind, and FIND makes the list shorter. A picked line opens in IS-04 RESOURCE.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **DEVICES, SOURCES, FLOWS, SENDERS and RECEIVERS** | Select the kind that the list shows. The number on each key is the count of that kind. The list starts at SENDERS. |
| 2 | **FIND** | Opens a keyboard for a search of 40 characters at most. It looks in the names, the second lines and the identifiers. An empty search shows all lines again. |
| 3 | **RESOURCES** | Lists the resources of the kind that you selected. The title shows the kind, the number found and the node. The lamp of a sender or receiver is green while it is active. Push a line to pick it. |
| 4 | **BACK** | Shows the page before. |
| 5 | **Page screen** | Shows the page and the number of pages. |
| 6 | **NEXT** | Shows the next page. |

#### How to find a sender by its name

1. Push ALL NODES in IS-04 NODES.
2. Push SENDERS.
3. Push FIND and type a part of the name.
4. Push the line of the sender.

**Result:** IS-04 RESOURCE shows the sender with its address, format and state.

#### How to see which receivers of a device are on

1. Push the device in IS-04 NODES.
2. Push RECEIVERS.
3. Look at the lamps in the list.

**Result:** A green lamp is an active receiver. A dark lamp is a receiver that is off.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The list is empty, but the node has resources. | A search is still active, or the wrong kind is selected. | Push FIND and clear the words. Then push the other kinds and read their numbers. |
| All numbers show --. | The Tap has not read the node yet, or it does not run. | Wait some seconds. Then look at the alarm screen of IS-04 NODES. |
| A line goes away. | The Tap did not see that resource for 1 min. | Make sure that the device has power and is on the network. |

### N700 NMOS Explorer Resource

#### What it is for

This module shows all about one resource: its fields and the parts that belong to it. For a flow of this Tap it also shows the level and the loudness.

#### How it works

A resource names the next one in its chain: a sender names its flow, a flow names its source, and a source names its device. The link keys follow these names. The meters work only for resources of this Audio Tap, because the Tap can read that sound directly.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **RESOURCE** | Shows the name of the open resource. It is green, or red when the resource is off. |
| 2 | **NODE, DEVICE, SOURCE, FLOW and SENDER** | Open the part that this resource names. A key does not operate when the resource names no such part. |
| 3 | **BACK** | Opens the resource that you looked at before. It keeps the last 30. |
| 4 | **Fields** | Show the facts of the resource, such as FORMAT, RATE, CHANNELS, TRANSPORT, STATE, SDP and ID. SDP (Session Description Protocol) is the address of the file that describes the stream. |
| 5 | **PEAK** | Only for a resource of this Tap. Shows the peak level of the flow, 8 channels at most. |
| 6 | **LOUDNESS LUFS** | Only for a resource of this Tap. M is the momentary loudness of 400 ms. S is the short-term loudness of 3 s. Both are in LUFS (Loudness Units relative to Full Scale). |
| 7 | **5 MINUTES** | Only for a resource of this Tap. Draws the last five minutes of the flow. |

#### How to follow a sender back to its device

1. Push SENDERS in IS-04 RESOURCES and pick a sender.
2. Push FLOW and read the format and rate.
3. Push SOURCE, then push DEVICE.
4. Push BACK to go back one resource at a time.

**Result:** You know which device makes the stream and in which format.

#### How to make sure that a sender of this Tap has sound

1. Pick the sender of this Tap in IS-04 RESOURCES.
2. Look at PEAK.
3. Read M and S at LOUDNESS LUFS.

**Result:** The bars move when the flow has sound.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The meters are not there. | The resource belongs to another device, or it carries no flow. | Pick a sender or flow of this Tap. For another device, first receive its stream in the Tap. |
| The loudness screen shows NOT ON AIR. | Nothing uses that flow now, so it has no sound. | Route the flow to a destination, and look again. |
| The screen stays at PICK A RESOURCE. | No line is picked. | Push a line in IS-04 RESOURCES or IS-04 NODES. |

#### Good to know

- This module cannot connect a sender to a receiver. It only reads.
<!-- /made:manual -->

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
