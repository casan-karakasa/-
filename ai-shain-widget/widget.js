const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const { t, second, well, root } = system({ ground: P("#FFBFDC", "#3E162B"), well: P("#FFA3CF", "#53223B"), ink: P("#331123", "#FFECF4"), gray: P("#331123BF", "#FFECF4B8"), accent: P("#800953", "#FFA9D2"), muted: P("#331123B8", "#FFECF49E") });
const DAY = 86400000, OLD = 2 * DAY + 3600000, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const text = v => (typeof v === "string" ? v.trim() : ""), num = v => (typeof v === "number" && v >= 0 ? Math.round(v) : 0);
const DESK = "https://claude.ai/artifact/1oeFWuW89sxn3SRX8WQa4C";
const FUR = "#FFFFFF", EYE = "#331123", EAR = "#F58BB5";
// うさぎ: 白うさぎの顔。d は一辺の長さ
const bunny = d => ZStack({ width: d, height: d, label: "うさぎ" },
  Ellipse({ fill: FUR, width: d * 0.24, height: d * 0.5, offset: { x: -d * 0.19, y: -d * 0.24 } }), Ellipse({ fill: EAR, width: d * 0.1, height: d * 0.3, offset: { x: -d * 0.19, y: -d * 0.24 } }),
  Ellipse({ fill: FUR, width: d * 0.24, height: d * 0.5, offset: { x: d * 0.19, y: -d * 0.24 } }), Ellipse({ fill: EAR, width: d * 0.1, height: d * 0.3, offset: { x: d * 0.19, y: -d * 0.24 } }),
  Ellipse({ fill: FUR, width: d * 0.96, height: d * 0.66, offset: { y: d * 0.17 } }),
  Circle({ fill: EYE, width: d * 0.09, height: d * 0.09, offset: { x: -d * 0.19, y: d * 0.14 } }), Circle({ fill: EYE, width: d * 0.09, height: d * 0.09, offset: { x: d * 0.19, y: d * 0.14 } }),
  Ellipse({ fill: EAR, width: d * 0.16, height: d * 0.08, offset: { x: -d * 0.31, y: d * 0.27 } }), Ellipse({ fill: EAR, width: d * 0.16, height: d * 0.08, offset: { x: d * 0.31, y: d * 0.27 } }));
const shown = (at, ctx) => (at ? new Intl.DateTimeFormat(ctx.locale, { month: "short", day: "numeric", timeZone: ctx.timeZone }).format(new Date(at)) : "");

