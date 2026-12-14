// Generated from js/script.ts by npm run browser:sync.
// js/dom.ts
function e(e, t, n = HTMLElement) {
	let r = e.querySelector(t);
	if (!(r instanceof n)) throw Error("Missing or invalid " + t);
	return r;
}
function t(e, t) {
	let n = e.elements.namedItem(t);
	if (!(n instanceof HTMLInputElement)) throw Error("Missing input: " + t);
	return n;
}
// js/navigation.ts
function n() {
	let t = e(document, ".site-menu"), n = e(document, ".menu-toggle"), r = e(t, ".menu-close"), i = matchMedia("(width < 59rem)"), a = document.querySelectorAll(".site-wordmark, .mobile-nav-actions, body > .skip-link, main, .site-footer");
	n.setAttribute("aria-expanded", "false");
	function o(e) {
		t.classList.toggle("is-open", e), n.setAttribute("aria-expanded", String(e)), e && r.focus({ preventScroll: !0 });
		for (let t of a) t.inert = e;
	}
	function s() {
		o(!1), n.focus({ preventScroll: !0 });
	}
	n.addEventListener("click", (e) => {
		e.preventDefault(), o(!0);
	}), t.addEventListener("click", (e) => {
		let n = t.classList.contains("is-open");
		if (i.matches && !n || !(e.target instanceof Element)) return;
		let a = e.target.closest("a");
		if (a === r) {
			e.preventDefault(), s();
			return;
		}
		if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
		let c = document.getElementById(a.hash.slice(1));
		c && (e.preventDefault(), n && o(!1), location.hash !== a.hash && history.pushState(null, "", a.hash), c.focus({ preventScroll: !0 }), c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }));
	}), t.addEventListener("keydown", (e) => {
		e.key === "Escape" && t.classList.contains("is-open") && (e.preventDefault(), s());
	}), i.addEventListener("change", () => {
		!i.matches && t.classList.contains("is-open") && o(!1);
	});
}
// js/scrollbar.ts
function r() {
	if (!window.ResizeObserver || !CSS.supports("scrollbar-width", "none")) return;
	let e = document.documentElement, t = document.createElement("div"), n = document.createElement("div");
	t.className = "page-scrollbar", t.setAttribute("aria-hidden", "true"), t.append(n), document.body.append(t), e.classList.add("overlay-scrollbar");
	let r = 0, i = 0;
	function a() {
		let e = r ? Math.min(1, Math.max(0, window.scrollY / r)) : 0;
		n.style.transform = `translateY(${e * i}px)`;
	}
	function o() {
		r = Math.max(0, e.scrollHeight - e.clientHeight), i = Math.max(0, t.clientHeight - n.offsetHeight), t.style.visibility = r && i ? "visible" : "hidden", a();
	}
	let s = new ResizeObserver(o);
	s.observe(document.body), s.observe(t), window.addEventListener("scroll", a, { passive: !0 }), o();
	let c = 0;
	n.addEventListener("pointerdown", (e) => {
		e.isPrimary && e.button === 0 && (c = e.clientY - n.getBoundingClientRect().top, n.setPointerCapture(e.pointerId));
	}), n.addEventListener("pointermove", (e) => {
		if (!n.hasPointerCapture(e.pointerId) || !i) return;
		let a = e.clientY - t.getBoundingClientRect().top - c;
		window.scrollTo(0, a / i * r);
	});
}
// js/bakery-schedule.ts
var i = new Intl.DateTimeFormat("en-GH", {
	timeZone: "Africa/Accra",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23"
}), a = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	weekday: "long"
}), o = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	hour: "numeric",
	minute: "2-digit",
	hour12: !0
});
function s(e = /* @__PURE__ */ new Date()) {
	let t = i.formatToParts(e);
	function n(e) {
		let n = t.find((t) => t.type === e)?.value;
		if (n === void 0) throw Error("Missing clock part: " + e);
		return Number(n);
	}
	return {
		date: new Date(Date.UTC(n("year"), n("month") - 1, n("day"))),
		minutes: n("hour") * 60 + n("minute")
	};
}
function c(e) {
	let t = e.dataset.bakeDays;
	if (!t) throw Error("Missing bake days");
	return t.split(" ").map(Number);
}
function l(e) {
	let t = Number(e.slice(0, 2)), n = Number(e.slice(3, 5));
	return t * 60 + n;
}
function u(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.querySelectorAll("[data-open-days]")) {
		let [e, r] = n.querySelectorAll("time");
		if (!e || !r || !n.dataset.openDays) throw Error("Incomplete opening hours");
		let i = {
			opens: l(e.dateTime),
			closes: l(r.dateTime)
		};
		for (let e of n.dataset.openDays.split(" ").map(Number)) t.set(e, i);
	}
	return t;
}
function d(e) {
	return o.format(/* @__PURE__ */ new Date(e * 6e4));
}
function f(e, { date: t, minutes: n }) {
	let r = e.get(t.getUTCDay());
	if (r && n >= r.opens && n < r.closes) return {
		open: !0,
		beforeTime: "Until ",
		time: d(r.closes),
		afterTime: " today"
	};
	let i = new Date(t);
	for (let t = 0; t <= 7; t += 1) {
		let r = e.get(i.getUTCDay());
		if (r && (t > 0 || n < r.opens)) return {
			open: !1,
			beforeTime: `Opens ${t === 0 ? "today" : a.format(i)} at `,
			time: d(r.opens),
			afterTime: "."
		};
		i.setUTCDate(i.getUTCDate() + 1);
	}
	return {
		open: !1,
		beforeTime: "Check the weekly opening hours."
	};
}
// js/bakery-today.ts
var p = !1;
function m(t) {
	if (p) return;
	let n = e(document, ".opening-panel"), r = e(n, "#opening-heading"), i = e(n, ".status-detail"), a = document.createElement("strong"), o = e(document, "#bakes"), l = e(o, "#bakes-heading"), u = e(o, "#today-bakes"), d = e(o, ".other-bakes"), m = e(d, "ul"), h = e(o, "#today-bakes-empty"), g = Array.from(u.querySelectorAll("li"), (e) => ({
		card: e,
		days: c(e)
	})), _, v;
	function y() {
		clearTimeout(v);
		let e = /* @__PURE__ */ new Date(), o = s(e), { open: c, beforeTime: l, time: p = "", afterTime: b = "" } = f(t, o), x = c ? "open" : "closed";
		n.dataset.status !== x && (n.dataset.status = x, r.textContent = c ? "Open now" : "Closed now"), i.textContent !== `${l}${p}${b}` && (p ? (a.textContent = p, i.replaceChildren(l, a, b)) : i.textContent = l);
		let S = o.date.getUTCDay(), C = o.date.toISOString().slice(0, 10);
		if (_ !== C) {
			let e = [], n = [];
			for (let { card: r, days: i } of g) {
				let { start: a, end: o } = r.dataset;
				a && C < a || o && C > o || (t.has(S) && i.includes(S) ? e : n).push(r);
			}
			u.replaceChildren(...e), m.replaceChildren(...n), u.hidden = e.length === 0, h.hidden = e.length > 0, d.hidden = n.length === 0, _ = C;
		}
		document.hidden || (v = setTimeout(y, 6e4 - e.getTime() % 6e4));
	}
	y(), l.textContent = "Menu today", document.addEventListener("visibilitychange", y), p = !0;
}
// js/preorder-validation.ts
function h(t, n) {
	return n.items.length ? null : [e(t, "[data-open-bakes]", HTMLButtonElement), "Add at least one bake to continue."];
}
function g(t, n, { times: r, noDates: i }) {
	return i ? [e(t, ".preorder-cart-item:not([hidden]) input"), "These bakes have no shared pickup day. Remove a bake or order separately."] : n.pickup ? r.includes(n.pickupTime) ? null : [e(t, "#pickup-time"), "Choose an available pickup time for this date."] : [e(t, "#pickup-calendar"), "Choose an available pickup date for your order."];
}
function _(e, t, n) {
	return (h(e, t) ?? g(e, t, n)) || y(e, t);
}
function v(e) {
	let n = t(e, "customer"), r = t(e, "contact");
	return {
		customer: n.value.trim(),
		contact: r.value.replace(/[\s().-]/g, "").replace(/^0([1-9]\d{8})$/, "+233$1")
	};
}
function y(e, n) {
	let r = {
		customer: t(e, "customer"),
		contact: t(e, "contact")
	};
	return n.customer ? n.contact ? (n.contact.startsWith("+233") ? /^\+233[1-9]\d{8}$/ : /^\+[1-9]\d{7,14}$/).test(n.contact) ? null : [r.contact, "Enter a 10-digit Ghanaian number or an international number with a country code."] : [r.contact, "Enter your phone number."] : [r.customer, "Enter your name."];
}
function b() {
	let e = null, t = null, n = document.createElement("p");
	n.id = "preorder-field-error", n.className = "field-error";
	function r() {
		e && (e.removeAttribute("aria-invalid"), t ? e.setAttribute("aria-describedby", t) : e.removeAttribute("aria-describedby"), e = null, n.remove());
	}
	function i(i, a) {
		r(), e = i, t = i.getAttribute("aria-describedby"), i.setAttribute("aria-invalid", "true"), i.setAttribute("aria-describedby", [n.id, t].filter(Boolean).join(" ")), n.textContent = a;
		let o = i.closest(".preorder-field");
		if (!o) throw Error("Missing field group");
		o.append(n), i.focus();
	}
	function a(t) {
		e && (t === e.getAttribute("name") || t === "pickup" && e.id === "pickup-calendar" || ["pickupTime", "pickup"].includes(t) && e.id === "pickup-time") && r();
	}
	return {
		clear: r,
		clearIfMatching: a,
		show: i
	};
}
// js/preorder-contact.ts
function x(n, r, i) {
	let a = e(n, ".saved-contact-row"), o = e(a, "[data-edit-contact]"), s = e(n, "form", HTMLFormElement), c = e(s, "[role=\"alert\"]");
	function l(n) {
		t(s, "customer").defaultValue = n.customer, t(s, "contact").defaultValue = n.contact, e(a, "[data-saved-customer]").textContent = n.customer, e(a, "[data-saved-contact]").textContent = n.contact;
	}
	function u() {
		s.hidden || (r.clear(), c.hidden = !0, s.hidden = !0, a.hidden = !1, s.reset(), n.open && o.focus());
	}
	return n.addEventListener("toggle", () => {
		n.open || u();
	}), o.addEventListener("click", () => {
		a.hidden = !0, s.hidden = !1, t(s, "customer").focus();
	}), e(s, ".preorder-cancel-edit").addEventListener("click", u), s.addEventListener("keydown", (e) => {
		e.key === "Escape" && u();
	}), s.addEventListener("input", ({ target: e }) => e instanceof HTMLInputElement && r.clearIfMatching(e.name)), s.addEventListener("submit", (e) => {
		e.preventDefault(), c.hidden = !0;
		let t = v(s), n = y(s, t);
		n ? r.show(...n) : i(t) ? (l(t), u()) : (c.textContent = "Couldn’t save contact details. Please try again.", c.hidden = !1);
	}), {
		render(e) {
			l(e), n.open = !1;
		},
		close: u
	};
}
// js/pickup-dates.ts
var S = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric"
}), C = new Intl.DateTimeFormat("en-GB", {
	timeZone: "UTC",
	weekday: "short",
	day: "numeric",
	month: "short"
});
function w(e) {
	return C.format(/* @__PURE__ */ new Date(e + "T00:00:00Z"));
}
var T = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	hour: "numeric",
	minute: "2-digit",
	hour12: !0
});
function E(e, t) {
	let { date: n } = s(t), r = n.toISOString().slice(0, 10);
	if (O(r, e, t).length) return r;
	for (let t = 0; t < 7 && (n.setUTCDate(n.getUTCDate() + 1), !e.has(n.getUTCDay())); t += 1);
	return n.toISOString().slice(0, 10);
}
function D(e, t, n) {
	if (e < t || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return !1;
	let r = /* @__PURE__ */ new Date(`${e}T00:00:00Z`);
	return Number.isFinite(r.getTime()) && r.toISOString().startsWith(e) && n.has(r.getUTCDay());
}
function O(e, t, n = /* @__PURE__ */ new Date()) {
	if (!e) return [];
	let { date: r, minutes: i } = s(n), a = /* @__PURE__ */ new Date(`${e}T00:00:00Z`), o = t.get(a.getUTCDay());
	if (!o) return [];
	let c = [];
	for (let e = o.opens + 60; e <= o.closes - 60; e += 60) a.getTime() === r.getTime() && e <= i || c.push((/* @__PURE__ */ new Date(e * 6e4)).toISOString().slice(11, 16));
	return c;
}
function k(e) {
	return S.format(/* @__PURE__ */ new Date(`${e}T00:00:00Z`));
}
function A(e) {
	return T.format(/* @__PURE__ */ new Date(`1970-01-01T${e}:00Z`)).replace(":00", "");
}
// js/preorder-basket.ts
function j(e) {
	if (!e || typeof e != "object" || !("season" in e)) return !1;
	let { season: t } = e;
	return "key" in e && typeof e.key == "string" && "name" in e && typeof e.name == "string" && "id" in e && typeof e.id == "string" && "unitPrice" in e && typeof e.unitPrice == "number" && Number.isSafeInteger(e.unitPrice) && e.unitPrice > 0 && "days" in e && Array.isArray(e.days) && e.days.length > 0 && e.days.every((e) => Number.isInteger(e) && e >= 1 && e <= 6) && typeof t == "object" && !!t && "kind" in t && (t.kind === "year-round" || t.kind === "seasonal" && "start" in t && typeof t.start == "string" && "end" in t && typeof t.end == "string" && t.start <= t.end);
}
function M(e) {
	let t = e.content.firstElementChild?.cloneNode(!0);
	if (!(t instanceof HTMLElement)) throw Error("Invalid template: " + e.id);
	return t;
}
var N = new Intl.NumberFormat("en-GH", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});
function P(e) {
	return `GH₵\u00a0${N.format(e / 100)}`;
}
function F(t, n) {
	let r = 0, i = 0;
	for (let e of n) r += e.quantity, i += e.quantity * e.unitPrice;
	e(t, "[data-order-count]").textContent = String(r), e(t, "[data-order-total]").textContent = P(i);
}
function I(t, n, r) {
	t.replaceChildren(...n.map(({ key: t, bake: n, quantity: i, unitPrice: a }) => {
		let o = document.createElement("li"), s = document.createElement("span"), c = document.createElement("strong"), l = document.createElement("span");
		s.className = "order-item-name", s.textContent = n, c.textContent = `× ${i}`, l.textContent = P(i * a);
		let u = r.get(t);
		if (!u) throw Error("Unknown offer: " + t);
		let d = e(u.row, "img", HTMLImageElement).cloneNode();
		if (!(d instanceof HTMLImageElement)) throw Error("Missing thumbnail");
		return d.sizes = "44px", o.append(d, s, c, l), o;
	}));
}
function L(t, n) {
	let r = s().date.toISOString().slice(0, 10), i = JSON.parse(e(document, "#preorder-catalog").textContent);
	if (!Array.isArray(i) || !i.every(j)) throw Error("Invalid preorder catalogue");
	let a = i.filter(({ season: e }) => e.kind === "year-round" || e.end >= r), o = e(t, ".preorder-bakes"), c = e(t, "#bake-option-template", HTMLTemplateElement), l = e(t, ".preorder-cart-items"), u = e(t, "#cart-bake-template", HTMLTemplateElement), d = Number(e(u.content, "input", HTMLInputElement).max), f = e(t, "[data-open-bakes]", HTMLButtonElement), p = e(t, ".preorder-order-totals"), m = e(t, ".preorder-cart-empty"), h = /* @__PURE__ */ new Map();
	a.length || (m.textContent = "No bakes are available for preorder.", e(t, "[type=\"submit\"]", HTMLButtonElement).disabled = !0);
	function g(e) {
		let { quantity: t, unitPrice: n, input: r, row: i, option: a, increase: o, decrease: s, lineTotal: c } = e;
		r.value = String(t), i.hidden = t === 0, a.hidden = t > 0, s.disabled = t <= 1, c.textContent = P(t * n), o.disabled = t >= d;
	}
	function _() {
		return [...h.values()].filter(({ quantity: e }) => e > 0).map(({ key: e, name: t, quantity: n, unitPrice: r }) => ({
			key: e,
			bake: t,
			quantity: n,
			unitPrice: r
		}));
	}
	function v() {
		let e = _();
		f.disabled = e.length === h.size, m.hidden = e.length > 0, F(p, e);
	}
	function y(e, t) {
		let r = e.quantity !== t, i = document.activeElement;
		e.quantity = t, g(e), r && v(), e.row.contains(i) && t === 0 && f.focus(), i === e.increase && e.increase.disabled && e.input.focus(), i === e.decrease && e.decrease.disabled && e.input.focus(), r && n();
	}
	for (let t of a) {
		let { key: n, name: r, id: i } = t, a = document.getElementById("bake-" + i);
		if (!a) throw Error("Missing card: " + i);
		let s = M(c), f = M(u), p = e(a, "img", HTMLImageElement);
		for (let [t, n] of [[s, "48px"], [f, "72px"]]) {
			let r = e(t, "img", HTMLImageElement);
			r.src = p.src, r.srcset = p.srcset, r.sizes = n;
		}
		e(s, ".bake-card-name").textContent = r;
		let m = document.createElement("small");
		m.textContent = P(t.unitPrice), e(s, ".bake-card").append(m), m.id = "price-" + n, e(f, ".cart-bake-name").textContent = r;
		let _ = e(s, ".bake-card");
		_.setAttribute("aria-label", "Add " + r), _.setAttribute("aria-describedby", m.id);
		let v = e(f, ".cart-bake-total"), b = e(f, ".cart-bake-remove", HTMLButtonElement), x = e(f, ".bake-quantity"), S = e(x, "input", HTMLInputElement), C = e(x, "[data-quantity-step=\"-1\"]", HTMLButtonElement), w = e(x, "[data-quantity-step=\"1\"]", HTMLButtonElement);
		x.setAttribute("aria-label", `Adjust ${r} quantity`), S.setAttribute("aria-label", `Quantity for ${r}`), C.setAttribute("aria-label", `Decrease ${r} quantity`), w.setAttribute("aria-label", `Increase ${r} quantity`), b.setAttribute("aria-label", `Remove ${r}`);
		let T = {
			...t,
			maxQuantity: d,
			quantity: 0,
			option: s,
			decrease: C,
			lineTotal: v,
			row: f,
			input: S,
			increase: w
		};
		h.set(n, T), g(T), o.append(s), l.append(f), _.addEventListener("click", () => {
			o.closest("dialog")?.close(), y(T, 1), S.focus({ preventScroll: !0 });
		}), b.addEventListener("click", () => y(T, 0)), C.addEventListener("click", () => y(T, T.quantity - 1)), w.addEventListener("click", () => y(T, T.quantity + 1)), S.addEventListener("input", () => {
			let e = S.valueAsNumber;
			Number.isInteger(e) && e > 0 && e <= d && y(T, e);
		}), S.addEventListener("change", () => {
			let e = S.valueAsNumber;
			y(T, Number.isFinite(e) ? Math.min(d, Math.max(1, Math.trunc(e))) : T.quantity);
		}), S.addEventListener("keydown", (e) => {
			e.key === "Enter" && (e.preventDefault(), S.blur(), S.focus());
		});
	}
	return v(), {
		catalog: h,
		getItems: _,
		restore(e) {
			let t = new Map(e.map(({ key: e, quantity: t }) => [e, t]));
			for (let e of h.values()) e.quantity = t.get(e.key) ?? 0, g(e);
			v();
		},
		add(e) {
			let t = h.get(e);
			t && (y(t, Math.min(d, t.quantity + 1)), t.input.focus({ preventScroll: !0 }));
		}
	};
}
// js/pickup-calendar.ts
var R = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	month: "long",
	year: "numeric"
}), z = {
	ArrowLeft: -1,
	ArrowRight: 1,
	ArrowUp: -7,
	ArrowDown: 7
}, B = "9999-12";
function V(n) {
	let r = t(n, "pickup"), i = e(n, "#pickup-calendar"), a = e(i, ".pickup-month"), o = e(i, ".pickup-days"), s = e(i, "[data-month-step=\"-1\"]", HTMLButtonElement), c = e(i, "[data-month-step=\"1\"]", HTMLButtonElement), l = /* @__PURE__ */ new Map(), u = "", d = "", f = "", p = "";
	function m(e) {
		e && o.querySelector(`[value="${e}"]`)?.focus();
	}
	function h() {
		let e = /* @__PURE__ */ new Date(`${f}-01T00:00:00Z`);
		a.textContent = R.format(e), s.disabled = f <= d.slice(0, 7), c.disabled = f >= B || f >= u.slice(0, 7);
		let t = document.createDocumentFragment();
		for (let n = 0; n < (e.getUTCDay() + 6) % 7; n += 1) t.append(document.createElement("span"));
		for (let n = new Date(e); n.getUTCMonth() === e.getUTCMonth(); n.setUTCDate(n.getUTCDate() + 1)) {
			let e = n.toISOString().slice(0, 10), i = document.createElement("button");
			i.type = "button", i.value = e, i.textContent = String(n.getUTCDate()), i.disabled = e > u || e < d || !l.has(n.getUTCDay()), i.setAttribute("aria-label", k(e)), i.setAttribute("aria-pressed", String(e === r.value)), t.append(i);
		}
		o.replaceChildren(t);
	}
	return i.addEventListener("click", ({ target: e }) => {
		if (!(e instanceof Element)) return;
		let i = e.closest("button");
		if (i && !i.disabled) {
			if (i.dataset.monthStep) {
				let e = /* @__PURE__ */ new Date(`${f}-01T00:00:00Z`);
				e.setUTCMonth(e.getUTCMonth() + Number(i.dataset.monthStep)), f = e.toISOString().slice(0, 7), h(), i.disabled && o.querySelector("button:enabled")?.focus();
			} else D(i.value, d, l) && (r.value !== i.value && (t(n, "pickupTime").value = ""), r.value = i.value, r.dispatchEvent(new Event("input", { bubbles: !0 })));
		}
	}), i.addEventListener("keydown", (e) => {
		let t = z[e.key];
		if (!(e.target instanceof HTMLButtonElement) || !t || !o.contains(e.target)) return;
		e.preventDefault();
		let n = /* @__PURE__ */ new Date(`${e.target.value}T00:00:00Z`);
		n.setUTCDate(n.getUTCDate() + t);
		for (let e = 0; e < 7 && !l.has(n.getUTCDay()); e += 1) n.setUTCDate(n.getUTCDate() + Math.sign(t));
		let r = n.toISOString().slice(0, 10);
		r > u || !D(r, d, l) || (r.startsWith(f) || (f = r.slice(0, 7), h()), m(r));
	}), function(e, t, n) {
		let a = d !== e || u !== t || [...l.keys()].join() !== [...n.keys()].join();
		l = n, u = t;
		let s = r.value !== p;
		d = e, p = r.value;
		let c = f;
		if (s && p ? c = p.slice(0, 7) : (!f || f < d.slice(0, 7) || f > u.slice(0, 7)) && (c = d.slice(0, 7)), !a && f === c) {
			s && (o.querySelector("[aria-pressed=\"true\"]")?.setAttribute("aria-pressed", "false"), p && o.querySelector(`[value="${p}"]`)?.setAttribute("aria-pressed", "true"));
			return;
		}
		let g = document.activeElement instanceof HTMLButtonElement && o.contains(document.activeElement) ? document.activeElement.value : "";
		if (f = c, h(), g) {
			let e = g <= u && D(g, d, l) && g.startsWith(f) ? g : o.querySelector("button:enabled")?.value;
			e ? m(e) : i.focus();
		}
	};
}
// js/preorder-options.ts
function H(e, t, n) {
	let r = new Map(t), i = E(t, n), a = "9999-12-31";
	for (let { key: t } of e.getItems()) {
		let n = e.catalog.get(t);
		if (!n) throw Error("Unknown portion: " + t);
		let { days: o, season: s } = n;
		for (let e of r.keys()) o.includes(e) || r.delete(e);
		s.kind === "seasonal" && (s.start > i && (i = s.start), s.end < a && (a = s.end));
	}
	let o = /* @__PURE__ */ new Date(i + "T00:00:00Z");
	for (let e = 0; e < 7; e++) {
		let e = o.toISOString().slice(0, 10);
		if (e > a) break;
		if (r.has(o.getUTCDay())) return {
			earliest: e,
			latest: a,
			sharedHours: r
		};
		o.setUTCDate(o.getUTCDate() + 1);
	}
	return r.clear(), {
		earliest: i,
		latest: a,
		sharedHours: r
	};
}
function U(n, r, i) {
	let a = t(n, "pickup"), o = t(n, "pickupTime"), s = e(n, "#pickup-calendar"), c = V(n), l = e(n, ".preorder-pickup-summary"), u = e(n, "[data-open-pickup]", HTMLButtonElement), d = e(n, "#pickup-time");
	d.addEventListener("click", (e) => {
		if (!(e.target instanceof Element)) return;
		let t = e.target.closest("button");
		t && (o.value = t.value, o.dispatchEvent(new Event("input", { bubbles: !0 })));
	});
	let f = "", p;
	function m(t = o.value) {
		let n = /* @__PURE__ */ new Date(), { earliest: p, latest: m, sharedHours: h } = H(i, r, n), g = !h.size;
		u.disabled = g, (a.value > m || !D(a.value, p, h)) && (a.value = ""), c(p, m, h);
		let _ = O(a.value, h, n), v = _.join();
		if (v !== f) {
			let e = d.contains(document.activeElement);
			d.replaceChildren(..._.map((e) => {
				let t = document.createElement("button");
				return t.type = "button", t.value = e, t.textContent = A(e), t;
			})), e && (d.querySelector("button") ?? s).focus(), f = v;
		}
		d.hidden = !_.length, o.value = _.includes(t) ? t : "";
		for (let e of d.querySelectorAll("button")) e.setAttribute("aria-pressed", String(e.value === o.value));
		let y = o.value, b = g ? "unavailable" : y ? a.value + "T" + y : "";
		if (l.dataset.selection !== b) {
			if (l.dataset.selection = b, l.replaceChildren(), y) {
				let e = document.createElement("span");
				e.textContent = w(a.value);
				let t = document.createElement("strong");
				t.textContent = A(y), l.append(e, " ", t);
			} else l.textContent = g ? "No shared pickup day. Remove a bake or place separate orders." : "No pickup date or time selected.";
		}
		let x = y ? "Edit pickup" : "Choose pickup";
		return u.setAttribute("aria-label", x), u.title = x, e(u, ".pickup-edit-label").textContent = x, {
			times: _,
			noDates: g
		};
	}
	function h() {
		if (clearTimeout(p), document.hidden) return;
		m();
		let e = 6e4 - Date.now() % 6e4;
		p = setTimeout(h, e);
	}
	return m(), document.addEventListener("visibilitychange", h), h(), a.addEventListener("input", () => m()), o.addEventListener("input", () => m()), m;
}
// js/preorder-storage.ts
function W(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var G = "corner-loaf:preorder-draft", K = "corner-loaf:preorder", q = "corner-loaf:preorder-list";
function J(e, t = "sessionStorage") {
	try {
		let n = window[t].getItem(e);
		return n ? JSON.parse(n) : null;
	} catch {
		return null;
	}
}
function Y(e, t, n = "sessionStorage") {
	try {
		return window[n].setItem(e, JSON.stringify(t)), !0;
	} catch {
		return !1;
	}
}
function X(e, t, n = !1) {
	if (!W(e)) return null;
	let r = typeof e.quantity == "string" ? Number(e.quantity) : e.quantity, i = Array.isArray(e.items) ? e.items : [{
		bake: e.bake,
		quantity: r
	}], a = /* @__PURE__ */ new Map();
	for (let e of i) {
		if (!W(e) || typeof e.quantity != "number") continue;
		let r = e.key === void 0 ? [...t.values()].find((t) => t.name === e.bake) : typeof e.key == "string" ? t.get(e.key) : void 0;
		!r || !Number.isInteger(e.quantity) || e.quantity < 1 || e.quantity > r.maxQuantity || a.set(r.key, {
			key: r.key,
			bake: r.name,
			quantity: e.quantity,
			unitPrice: n && typeof e.unitPrice == "number" && Number.isSafeInteger(e.unitPrice) && e.unitPrice > 0 && Number.isSafeInteger(e.unitPrice * e.quantity) ? e.unitPrice : r.unitPrice
		});
	}
	let o = (t) => typeof e[t] == "string" ? e[t] : "";
	return {
		items: [...a.values()],
		missingItems: a.size < i.length,
		pickup: o("pickup"),
		pickupTime: o("pickupTime"),
		customer: o("customer"),
		contact: o("contact")
	};
}
function Z(e) {
	return X(J(G), e);
}
function ee(e) {
	Y(G, e);
}
function te() {
	try {
		window.sessionStorage.removeItem(G);
	} catch {}
}
function ne(e) {
	let t = J(K, "localStorage"), n = t ?? J(K);
	if (n === !1) return null;
	let r = X(n, e, !0), i = (e) => !!(e?.items.length && e.customer && e.contact && /^\d{4}-\d{2}-\d{2}$/.test(e.pickup) && Number.isFinite(Date.parse(e.pickup)) && new Date(e.pickup).toISOString().startsWith(e.pickup) && (!e.pickupTime || /^([01]\d|2[0-3]):[0-5]\d$/.test(e.pickupTime)));
	if (i(r)) return t === null && Q(r), r;
	let a = J(q);
	if (!Array.isArray(a)) return null;
	let o = a.map((t) => W(t) ? X(t.order, e, !0) : null).reverse().find(i) ?? null;
	return o && Q(o), o;
}
function Q(e) {
	return Y(K, e, "localStorage");
}
function re() {
	return Y(K, !1, "localStorage");
}
// js/preorder.ts
function ie(e, t) {
	let n = document.createElement("span");
	if (n.textContent = w(t.pickup), !t.pickupTime) {
		e.replaceChildren(n, " Select a time when editing.");
		return;
	}
	let r = document.createElement("strong");
	r.textContent = A(t.pickupTime);
	let i = document.createElement("small");
	i.textContent = "Accra time", e.replaceChildren(n, " ", r, " ", i);
}
function ae(n, r) {
	let i = {
		pickup: t(n, "pickup"),
		pickupTime: t(n, "pickupTime"),
		customer: t(n, "customer"),
		contact: t(n, "contact")
	}, a = e(n, "[data-open-bakes]", HTMLButtonElement), o = e(n, "#preorder-bake-dialog", HTMLDialogElement), s = e(n, "[data-open-pickup]", HTMLButtonElement), c = e(n, "#preorder-pickup-dialog", HTMLDialogElement), l = e(n, ".preorder-cancel-edit"), u = e(document, ".preorder-saved"), d = e(u, "[data-saved-edit]"), f = e(u, "[data-saved-remove]"), p = e(document, "#preorder-remove", HTMLDialogElement), m = e(n, "[data-save-label]"), h = e(n, "[data-save-feedback]"), y = b(), S = null, C = L(n, () => {
		y.clear(), w(), k();
	}), w = U(n, r, C), T = ne(C.catalog), E = document.querySelectorAll(".nav-order-count");
	function D(e) {
		let t = e?.items.reduce((e, t) => e + t.quantity, 0) ?? 0;
		for (let e of E) e.hidden = !t, e.textContent = String(t), e.parentElement?.setAttribute("aria-label", t ? `Preorder, ${t} saved ${t === 1 ? "item" : "items"}` : "Preorder");
	}
	D(T);
	function O() {
		return {
			items: C.getItems(),
			pickup: i.pickup.value,
			pickupTime: i.pickupTime.value,
			customer: i.customer.value,
			contact: i.contact.value
		};
	}
	function k() {
		let e = O();
		ee(S ? {
			...e,
			...S
		} : e);
	}
	function A(e) {
		C.restore(e.items);
		for (let t of [
			"pickup",
			"customer",
			"contact"
		]) i[t].value = e[t];
		w(e.pickupTime);
	}
	function j() {
		let e = w(), t = {
			...O(),
			...v(n)
		};
		return {
			order: t,
			issue: _(n, t, e)
		};
	}
	function M() {
		S = {
			pickup: i.pickup.value,
			pickupTime: i.pickupTime.value
		}, c.showModal();
	}
	function N(e) {
		let t;
		!e && S && (i.pickup.value = S.pickup, t = S.pickupTime), S = null, y.clear(), w(t), k(), c.close(), s.focus();
	}
	function P(e) {
		c.contains(e[0]) && !c.open && M(), y.show(...e), k();
	}
	let R = x(e(u, ".saved-contact", HTMLDetailsElement), y, (e) => {
		if (!T) return !1;
		let t = {
			...T,
			...e
		};
		return Q(t) ? (T = t, !0) : !1;
	}), z = "Some portions are no longer available. Review the remaining items and pickup date.";
	function B() {
		if (!T) return;
		n.hidden = !0;
		let t = e(u, "[data-saved-notice]");
		t.hidden = !T.missingItems, t.textContent = T.missingItems ? z : "", ie(e(u, "[data-saved-pickup]"), T), I(e(u, ".preorder-review-items"), T.items, C.catalog), F(e(u, ".order-totals"), T.items), R.render(T), u.hidden = !1, te();
	}
	function V() {
		u.hidden = !0, n.hidden = !1, l.hidden = !T, m.textContent = T ? "Save changes" : "Save preorder", W(""), y.clear();
	}
	function H() {
		T && (R.close(), A(T), V(), a.focus(), k());
	}
	function W(e, t = "") {
		h.dataset.kind = t, h.textContent = e;
	}
	let G = Z(C.catalog);
	T && !G ? B() : (G && A(G), V(), G?.missingItems && W(z)), n.noValidate = !0, a.addEventListener("click", () => o.showModal()), e(o, "[data-close-bakes]").addEventListener("click", () => o.close()), s.addEventListener("click", () => {
		w(), M();
	}), e(c, "[data-close-pickup]").addEventListener("click", () => N(!1)), c.addEventListener("cancel", (e) => {
		e.preventDefault(), N(!1);
	}), e(c, "[data-apply-pickup]").addEventListener("click", () => {
		let e = w(), t = g(n, O(), e);
		t ? P(t) : N(!0);
	}), l.addEventListener("click", () => {
		B(), d.focus();
	}), d.addEventListener("click", H);
	let K = e(p, "[role=\"alert\"]");
	f.addEventListener("click", () => {
		K.textContent = "", p.showModal();
	}), e(p, "[data-keep]").addEventListener("click", () => p.close()), e(p, "[data-remove]").addEventListener("click", () => {
		re() ? (R.close(), T = null, D(T), p.close(), n.reset(), C.restore([]), w(), V(), a.focus()) : K.textContent = "We couldn’t remove the saved preorder. Try again.";
	}), e(document, "#bakes").addEventListener("click", (e) => {
		if (!(e.target instanceof Element)) return;
		let t = e.target.closest(".card-preorder");
		!t?.dataset.offer || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (n.hidden && T && H(), C.add(t.dataset.offer));
	}), n.addEventListener("input", ({ target: e }) => {
		e instanceof HTMLInputElement && e.name && (y.clearIfMatching(e.name), k());
	}), n.addEventListener("submit", (e) => {
		if (e.preventDefault(), o.open || c.open) return;
		y.clear(), W("");
		let { order: t, issue: n } = j();
		n ? P(n) : Q(t) ? (T = t, D(T), B(), d.focus()) : W("We couldn’t save your preorder on this device. Your details are still here. Try again.", "error");
	});
}
// js/script.ts
n();
var $ = u(e(document, ".hours-list"));
try {
	ae(e(document, "#preorder-form", HTMLFormElement), $);
} catch (e) {
	console.error("Could not initialize the preorder form.", e);
}
m($), r();
