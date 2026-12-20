/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The state of NMOS (Networked Media Open Specifications) EXPLORER in the XTM (Ward-Beck XTM console): what GET
 * /api/is04 lists (the nodes, one kind of resource, the picked resource), and the meter of the picked resource's MXL
 * (Media eXchange Layer) flow (GET /api/mxl/explorer/flow) when it is on this machine.
 *
 * Why a separate file: the face (index.ts) draws the modules, and this file talks to the Tap. The polls run only while
 * the rack shows ("lazy off screen"). The Tap reads the nodes (NMOS-IS-04.WBSps.ca), and only while something asks.
 */
import { ShownTimer } from '../../src/modules/visible-loop';
import { tapBase } from '../../src/core/tap-base';
import type { FlowDetail, Point } from '../../src/modules/flow-meter';

/** The address of the Tap. */
const DAEMON = tapBase();

/** The kinds of the RESOURCES module, in the order of its keys. */
export const KINDS = ['devices', 'sources', 'flows', 'senders', 'receivers'] as const;
export type Kind = (typeof KINDS)[number];
export type AnyKind = Kind | 'nodes';

/** One row of a list, as GET /api/is04 gives it. Its field names are the reply's own (representation). */
export interface Row {
  id: string; label: string; sub: string; node: string; mine: boolean; from: string[];
  active?: boolean; transport?: string; conn?: string; sender_id?: string | null;
}
/** The opened resource: its row, its kind and all its IS-04 fields. */
export interface Open extends Row { kind: AnyKind; json: Record<string, any> }
/** One API (Application Programming Interface) that the Tap reads. Its field names are the reply's own (representation). */
export interface Api { kind: 'node' | 'query'; base: string; name: string; ver: string | null; count: number; error: string | null }
/** One page of a kind. */
interface Page { total: number; page: number; pages: number; rows: Row[] }

/** Where the Tap stands. */
export type Online = 'yes' | 'no-tap' | 'no-nmos';

/** The tag of the Tap's own resources: the MXL flow that they are. */
const FLOW_TAG = 'urn:x-wbs:mxl-flow';
const none = (): Page => ({ total: 0, page: 0, pages: 1, rows: [] });

/** The state: the lists each 2 seconds, the counts each 10 seconds, the meter each 250 milliseconds. */
class ExplorerState {
  online: Online = 'no-tap';
  reading = false;
  apis: Api[] = [];
  nodes: Row[] = [];
  /** The number of resources of each kind, of the open node. */
  totals: Partial<Record<Kind, number>> = {};
  list: Page = none();
  kind: Kind = 'senders';
  /** The open node ('' = all). */
  node = '';
  /** The words of FIND. */
  find = '';
  page = 0;
  rows = 12;
  /** The picked resource, the one before it, and what it says. */
  pick: { kind: AnyKind; id: string } | null = null;
  trail: { kind: AnyKind; id: string }[] = [];
  open: Open | null = null;
  /** The meter of the picked resource's flow. */
  flow: FlowDetail | null = null;
  points: Point[] = [];
  flowError = '';
  private next: number | null = null;
  private domain = '';
  private listeners = new Set<() => void>();
  private busy = { list: false, flow: false };
  private ask = 0;
  private listTimer = new ShownTimer(2000, () => void this.poll());
  private countTimer = new ShownTimer(10_000, () => void this.count());
  private flowTimer = new ShownTimer(250, () => void this.pollFlow());

  /** Adds a listener that runs after each reply. */
  onChange(listener: () => void): () => void { this.listeners.add(listener); return () => this.listeners.delete(listener); }
  private emit(): void { this.listeners.forEach((listener) => listener()); }
  /** Polls only while `element` shows. */
  watch(element: Element): void { this.listTimer.watch(element); this.countTimer.watch(element); this.flowTimer.watch(element); }

  /** Gives one reply of GET /api/is04. */
  private async get(query: Record<string, string | number>): Promise<any> {
    const response = await fetch(`${DAEMON}/api/is04?${new URLSearchParams(Object.entries(query).filter(([, value]) => value !== '').map(([key, value]) => [key, String(value)]))}`, { cache: 'no-store' });
    if (!response.ok) throw response.status;
    return response.json();
  }

  /** Reads the nodes, the page of the list and the picked resource. A change while it runs asks again. */
  async poll(): Promise<void> {
    if (this.busy.list) return;
    this.busy.list = true;
    const ask = this.ask;
    try {
      const kind = this.kind;
      const open = this.pick ? `${this.pick.kind}/${this.pick.id}` : '';
      const [nodesReply, listReply] = await Promise.all([
        this.get({ kind: 'nodes', rows: 200 }),
        this.get({ kind, rows: this.rows, [kind]: this.page, node: this.node, q: this.find, open }),
      ]);
      this.online = 'yes';
      this.reading = !!listReply.reading;
      this.apis = nodesReply.apis ?? [];
      this.nodes = nodesReply.kinds?.nodes?.rows ?? [];
      if (ask === this.ask) {
        this.list = listReply.kinds?.[kind] ?? none();
        this.page = this.list.page;
        if (!this.find) this.totals[kind] = this.list.total;
        this.open = listReply.open ?? null;
      }
      if (this.node && this.nodes.length && !this.nodes.some((node) => node.id === this.node)) this.openNode('');
    } catch (failure) {
      this.online = typeof failure === 'number' ? 'no-nmos' : 'no-tap';
      this.apis = []; this.nodes = []; this.list = none(); this.open = null; this.totals = {};
    } finally { this.busy.list = false; }
    this.emit();
    if (ask !== this.ask) void this.poll();
  }

