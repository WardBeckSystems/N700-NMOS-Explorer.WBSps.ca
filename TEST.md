# Test: NMOS EXPLORER

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca)):

```sh
node tools/module-test.mjs NMOS-Explorer.WBSps.ca
```

| Check | What it checks |
|---|---|
| The XTM, headless, on NMOS → NMOS EXPLORER | 3 modules: `.nmx-nodes`, `.nmx-resources`, `.nmx-resource`, each with the model number N700, and five kind keys |
| `GET /api/is04` (only when the Tap answers) | The keys `apis`, `kinds`, `open` |

## Test by hand

1. Open NMOS → NMOS EXPLORER. Make sure that NODES lists this Tap's nodes with green lamps.
2. Click a node. Make sure that the five counts and the list change to that node's resources.
3. Push SENDERS, click FIND and type `BUS`. Make sure that only senders with that word show.
4. Pick a sender. Push FLOW, then SOURCE, then DEVICE. Make sure that RESOURCE shows each. Push BACK three times.
5. Pick a sender of this Tap that carries sound. Make sure that its bars, M, S and the graph move.

Last test by hand: not recorded.
