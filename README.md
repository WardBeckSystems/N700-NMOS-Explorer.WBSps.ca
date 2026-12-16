# NMOS EXPLORER: the NMOS nodes and what is in them

NMOS-Explorer.WBSps.ca lists each AMWA NMOS node that the Ward-Beck Audio Tap finds, the resources of a node, and the
picked resource with its fields, its peaks and its loudness.

- The XTM shows it under **NMOS → NMOS EXPLORER**.
- The user asked for it (user, 2026-12-14: "MXL explorer should be duplicated into nmos as a whole new rack for NMOS
  explorer"). It has the same three modules as
  [MXL EXPLORER](https://github.com/WardBeckSystems/MXL-Explorer.WBSps.ca): a node is what a domain is there.
- This repo holds the face only. The Tap finds and reads the nodes in
  [NMOS-IS-04.WBSps.ca](https://github.com/WardBeckSystems/NMOS-IS-04.WBSps.ca) (`GET /api/is04`), and meters a flow
  in MXL-Explorer.WBSps.ca (`GET /api/mxl/explorer/flow`).

| Module | What it does |
|---|---|
| **NODES** | A row for each node. |
| **RESOURCES** | A row for each device, source, flow, sender or receiver of the open node. |
| **RESOURCE** | The picked resource: its fields, the steps to its node, device, source, flow and sender, and its meter. |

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

## Files

| File | Job |
|---|---|
| `web/index.ts` | The face: the three modules and their clicks |
| `web/explorer.ts` | The state: the polls of `/api/is04` and of the flow meter, only while the bucket shows |
| `web/nmos-explorer.css` | The face's layout |
| `test/module-test.json` | The checks for `tools/module-test.mjs` (see [TEST.md](TEST.md)) |

## Licence

Licensed under the Apache License 2.0 (see LICENSE and NOTICE). © 2016 Tony Kuzub, contributor and maintainer.