  /** Counts each kind of the open node. Why: the kind keys show the counts; a count of all kinds is more work for the Tap. */
  async count(): Promise<void> {
    const node = this.node;
    try {
      const reply = await this.get({ rows: 1, node });
      if (node !== this.node) return;
      for (const kind of KINDS) this.totals[kind] = reply.kinds?.[kind]?.total ?? 0;
      this.emit();
    } catch { /* poll() tells the state of the Tap. */ }
  }

  /** Asks again at once with the new choice. */
  private again(): void { this.ask++; this.emit(); void this.poll(); }

  /** Opens a node: the lists show only its resources ('' = all). The node also opens in RESOURCE. */
  openNode(id: string): void {
    this.node = id;
    this.page = 0;
    this.totals = {};
    if (id) this.openResource('nodes', id); else this.again();
    void this.count();
  }
  /** Shows one kind. */
  setKind(kind: Kind): void { if (kind !== this.kind) { this.kind = kind; this.page = 0; this.list = none(); this.again(); } }
  /** Turns the page. */
  turn(step: number): void { this.page = Math.max(0, Math.min(this.list.pages - 1, this.page + step)); this.again(); }
  /** Sets how many rows a page holds. */
  setRows(rowCount: number): void { if (rowCount !== this.rows) { this.page = Math.floor((this.page * this.rows) / rowCount); this.rows = rowCount; this.again(); } }
  /** Finds words in the labels, the second lines and the ids. */
  setFind(words: string): void { this.find = words.trim(); this.page = 0; this.again(); }

  /** Opens a resource in RESOURCE. `step` false: it is a step back, not a new one. */
  openResource(kind: AnyKind, id: string, step = true): void {
    if (this.pick && this.pick.kind === kind && this.pick.id === id) { this.again(); return; }
    if (this.pick && step) { this.trail.push(this.pick); if (this.trail.length > 30) this.trail.shift(); }
    this.pick = { kind, id };
    this.open = null;
    this.flow = null; this.points = []; this.next = null; this.flowError = '';
    this.again();
  }
  /** Opens the resource before. */
  back(): void { const before = this.trail.pop(); if (before) this.openResource(before.kind, before.id, false); }

  /** Gives the MXL flow that the open resource is, or ''. Why: the Tap tags its own resources with it. */
  flowId(): string {
    const opened = this.open;
    if (!opened?.mine) return '';
    const tag = opened.json?.tags?.[FLOW_TAG];
    return Array.isArray(tag) && typeof tag[0] === 'string' ? tag[0] : '';
  }

  /** Reads the meter of the open resource's flow, with only the new points of its history. */
  async pollFlow(): Promise<void> {
    const id = this.flowId(), pick = this.pick;
    if (!id || this.busy.flow) return;
    this.busy.flow = true;
    try {
      if (!this.domain) {
        // The Tap's own flows are in its home domain: the one that has the main bus.
        const listing = await (await fetch(`${DAEMON}/api/mxl/explorer`, { cache: 'no-store' })).json();
        const domains: { id: string; flow_count: number }[] = listing.domains ?? [];
        this.domain = (domains.find((domain) => /^domain-wbs-dmf/.test(domain.id)) ?? domains.slice().sort((left, right) => right.flow_count - left.flow_count)[0])?.id ?? '';
      }
      const response = await fetch(`${DAEMON}/api/mxl/explorer/flow?domain=${encodeURIComponent(this.domain)}&flow=${encodeURIComponent(id)}${this.next === null ? '' : `&since=${this.next}`}`, { cache: 'no-store' });
      if (pick !== this.pick) return;
      if (!response.ok) {
        this.flow = null; this.points = []; this.next = null;
        this.flowError = 'NOT ON AIR'; // A flow that nothing wants has no ring yet.
      } else {
        const detail: FlowDetail = await response.json();
        const history = detail.history;
        this.points = this.next !== null && history.from === this.next ? this.points.concat(history.points) : history.points.slice();
        if (this.points.length > history.max) this.points.splice(0, this.points.length - history.max);
        this.next = history.next;
        this.flow = detail;
        this.flowError = detail.metering.error;

      }
    } catch { this.flow = null; } finally { this.busy.flow = false; }
    this.emit();
  }
}

/** The one state of the explorer. */
export const explorer = new ExplorerState();
