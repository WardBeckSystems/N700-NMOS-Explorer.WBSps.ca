/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The face of NMOS EXPLORER (NMOS → NMOS EXPLORER): each NMOS node that the Tap finds, the resources of a node, and the
 * picked resource.
 *
 * Why: the user asked for it (user, 2026-12-14: "MXL explorer should be duplicated into nmos as a whole new rack for NMOS
 * explorer"). It has the same three modules as MXL EXPLORER: a node is what a domain is there, a resource what a flow is.
 *
 * - NODES: a row for each node (ALL NODES first): a lamp (green: its API answers), its name (green = open) and its count
 *   of resources. A node API that does not answer is a row with a red lamp. Click a row to open the node.
 * - RESOURCES: five keys pick the kind (DEVICES … RECEIVERS) and show its count. A row for each resource: a lamp (green:
 *   a sender or receiver that is active; the other kinds: it is there), its name and its format or transport. FIND
 *   searches the names and the ids. BACK / NEXT turn the pages.
 * - RESOURCE: the picked resource: its fields, keys to its node, device, source, flow and sender (a step along the chain;
 *   BACK goes back), and for a resource of this Tap the peaks, the loudness and 5 minutes of history of its MXL flow.
 */
import { registerApiHover, type ApiTarget } from '../../src/app/api-hover';
import { dotName, setDotName, setDotAlarm, clearDotAlarm } from '../../src/views/xtm/lib/dot-name';
import { openDotKeyboard } from '../../src/views/xtm/lib/dot-keyboard';
import { esc } from '../../src/modules/wbs-module';
import { putText } from '../../src/modules/visible-loop';
import { Pod22Rack8 } from '../../src/meters/pod22';
import { drawGraph } from '../../src/modules/flow-meter';
import { explorer, KINDS, type AnyKind, type Kind, type Open } from './explorer';

/** The characters of a node's name, a resource's name, a RESOURCE screen and an alarm. */
const NODE_COLS = 22, RES_COLS = 34, SCREEN_COLS = 16, ALARM_COLS = 14;
/** The characters of the FIND screen, and of what can be typed on it. */
const FIND_COLS = 24, FIND_MAX = 40;

/** Gives a LUFS value for a dot screen, "--" for silence. */
const lu = (v: number | null): string => (v === null ? '--' : v.toFixed(1));
/** Gives the last part of an NMOS URN: "urn:x-nmos:format:audio" → "audio". */
const tail = (v: unknown): string => String(v ?? '').split(':').pop()!;

/** The steps along the chain: the key, and the kind and field that it opens. */
const LINKS: { key: string; kind: AnyKind; id: (o: Open) => string }[] = [
  { key: 'NODE', kind: 'nodes', id: (o) => (o.kind === 'nodes' ? '' : o.node) },
  { key: 'DEVICE', kind: 'devices', id: (o) => o.json.device_id ?? '' },
  { key: 'SOURCE', kind: 'sources', id: (o) => o.json.source_id ?? '' },
  { key: 'FLOW', kind: 'flows', id: (o) => o.json.flow_id ?? '' },
  { key: 'SENDER', kind: 'senders', id: (o) => o.json.subscription?.sender_id ?? '' },
];

/** Gives the lines of RESOURCE: [legend, value]. Why: each kind has its own fields. */
function fields(o: Open): [string, string][] {
  const j = o.json, out: [string, string][] = [['KIND', o.kind.slice(0, -1).toUpperCase()]];
  const add = (l: string, v: unknown) => { if (v !== undefined && v !== null && v !== '') out.push([l, String(v)]); };
  add('ABOUT', j.description);
  if (o.kind === 'nodes') {
    add('HOST', j.hostname); add('ADDRESS', j.href); add('API', (j.api?.versions ?? []).join(' '));
    add('CLOCK', (j.clocks ?? []).map((c: any) => `${c.name} ${c.ref_type}`).join(', '));
    add('PORTS', (j.interfaces ?? []).map((i: any) => i.name).join(', '));
  }
  if (o.kind === 'devices') { add('TYPE', tail(j.type)); add('HAS', o.sub.split(' · ').slice(1).join(', ')); add('CONTROLS', (j.controls ?? []).length || ''); }
  if (j.format) add('FORMAT', `${tail(j.format)}${j.media_type ? ` ${j.media_type}` : ''}`);
  if (j.sample_rate) add('RATE', `${j.sample_rate.numerator / (j.sample_rate.denominator ?? 1) / 1000} kHz${j.bit_depth ? ` ${j.bit_depth} bit` : ''}`);
  if (j.grain_rate) add('GRAINS/S', j.grain_rate.numerator / (j.grain_rate.denominator ?? 1));
  if (j.channels) add('CHANNELS', j.channels.length);
  if (j.caps?.media_types) add('TAKES', j.caps.media_types.join(' '));
  if (o.transport) { add('TRANSPORT', o.transport); add('STATE', o.active ? 'ACTIVE' : 'OFF'); }
  add('SDP', j.manifest_href);
  add('SEEN BY', o.from.join(', '));
  add('ID', o.id);
  return out;
}

/** Gives the HTML of the three modules. Why: the bay is drawn once; the polls fill it. */
function bayHtml(): string {
  const top = '<div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>N700</span></div>';
  const pager = (k: string) => `<div class="nmx-pager">
      <button type="button" class="wbs-key" data-nmx-turn="${k}:-1" title="The page before">BACK</button>
      <span class="nmx-page" data-nmx-page="${k}"></span>
      <button type="button" class="wbs-key" data-nmx-turn="${k}:1" title="The next page">NEXT</button></div>`;
  return `<div class="wbs-bay ir-bay nmx-bay">
    <section class="wbs-mod ir-mod nmx-mod nmx-nodes" data-rack-units="2" style="--rack-units:2" aria-label="NMOS nodes">${top}
      <div class="nmx-alarm" data-nmx-alarm="nodes"></div>
      <div class="wbs-mod-grp nmx-listgrp" data-title="NODES"><div class="nmx-list" data-nmx-list="nodes"></div></div>
      ${pager('nodes')}
      <div class="wbs-mod-does">IS-04 NODES</div>
    </section>
    <section class="wbs-mod ir-mod nmx-mod nmx-resources" data-rack-units="3" style="--rack-units:3" aria-label="NMOS resources">${top}
      <div class="nmx-kinds">${KINDS.map((k) => `<button type="button" class="wbs-key" data-nmx-kind="${k}" aria-pressed="false" title="The ${k} of the open node"><b>${k.toUpperCase()}</b><span data-nmx-total="${k}">--</span></button>`).join('')}</div>
      <div class="nmx-find" data-title="FIND"><span class="nmx-find-scr" data-nmx-find role="button" tabindex="0" title="Find words in the names, the second lines and the ids"></span></div>
      <div class="wbs-mod-grp nmx-listgrp" data-title="RESOURCES" data-nmx-title><div class="nmx-list" data-nmx-list="resources"></div></div>
      ${pager('resources')}
      <div class="wbs-mod-does">IS-04 RESOURCES</div>
    </section>
    <section class="wbs-mod ir-mod nmx-mod nmx-resource" data-rack-units="2" style="--rack-units:2" aria-label="NMOS resource">${top}
      <div class="wbs-mod-grp" data-title="RESOURCE"><span class="nmx-name" data-nmx-name></span></div>
      <div class="nmx-links">${LINKS.map((l) => `<button type="button" class="wbs-key" data-nmx-link="${l.key}" disabled>${l.key}</button>`).join('')}<button type="button" class="wbs-key" data-nmx-back title="The resource before" disabled>BACK</button></div>
      <div class="nmx-fields" data-nmx-fields></div>
      <div class="nmx-metering" data-nmx-metering hidden>
        <div class="wbs-mod-grp nmx-meter" data-title="PEAK"><div class="rc-tx-bars nmx-bars" data-nmx-bars></div></div>
        <div class="wbs-mod-grp" data-title="LOUDNESS LUFS"><div class="nmx-ms">
          <span data-nmx-m title="Momentary loudness (400 ms), LUFS"></span>
          <span data-nmx-s title="Short-term loudness (3 s), LUFS"></span></div></div>
        <div class="wbs-mod-grp nmx-graphgrp" data-title="5 MINUTES"><canvas class="nmx-graph" data-nmx-graph></canvas></div>
      </div>
      <div class="wbs-mod-does">IS-04 RESOURCE</div>
    </section>
  </div>`;
}

/** The view of NMOS EXPLORER. Why: the XTM shows it under NMOS → NMOS EXPLORER. */
export class NmosExplorerView {
  private nodePage = 0;
  private nodeRows = 8;
  private sig: Record<string, string> = {};
  private bars: Pod22Rack8 | null = null;
  private barsKey = '';

  constructor(private el: HTMLElement) {}

  /** Draws the bay and starts the polls while the view shows. */
  build(): this {
    this.el.innerHTML = bayHtml();
    explorer.onChange(() => this.paint());
    explorer.watch(this.el);
    this.el.addEventListener('click', (e) => this.click(e));
    this.el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).matches('[role="button"]')) { e.preventDefault(); this.click(e); } });
    new ResizeObserver(() => this.fit()).observe(this.el);
    registerApiHover((el) => this.apiOf(el));
    this.paint();
    return this;
  }

  /** Puts HTML into an element only when it changed. Why: a redraw would take the pointer's hover and the focus away. */
  private put(key: string, el: Element, html: string): void {
    if (this.sig[key] === html) return;
    this.sig[key] = html;
    el.innerHTML = html;
  }
  private q<T extends HTMLElement = HTMLElement>(s: string): T { return this.el.querySelector<T>(s)!; }

  /** Counts the rows that fit each list. Why: a page holds what fits, and the rack never scrolls. */
  private fit(): void {
    for (const k of ['nodes', 'resources'] as const) {
      const list = this.q(`[data-nmx-list="${k}"]`), row = list.querySelector<HTMLElement>('.nmx-row');
      if (!row || !list.clientHeight) continue;
      const n = Math.max(3, Math.min(200, Math.floor((list.clientHeight + 2) / (row.offsetHeight + 2))));
      if (k === 'resources') explorer.setRows(n);
      else if (n !== this.nodeRows) { this.nodeRows = n; this.paint(); }
    }
  }

  /** Draws the three modules from the state. */
  private paint(): void {
    const x = explorer;
    const off = x.online === 'no-tap' ? 'NO TAP' : x.online === 'no-nmos' ? 'NO NMOS: the Tap has no /api/is04' : '';
    this.el.querySelectorAll('.nmx-mod').forEach((m) => m.classList.toggle('ir-idle', !!off));
    const alarm = this.q('[data-nmx-alarm="nodes"]');
    if (off) setDotAlarm(alarm, off, ALARM_COLS); else clearDotAlarm(alarm);
    this.paintNodes();
    this.paintResources();
    this.paintResource();
    requestAnimationFrame(() => this.fit());
  }

  /** Writes a page screen and sets its two keys. */
  private pager(k: string, page: number, pages: number): void {
    setDotName(this.q(`[data-nmx-page="${k}"]`), `${page + 1}/${pages}`, 9, 'red');
    this.q<HTMLButtonElement>(`[data-nmx-turn="${k}:-1"]`).disabled = page === 0;
    this.q<HTMLButtonElement>(`[data-nmx-turn="${k}:1"]`).disabled = page >= pages - 1;
  }

  /** Fills NODES: ALL NODES, each node, then the node APIs that do not answer. */
  private paintNodes(): void {
    const x = explorer;
    const countOf = (from: string[]) => Math.max(0, ...x.apis.filter((a) => a.kind === 'node' && from.includes(a.name)).map((a) => a.count));
    const items = x.online !== 'yes' ? [] : [
      { id: '', label: x.reading && !x.nodes.length ? 'READING …' : 'ALL NODES', meta: String(x.nodes.length), lamp: x.nodes.length ? 'lit' : '', title: 'The resources of every node', dead: false },
      ...x.nodes.map((n) => ({ id: n.id, label: n.label, meta: String(countOf(n.from) || ''), lamp: 'lit', title: `${n.label}\n${n.sub}\nSeen by ${n.from.join(', ')}`, dead: false })),
      ...x.apis.filter((a) => a.error).map((a) => ({ id: a.base, label: a.name, meta: 'NO ANSWER', lamp: 'bad', title: `${a.base}: ${a.error}`, dead: true })),
    ];
    const pages = Math.max(1, Math.ceil(items.length / this.nodeRows));
    this.nodePage = Math.min(this.nodePage, pages - 1);
    this.pager('nodes', this.nodePage, pages);
    this.put('nodes', this.q('[data-nmx-list="nodes"]'), items.slice(this.nodePage * this.nodeRows, (this.nodePage + 1) * this.nodeRows).map((n) => {
      const on = !n.dead && n.id === x.node;
      return `<button type="button" class="nmx-row${on ? ' active' : ''}" ${n.dead ? 'data-nmx-dead' : `data-nmx-node="${esc(n.id)}"`} aria-pressed="${on}" title="${esc(n.title)}">
        <i class="nmx-lamp ${n.lamp}"></i>${dotName(n.label, NODE_COLS, '', on ? 'green' : 'red')}<span class="nmx-meta">${esc(n.meta)}</span></button>`;
    }).join(''));
  }

  /** Fills RESOURCES: the kind keys, FIND and a row for each resource of the page. */
  private paintResources(): void {
    const x = explorer;
    for (const k of KINDS) {
      const b = this.q(`[data-nmx-kind="${k}"]`), on = k === x.kind;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
      putText(this.q(`[data-nmx-total="${k}"]`), x.totals[k] === undefined ? '--' : String(x.totals[k]));
    }
    setDotName(this.q('[data-nmx-find]'), x.find || 'FIND', FIND_COLS, x.find ? 'green' : 'red');
    const node = x.nodes.find((n) => n.id === x.node);
    const grp = this.q('[data-nmx-title]');
    const t = `${x.kind.toUpperCase()}${x.find ? ` · ${x.list.total} FOUND` : ''}${node ? ` · ${node.label.toUpperCase()}` : ''}`;
    if (grp.dataset.title !== t) grp.dataset.title = t;
    this.pager('resources', x.list.page, x.list.pages);
    this.put('resources', this.q('[data-nmx-list="resources"]'), x.list.rows.map((r) => {
      const on = x.pick?.id === r.id && x.pick.kind === x.kind;
      const lit = r.active === undefined || r.active === null ? true : r.active;
      return `<button type="button" class="nmx-row${on ? ' active' : ''}" data-nmx-res="${esc(r.id)}" aria-pressed="${on}" title="${esc(`${r.label}\n${r.sub}\n${r.id}`)}">
        <i class="nmx-lamp${lit ? ' lit' : ''}"></i>${dotName(r.label, RES_COLS, '', on ? 'green' : 'red')}<span class="nmx-meta">${esc(r.sub)}</span></button>`;
    }).join(''));
  }

  /** Fills RESOURCE: the name, the chain keys, the fields and the meter of its flow. */
  private paintResource(): void {
    const x = explorer, o = x.open;
    const live = !!o && (o.active ?? true);
    setDotName(this.q('[data-nmx-name]'), o ? o.label : x.pick ? 'WAIT' : 'PICK A RESOURCE', SCREEN_COLS, live ? 'green' : 'red', 2);
    for (const l of LINKS) {
      const b = this.q<HTMLButtonElement>(`[data-nmx-link="${l.key}"]`), id = o ? l.id(o) : '';
      b.disabled = !id;
      b.title = id ? `Open its ${l.key.toLowerCase()} (${id})` : `It names no ${l.key.toLowerCase()}`;
    }
    this.q<HTMLButtonElement>('[data-nmx-back]').disabled = !x.trail.length;
    this.put('fields', this.q('[data-nmx-fields]'), o ? fields(o).map(([l, v]) => `<div title="${esc(v)}"><b>${l}</b><span>${esc(v)}</span></div>`).join('') : '<div><b>KIND</b><span>--</span></div>');

    const f = x.flow, on = !!x.flowId();
    this.q('[data-nmx-metering]').hidden = !on;
    if (!on) { this.barsKey = ''; return; }
    const audio = !!f && f.media_type.startsWith('audio');
    const ch = audio ? Math.max(1, Math.min(8, f!.channels)) : 2;
    const key = `${x.pick?.id}|${ch}`;
    if (key !== this.barsKey) {
      this.barsKey = key;
      const host = this.q('[data-nmx-bars]');
      host.innerHTML = Array.from({ length: Math.ceil(Math.max(ch, 2) / 2) }, (_, p) =>
        `<span class="rc-tx-pair">${[2 * p, 2 * p + 1].filter((c) => c < Math.max(ch, 2)).map((c) => `<div class="rc-tx-bar" data-meter-ch="${c}"></div>`).join('')}</span>`).join('');
      this.bars = new Pod22Rack8(host, 8, true);
    }
    const peaks = audio ? f!.peak_dbfs.map((p) => p ?? -120) : [];
    const tps = audio && f!.tp_dbtp ? f!.tp_dbtp.map((p, i) => p ?? peaks[i] ?? -120) : peaks;
    this.bars?.render(peaks.length ? { peak: tps, rms: peaks } : null);
    const ms = audio && !!f!.metering.source;
    setDotName(this.q('[data-nmx-m]'), x.flowError && !f ? x.flowError : `M ${ms ? lu(f!.momentary_lufs) : '--'}`, 10, ms && f!.momentary_lufs !== null ? 'green' : 'red');
    setDotName(this.q('[data-nmx-s]'), `S ${ms ? lu(f!.short_term_lufs) : '--'}`, 10, ms && f!.short_term_lufs !== null ? 'yellow' : 'red');
    drawGraph(this.q<HTMLCanvasElement>('[data-nmx-graph]'), x.points, f?.history.max ?? 1500);
  }

  /** Handles each click of the rack: one listener on the bay serves every row. */
  private click(e: Event): void {
    const t = e.target as HTMLElement, x = explorer;
    if (x.online !== 'yes') return;
    const at = (k: string) => t.closest<HTMLElement>(`[data-nmx-${k}]`);
    const turn = at('turn')?.dataset.nmxTurn?.split(':');
    if (turn) {
      if (turn[0] === 'resources') x.turn(+turn[1]!);
      else { this.nodePage = Math.max(0, this.nodePage + +turn[1]!); this.paint(); }
      return;
    }
    const node = at('node');
    if (node) { x.openNode(node.dataset.nmxNode!); return; }
    const kind = at('kind');
    if (kind) { x.setKind(kind.dataset.nmxKind as Kind); return; }
    const res = at('res');
    if (res) { x.openResource(x.kind, res.dataset.nmxRes!); return; }
    if (at('back')) { x.back(); return; }
    const link = LINKS.find((l) => l.key === at('link')?.dataset.nmxLink);
    if (link && x.open) { const id = link.id(x.open); if (id) x.openResource(link.kind, id); return; }
    if (at('find')) openDotKeyboard({ title: 'FIND', value: x.find, max: FIND_MAX, done: (q) => x.setFind(q) });
  }

  /** Gives the API call behind a control, for the API hover. The explorer only reads. */
  private apiOf(el: Element): ApiTarget | null {
    if (!this.el.contains(el)) return null;
    const h = el as HTMLElement, x = explorer;
    const get = (module: string, does: string, control: string, value: string, path: string): ApiTarget => ({ module, does, control, value, method: 'GET', path });
    const node = h.closest<HTMLElement>('[data-nmx-node]');
    if (node) { const n = x.nodes.find((r) => r.id === node.dataset.nmxNode); return get('N700 NMOS EXPLORER NODES', 'Each NMOS node that the Tap finds (Bonjour, registries, added by hand)', n?.label ?? 'ALL NODES', n?.sub ?? `${x.nodes.length} nodes`, `/api/is04?kind=nodes${n ? `&node=${n.id}` : ''}`); }
    const res = h.closest<HTMLElement>('[data-nmx-res], [data-nmx-kind]');
    if (res) { const r = x.list.rows.find((v) => v.id === res.dataset.nmxRes), k = res.dataset.nmxKind ?? x.kind; return get('N700 NMOS EXPLORER RESOURCES', 'The devices, sources, flows, senders and receivers (IS-04)', r?.label ?? k.toUpperCase(), r?.sub ?? `${x.totals[k as Kind] ?? '--'}`, `/api/is04?kind=${k}&rows=${x.rows}${x.node ? `&node=${x.node}` : ''}${r ? `&open=${k}/${r.id}` : ''}`); }
    if (h.closest('.nmx-resource') && x.pick) return get('N700 NMOS EXPLORER RESOURCE', 'The picked resource: each IS-04 field, and the meter of its MXL flow', x.open?.label ?? x.pick.id, x.open?.sub ?? '--', `/api/is04?open=${x.pick.kind}/${x.pick.id}`);
    return null;
  }
}
