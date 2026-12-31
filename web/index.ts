/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The face of NMOS (Networked Media Open Specifications) EXPLORER (NMOS → NMOS EXPLORER): each NMOS node that the Tap finds, the resources of a node, and the
 * picked resource.
 *
 * Why: the user asked for it (user, 2026-12-14, about the MXL (Media eXchange Layer) EXPLORER: "MXL explorer should be duplicated into nmos as a whole new rack for NMOS
 * explorer"). It has the same three modules as MXL EXPLORER: a node is what a domain is there, a resource what a flow is.
 *
 * - NODES: a row for each node (ALL NODES first): a lamp (green: its API (Application Programming Interface) answers), its name (green = open) and its count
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
import { putText } from '../../src/modules/visible-loop';
import { Pod22Rack8 } from '../../src/meters/pod22';
import { drawGraph } from '../../src/modules/flow-meter';
import { explorer, KINDS, type AnyKind, type Kind, type Open } from './explorer';
import { escapeMarkup } from '../../src/core/escape-markup';

/** The characters of a node's name, a resource's name, a RESOURCE screen and an alarm. */
/** A WebSocket transport is shown as WS and an icon (user, 2026-12-29), so that it takes less room. */
const shortTransport = (text: string): string => text.replace(/(urn:x-nmos:transport:)?websocket/gi, 'WS \u21c4');
const NODE_COLUMNS = 22, RESOURCE_COLUMNS = 34, SCREEN_COLUMNS = 16, ALARM_COLUMNS = 14;
/** The characters of the FIND screen, and of what can be typed on it. */
const FIND_COLUMNS = 24, FIND_MAXIMUM = 40;

/** Gives a LUFS (Loudness Units relative to Full Scale) value for a dot screen, "--" for silence. */
const loudnessText = (loudness: number | null): string => (loudness === null ? '--' : loudness.toFixed(1));
/** Gives the last part of an NMOS URN (Uniform Resource Name): "urn:x-nmos:format:audio" → "audio". */
const tail = (urn: unknown): string => String(urn ?? '').split(':').pop()!;

/** The steps along the chain: the key, and the kind and field that it opens. */
const LINKS: { key: string; kind: AnyKind; id: (opened: Open) => string }[] = [
  { key: 'NODE', kind: 'nodes', id: (opened) => (opened.kind === 'nodes' ? '' : opened.node) },
  { key: 'DEVICE', kind: 'devices', id: (opened) => opened.json.device_id ?? '' },
  { key: 'SOURCE', kind: 'sources', id: (opened) => opened.json.source_id ?? '' },
  { key: 'FLOW', kind: 'flows', id: (opened) => opened.json.flow_id ?? '' },
  { key: 'SENDER', kind: 'senders', id: (opened) => opened.json.subscription?.sender_id ?? '' },

];

/** Gives the lines of RESOURCE: [legend, value]. Why: each kind has its own fields. */
function fields(opened: Open): [string, string][] {
  const resource = opened.json, out: [string, string][] = [['KIND', opened.kind.slice(0, -1).toUpperCase()]];
  const add = (legend: string, value: unknown) => { if (value !== undefined && value !== null && value !== '') out.push([legend, String(value)]); };
  add('ABOUT', resource.description);
  if (opened.kind === 'nodes') {
    add('HOST', resource.hostname); add('ADDRESS', resource.href); add('API', (resource.api?.versions ?? []).join(' '));
    add('CLOCK', (resource.clocks ?? []).map((clock: any) => `${clock.name} ${clock.ref_type}`).join(', '));
    add('PORTS', (resource.interfaces ?? []).map((networkInterface: any) => networkInterface.name).join(', '));
  }
  if (opened.kind === 'devices') { add('TYPE', tail(resource.type)); add('HAS', opened.sub.split(' · ').slice(1).join(', ')); add('CONTROLS', (resource.controls ?? []).length || ''); }
  if (resource.format) add('FORMAT', `${tail(resource.format)}${resource.media_type ? ` ${resource.media_type}` : ''}`);
  if (resource.sample_rate) add('RATE', `${resource.sample_rate.numerator / (resource.sample_rate.denominator ?? 1) / 1000} kHz${resource.bit_depth ? ` ${resource.bit_depth} bit` : ''}`);
  if (resource.grain_rate) add('GRAINS/S', resource.grain_rate.numerator / (resource.grain_rate.denominator ?? 1));
  if (resource.channels) add('CHANNELS', resource.channels.length);
  if (resource.caps?.media_types) add('TAKES', resource.caps.media_types.join(' '));
  if (opened.transport) { add('TRANSPORT', shortTransport(opened.transport)); add('STATE', opened.active ? 'ACTIVE' : 'OFF'); }
  add('SDP', resource.manifest_href);
  add('SEEN BY', opened.from.join(', '));
  add('ID', opened.id);
  return out;
}

/** Gives the HTML of the three modules. Why: the bay is drawn once; the polls fill it. */
function bayHtml(): string {
  const top = '<div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>N700</span></div>';
  const pager = (list: string) => `<div class="nmx-pager">
      <button type="button" class="wbs-key" data-nmx-turn="${list}:-1" title="The page before">BACK</button>
      <span class="nmx-page" data-nmx-page="${list}"></span>
      <button type="button" class="wbs-key" data-nmx-turn="${list}:1" title="The next page">NEXT</button></div>`;
  return `<div class="wbs-bay ir-bay nmx-bay">
    <section class="wbs-mod ir-mod nmx-mod nmx-nodes" data-rack-units="2" style="--rack-units:2" aria-label="NMOS nodes">${top}
      <div class="nmx-alarm" data-nmx-alarm="nodes"></div>
      <div class="wbs-mod-grp nmx-listgrp" data-title="NODES"><div class="nmx-list" data-nmx-list="nodes"></div></div>
      ${pager('nodes')}
      <div class="wbs-mod-does">IS-04 NODES</div>
    </section>
    <section class="wbs-mod ir-mod nmx-mod nmx-resources" data-rack-units="3" style="--rack-units:3" aria-label="NMOS resources">${top}
      <div class="nmx-kinds">${KINDS.map((kind) => `<button type="button" class="wbs-key" data-nmx-kind="${kind}" aria-pressed="false" title="The ${kind} of the open node"><b>${kind.toUpperCase()}</b><span data-nmx-total="${kind}">--</span></button>`).join('')}</div>
      <div class="nmx-find" data-title="FIND"><span class="nmx-find-scr" data-nmx-find role="button" tabindex="0" title="Find words in the names, the second lines and the ids"></span></div>
      <div class="wbs-mod-grp nmx-listgrp" data-title="RESOURCES" data-nmx-title><div class="nmx-list" data-nmx-list="resources"></div></div>
      ${pager('resources')}
      <div class="wbs-mod-does">IS-04 RESOURCES</div>
    </section>
    <section class="wbs-mod ir-mod nmx-mod nmx-resource" data-rack-units="2" style="--rack-units:2" aria-label="NMOS resource">${top}
      <div class="wbs-mod-grp" data-title="RESOURCE"><span class="nmx-name" data-nmx-name></span></div>
      <div class="nmx-links">${LINKS.map((link) => `<button type="button" class="wbs-key" data-nmx-link="${link.key}" disabled>${link.key}</button>`).join('')}<button type="button" class="wbs-key" data-nmx-back title="The resource before" disabled>BACK</button></div>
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

/** The view of NMOS EXPLORER. Why: the XTM (Ward-Beck XTM console) shows it under NMOS → NMOS EXPLORER. */
export class NmosExplorerView {
  private nodePage = 0;
  private nodeRows = 8;
  private signature: Record<string, string> = {};
  private bars: Pod22Rack8 | null = null;
  private barsKey = '';

  constructor(private host: HTMLElement) {}

  /** Draws the bay and starts the polls while the view shows. */
  build(): this {
    this.host.innerHTML = bayHtml();
    explorer.onChange(() => this.paint());
    explorer.watch(this.host);
    this.host.addEventListener('click', (clickEvent) => this.click(clickEvent));
    this.host.addEventListener('keydown', (keyEvent) => { if ((keyEvent.key === 'Enter' || keyEvent.key === ' ') && (keyEvent.target as HTMLElement).matches('[role="button"]')) { keyEvent.preventDefault(); this.click(keyEvent); } });
    new ResizeObserver(() => this.fit()).observe(this.host);
    registerApiHover((element) => this.apiOf(element));
    this.paint();
    return this;
  }

  /** Puts HTML (HyperText Markup Language) into an element only when it changed. Why: a redraw would take the pointer's hover and the focus away. */
  private put(key: string, element: Element, html: string): void {
    if (this.signature[key] === html) return;
    this.signature[key] = html;
    element.innerHTML = html;
  }
  private find<Found extends HTMLElement = HTMLElement>(selector: string): Found { return this.host.querySelector<Found>(selector)!; }

  /** Counts the rows that fit each list. Why: a page holds what fits, and the rack never scrolls. */
  private fit(): void {
    for (const listName of ['nodes', 'resources'] as const) {
      const list = this.find(`[data-nmx-list="${listName}"]`), row = list.querySelector<HTMLElement>('.nmx-row');
      if (!row || !list.clientHeight) continue;
      const rowCount = Math.max(3, Math.min(200, Math.floor((list.clientHeight + 2) / (row.offsetHeight + 2))));
      if (listName === 'resources') explorer.setRows(rowCount);
      else if (rowCount !== this.nodeRows) { this.nodeRows = rowCount; this.paint(); }
    }
  }

  /** Draws the three modules from the state. */
  private paint(): void {
    const state = explorer;
    const off = state.online === 'no-tap' ? 'NO TAP' : state.online === 'no-nmos' ? 'NO NMOS: the Tap has no /api/is04' : '';
    this.host.querySelectorAll('.nmx-mod').forEach((module) => module.classList.toggle('ir-idle', !!off));
    const alarm = this.find('[data-nmx-alarm="nodes"]');
    if (off) setDotAlarm(alarm, off, ALARM_COLUMNS); else clearDotAlarm(alarm);
    this.paintNodes();
    this.paintResources();
    this.paintResource();
    requestAnimationFrame(() => this.fit());
  }

  /** Writes a page screen and sets its two keys. */
  private pager(list: string, page: number, pages: number): void {
    setDotName(this.find(`[data-nmx-page="${list}"]`), `${page + 1}/${pages}`, 9, 'red');
    this.find<HTMLButtonElement>(`[data-nmx-turn="${list}:-1"]`).disabled = page === 0;
    this.find<HTMLButtonElement>(`[data-nmx-turn="${list}:1"]`).disabled = page >= pages - 1;
  }

  /** Fills NODES: ALL NODES, each node, then the node APIs that do not answer. */
  private paintNodes(): void {
    const state = explorer;
    const countOf = (from: string[]) => Math.max(0, ...state.apis.filter((api) => api.kind === 'node' && from.includes(api.name)).map((api) => api.count));
    const items = state.online !== 'yes' ? [] : [
      { id: '', label: state.reading && !state.nodes.length ? 'READING …' : 'ALL NODES', meta: String(state.nodes.length), lamp: state.nodes.length ? 'lit' : '', title: 'The resources of every node', dead: false },
      ...state.nodes.map((node) => ({ id: node.id, label: node.label, meta: String(countOf(node.from) || ''), lamp: 'lit', title: `${node.label}\n${node.sub}\nSeen by ${node.from.join(', ')}`, dead: false })),
      ...state.apis.filter((api) => api.error).map((api) => ({ id: api.base, label: api.name, meta: 'NO ANSWER', lamp: 'bad', title: `${api.base}: ${api.error}`, dead: true })),
    ];
    const pages = Math.max(1, Math.ceil(items.length / this.nodeRows));
    this.nodePage = Math.min(this.nodePage, pages - 1);
    this.pager('nodes', this.nodePage, pages);
    this.put('nodes', this.find('[data-nmx-list="nodes"]'), items.slice(this.nodePage * this.nodeRows, (this.nodePage + 1) * this.nodeRows).map((item) => {
      const on = !item.dead && item.id === state.node;
      return `<button type="button" class="nmx-row${on ? ' active' : ''}" ${item.dead ? 'data-nmx-dead' : `data-nmx-node="${escapeMarkup(item.id)}"`} aria-pressed="${on}" title="${escapeMarkup(item.title)}">
        <i class="nmx-lamp ${item.lamp}"></i>${dotName(item.label, NODE_COLUMNS, '', item.dead ? 'red' : 'green')}<span class="nmx-meta">${escapeMarkup(item.meta)}</span></button>`;
    }).join(''));
  }

  /** Fills RESOURCES: the kind keys, FIND and a row for each resource of the page. */
  private paintResources(): void {
    const state = explorer;
    for (const kind of KINDS) {
      const button = this.find(`[data-nmx-kind="${kind}"]`), on = kind === state.kind;
      button.classList.toggle('active', on);
      button.setAttribute('aria-pressed', String(on));
      putText(this.find(`[data-nmx-total="${kind}"]`), state.totals[kind] === undefined ? '--' : String(state.totals[kind]));
    }
    setDotName(this.find('[data-nmx-find]'), state.find || 'FIND', FIND_COLUMNS, state.find ? 'green' : 'red');
    const node = state.nodes.find((candidate) => candidate.id === state.node);
    const group = this.find('[data-nmx-title]');
    const title = `${state.kind.toUpperCase()}${state.find ? ` · ${state.list.total} FOUND` : ''}${node ? ` · ${node.label.toUpperCase()}` : ''}`;
    if (group.dataset.title !== title) group.dataset.title = title;
    this.pager('resources', state.list.page, state.list.pages);
    this.put('resources', this.find('[data-nmx-list="resources"]'), state.list.rows.map((row) => {
      const on = state.pick?.id === row.id && state.pick.kind === state.kind;
      const lit = row.active === undefined || row.active === null ? true : row.active;
      return `<button type="button" class="nmx-row${on ? ' active' : ''}" data-nmx-res="${escapeMarkup(row.id)}" aria-pressed="${on}" title="${escapeMarkup(`${row.label}\n${row.sub}\n${row.id}`)}">
        <i class="nmx-lamp${lit ? ' lit' : ''}"></i>${dotName(row.label, RESOURCE_COLUMNS, '', lit ? 'green' : 'red')}<span class="nmx-meta">${escapeMarkup(shortTransport(row.sub))}</span></button>`;
    }).join(''));
  }

  /** Fills RESOURCE: the name, the chain keys, the fields and the meter of its flow. */
  private paintResource(): void {
    const state = explorer, opened = state.open;
    const live = !!opened && (opened.active ?? true);
    setDotName(this.find('[data-nmx-name]'), opened ? opened.label : state.pick ? 'WAIT' : 'PICK A RESOURCE', SCREEN_COLUMNS, live ? 'green' : 'red', 2);
    for (const link of LINKS) {
      const button = this.find<HTMLButtonElement>(`[data-nmx-link="${link.key}"]`), id = opened ? link.id(opened) : '';
      button.disabled = !id;
      button.title = id ? `Open its ${link.key.toLowerCase()} (${id})` : `It names no ${link.key.toLowerCase()}`;
    }
    this.find<HTMLButtonElement>('[data-nmx-back]').disabled = !state.trail.length;
    this.put('fields', this.find('[data-nmx-fields]'), opened ? fields(opened).map(([legend, value]) => `<div title="${escapeMarkup(value)}"><b>${legend}</b><span>${escapeMarkup(value)}</span></div>`).join('') : '<div><b>KIND</b><span>--</span></div>');

    const flow = state.flow, on = !!state.flowId();
    this.find('[data-nmx-metering]').hidden = !on;
    if (!on) { this.barsKey = ''; return; }
    const audio = !!flow && flow.media_type.startsWith('audio');
    const channels = audio ? Math.max(1, Math.min(8, flow!.channels)) : 2;
    const key = `${state.pick?.id}|${channels}`;
    if (key !== this.barsKey) {
      this.barsKey = key;
      const host = this.find('[data-nmx-bars]');
      host.innerHTML = Array.from({ length: Math.ceil(Math.max(channels, 2) / 2) }, (_, pair) =>
        `<span class="rc-tx-pair">${[2 * pair, 2 * pair + 1].filter((channel) => channel < Math.max(channels, 2)).map((channel) => `<div class="rc-tx-bar" data-meter-ch="${channel}"></div>`).join('')}</span>`).join('');
      this.bars = new Pod22Rack8(host, 8, true);
    }
    const peaks = audio ? flow!.peak_dbfs.map((peak) => peak ?? -120) : [];
    const truePeaks = audio && flow!.tp_dbtp ? flow!.tp_dbtp.map((truePeak, channel) => truePeak ?? peaks[channel] ?? -120) : peaks;
    this.bars?.render(peaks.length ? { peak: truePeaks, rms: peaks } : null);
    const metered = audio && !!flow!.metering.source;
    setDotName(this.find('[data-nmx-m]'), state.flowError && !flow ? state.flowError : `M ${metered ? loudnessText(flow!.momentary_lufs) : '--'}`, 10, metered && flow!.momentary_lufs !== null ? 'green' : 'red');
    setDotName(this.find('[data-nmx-s]'), `S ${metered ? loudnessText(flow!.short_term_lufs) : '--'}`, 10, metered && flow!.short_term_lufs !== null ? 'yellow' : 'red');
    drawGraph(this.find<HTMLCanvasElement>('[data-nmx-graph]'), state.points, flow?.history.max ?? 1500);
  }

  /** Handles each click of the rack: one listener on the bay serves every row. */
  private click(clickEvent: Event): void {
    const target = clickEvent.target as HTMLElement, state = explorer;
    if (state.online !== 'yes') return;
    const at = (name: string) => target.closest<HTMLElement>(`[data-nmx-${name}]`);
    const turn = at('turn')?.dataset.nmxTurn?.split(':');
    if (turn) {
      if (turn[0] === 'resources') state.turn(+turn[1]!);
      else { this.nodePage = Math.max(0, this.nodePage + +turn[1]!); this.paint(); }
      return;
    }
    const node = at('node');
    if (node) { state.openNode(node.dataset.nmxNode!); return; }
    const kind = at('kind');
    if (kind) { state.setKind(kind.dataset.nmxKind as Kind); return; }
    const resource = at('res');
    if (resource) { state.openResource(state.kind, resource.dataset.nmxRes!); return; }
    if (at('back')) { state.back(); return; }
    const link = LINKS.find((candidate) => candidate.key === at('link')?.dataset.nmxLink);
    if (link && state.open) { const id = link.id(state.open); if (id) state.openResource(link.kind, id); return; }
    if (at('find')) openDotKeyboard({ title: 'FIND', value: state.find, maximum: FIND_MAXIMUM, done: (words) => state.setFind(words) });
  }

  /** Gives the API call behind a control, for the API hover. The explorer only reads. */
  private apiOf(element: Element): ApiTarget | null {
    if (!this.host.contains(element)) return null;
    const control = element as HTMLElement, state = explorer;
    const get = (module: string, does: string, controlName: string, value: string, path: string): ApiTarget => ({ module, does, control: controlName, value, method: 'GET', path });
    const node = control.closest<HTMLElement>('[data-nmx-node]');
    if (node) { const found = state.nodes.find((row) => row.id === node.dataset.nmxNode); return get('N700 NMOS EXPLORER NODES', 'Each NMOS node that the Tap finds (Bonjour, registries, added by hand)', found?.label ?? 'ALL NODES', found?.sub ?? `${state.nodes.length} nodes`, `/api/is04?kind=nodes${found ? `&node=${found.id}` : ''}`); }
    const resource = control.closest<HTMLElement>('[data-nmx-res], [data-nmx-kind]');
    if (resource) { const row = state.list.rows.find((candidate) => candidate.id === resource.dataset.nmxRes), kind = resource.dataset.nmxKind ?? state.kind; return get('N700 NMOS EXPLORER RESOURCES', 'The devices, sources, flows, senders and receivers (IS-04)', row?.label ?? kind.toUpperCase(), row?.sub ?? `${state.totals[kind as Kind] ?? '--'}`, `/api/is04?kind=${kind}&rows=${state.rows}${state.node ? `&node=${state.node}` : ''}${row ? `&open=${kind}/${row.id}` : ''}`); }
    if (control.closest('.nmx-resource') && state.pick) return get('N700 NMOS EXPLORER RESOURCE', 'The picked resource: each IS-04 field, and the meter of its MXL flow', state.open?.label ?? state.pick.id, state.open?.sub ?? '--', `/api/is04?open=${state.pick.kind}/${state.pick.id}`);
    return null;
  }
}