widget = {
  layout: 2,
  initialState: { at: 0, say: "", todos: [], events: [], drafts: 0, requests: 0 }, refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN, s = ctx.state;
    s.at = isNaN(at) ? 0 : at; s.say = d ? text(d.say) : "";
    s.todos = (d && Array.isArray(d.todos) ? d.todos : []).filter(p => p && text(p.title)).slice(0, 8).map(p => ({ title: text(p.title), urgent: p.urgent === true }));
    s.events = (d && Array.isArray(d.events) ? d.events : []).filter(p => p && text(p.title)).slice(0, 6).map(p => ({ time: text(p.time), title: text(p.title) }));
    s.drafts = d ? num(d.drafts) : 0; s.requests = d ? num(d.requests) : 0;
  },
  timeline(ctx) { return [{ at: ctx.state.at + Math.max(OLD, DAY), state: {} }]; },
  render(ctx) {
    const H = ctx.height, f = ctx.family, s = ctx.state, list = s.todos, n = list.length, small = f === "small", medium = f === "medium", wide = f === "extraWide", xl = f === "extraLarge";
    const base = { ...root, spacing: 0, align: "leading" };
    const old = s.at > 0 && ctx.now - s.at >= OLD, day = shown(s.at, ctx);
    const meta = z => second(day ? day + "の報告" : "うさぎの報告", z, { ...LEFT, height: z * 1.2 });
    const name = p => (p.urgent ? "【急ぎ】" : "") + p.title;
    // どこを触っても AI社員デスクのページが開く
    const row = (h, lines) => p => Link(DESK, VStack({ align: "leading", spacing: 0, height: h, ...LEFT, frameAlign: "topLeading" },
      t(name(p), medium ? 15 : 13, medium ? "regular" : "semibold", { lineLimit: lines, ...LEFT, privacy: true }), small ? [Spacer({ minLength: 0 }), HStack({ spacing: 4, height: 24, ...LEFT }, meta(13), bunny(24))] : null));
    const calm = Link(DESK, VStack({ spacing: 6, ...FULL, align: "leading", frameAlign: "leading" }, bunny(small ? 44 : 56), small || medium ? Spacer({ minLength: 0 }) : null,
      t(s.at ? "対応事項なし" : "まだ報告なし", 15, "semibold", LEFT), small || medium ? meta(13) : second(s.at ? "おつかれさまです" : "巡回を待っています", 13, LEFT)));
    const left = n ? "あと" + n + "件" : "";
    const todos = (h, head, z, lines) => n ? List({ id: "todos", spacing: 0 }, Header({ height: 32, }, t(head, z, "semibold", { minScale: 0.9, ...LEFT })), list.map(row(h, lines))) : calm;
    const say = lines => t(s.say || (s.at ? "今日もおつかれさまです" : "まだ報告がありません"), wide ? 15 : 13, "semibold", { lineLimit: lines, ...LEFT, height: lines * (wide ? 18 : 15.6) + (lines - 1) * 3, frameAlign: "topLeading", privacy: !!s.say });
    const stats = second("予定" + s.events.length + "件・下書き" + s.drafts + "件・依頼" + s.requests + "件", 13, { ...LEFT, height: 16 });
    const events = k => VStack({ align: "leading", spacing: 6, ...LEFT }, second("今日の予定", 13, LEFT),
      s.events.length ? s.events.slice(0, k).map(e => t((e.time || "終日") + "　" + e.title, 13, "regular", { lineLimit: wide ? 1 : 2, ...LEFT, privacy: true })) : t("予定はありません", 13, "regular", LEFT));
    const head = d => Link(DESK, VStack({ align: "leading", spacing: 8, ...LEFT }, HStack({ spacing: 12, ...LEFT }, bunny(d), VStack({ align: "leading", spacing: 4, ...LEFT }, wide ? [meta(15), t("うさぎ", 20, "bold", LEFT)] : [meta(13), stats])), say(wide ? 3 : 2)));
    const plate = (label, v) => VStack({ align: "leading", spacing: 4, padding: 12, background: well, cornerRadius: 16, ...LEFT }, second(label, 13, LEFT), t(v + "件", 15, "bold", { ...LEFT, contentTransition: "numericText" }));
    const plates = HStack({ spacing: 8, ...LEFT }, plate("予定", s.events.length), plate("下書き", s.drafts), plate("依頼", s.requests));

    if (small) return VStack({ ...base, padding: { horizontal: 4, bottom: 4 } }, todos(H - 68, left, 15, 4));
    if (medium) return VStack({ ...base, padding: { horizontal: 4, bottom: 4 } }, n ? HStack({ align: "top", spacing: 12, ...FULL }, todos((H - 68) / 2, (day ? day + " " : "") + left, 15, 2), bunny(44)) : calm);
    if (wide) return HStack({ ...base, align: "top", spacing: 32, padding: { horizontal: 4 } },
      VStack({ align: "leading", spacing: 16, padding: { vertical: 4 }, ...FULL }, head(64), events(2), Spacer({ minLength: 0 }), plates),
      VStack({ align: "leading", spacing: 0, ...FULL }, todos(56, "対応事項 " + left, 17, 2)));
    const k = xl ? 5 : 4, top = H - 72 - k * 48;
    return VStack({ ...base, padding: { horizontal: 4 } },
      VStack({ align: "leading", spacing: 12, height: top, padding: { top: 4 }, ...LEFT }, head(36), xl ? events(2) : null, Spacer({ minLength: 0 })),
      todos(48, "対応事項 " + left, 17, 2));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Text("対応", { font: 13, lineLimit: 1 }), Text(ctx.state.at ? String(ctx.state.todos.length) : "–", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const s = ctx.state, u = s.todos.filter(p => p.urgent).length; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("うさぎの報告", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(s.at ? "対応" + s.todos.length + "件 下書き" + s.drafts + "件" : "まだ報告なし", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(s.at ? (u ? "急ぎ" + u + "件" : "急ぎなし") : "巡回待ち", { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => Text(ctx.state.at ? "うさぎ 対応" + ctx.state.todos.length + "件" : "うさぎ 報告待ち"),
  },
};
