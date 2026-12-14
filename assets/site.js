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
	let t = Number(e.slice(0, 2)), n = Number(e.slice(3, 5));
	return t * 60 + n;
}
function l(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.querySelectorAll("[data-open-days]")) {
		let [e, r] = n.querySelectorAll("time");
		if (!e || !r || !n.dataset.openDays) throw Error("Incomplete opening hours");
		let i = {
			opens: c(e.dateTime),
			closes: c(r.dateTime)
		};
		for (let e of n.dataset.openDays.split(" ").map(Number)) t.set(e, i);
	}
	return t;
}
function u(e) {
	return o.format(/* @__PURE__ */ new Date(e * 6e4));
}
function d(e, { date: t, minutes: n }) {
	let r = e.get(t.getUTCDay());
	if (r && n >= r.opens && n < r.closes) return {
		open: !0,
		beforeTime: "Until ",
		time: u(r.closes),
		afterTime: " today"
	};
	let i = new Date(t);
	for (let t = 0; t <= 7; t += 1) {
		let r = e.get(i.getUTCDay());
		if (r && (t > 0 || n < r.opens)) return {
			open: !1,
			beforeTime: `Opens ${t === 0 ? "today" : a.format(i)} at `,
			time: u(r.opens),
			afterTime: "."
		};
		i.setUTCDate(i.getUTCDate() + 1);
	}
	return {
		open: !1,
		beforeTime: "Check the weekly opening hours."
	};
}
// js/menu-data.ts
var f = [
	{
		id: "sourdough",
		name: "Sourdough Loaf",
		photo: {
			src: "assets/sourdough-loaf-cutout.webp",
			alt: "Round sourdough loaf with a golden, scored crust"
		},
		description: "Crusty, soft and chewy.",
		sale: {
			kind: "loaf",
			loaf: {
				pricePesewas: 3500,
				preorder: !0
			}
		},
		schedule: {
			kind: "selected-days",
			days: ["Tue", "Fri"]
		},
		morningOnly: !1,
		season: { kind: "year-round" }
	},
	{
		id: "whole-wheat",
		name: "Whole Wheat Loaf",
		photo: {
			src: "assets/whole-wheat-loaf-cutout.webp",
			alt: "Rustic whole wheat loaf with a flour-dusted crust"
		},
		description: "Hearty with a nutty flavour.",
		sale: {
			kind: "loaf",
			loaf: {
				pricePesewas: 2800,
				preorder: !0
			}
		},
		schedule: {
			kind: "selected-days",
			days: [
				"Mon",
				"Wed",
				"Fri"
			]
		},
		morningOnly: !1,
		season: { kind: "year-round" }
	},
	{
		id: "chin-chin",
		name: "Chin Chin",
		photo: {
			src: "assets/chin-chin-cutout.webp",
			alt: "Pile of golden chin chin pieces"
		},
		description: "Crunchy, lightly sweet bites.",
		sale: {
			kind: "snack",
			serving: {
				pricePesewas: 2e3,
				preorder: !0
			}
		},
		schedule: { kind: "every-open-day" },
		morningOnly: !1,
		season: { kind: "year-round" }
	},
	{
		id: "butter-croissants",
		name: "Butter Croissants",
		photo: {
			src: "assets/butter-croissants-cutout.webp",
			alt: "Golden butter croissant"
		},
		description: "Buttery, flaky croissants.",
		sale: {
			kind: "pastry",
			piece: {
				pricePesewas: 1800,
				preorder: !0
			}
		},
		schedule: {
			kind: "selected-days",
			days: ["Sat"]
		},
		morningOnly: !0,
		season: { kind: "year-round" }
	},
	{
		id: "banana-bread",
		name: "Banana Bread",
		photo: {
			src: "assets/banana-bread-cutout.webp",
			alt: "Two slices of banana bread"
		},
		description: "Moist banana bread with a light sweetness.",
		sale: {
			kind: "slice",
			slice: {
				pricePesewas: 1500,
				preorder: !0
			}
		},
		schedule: {
			kind: "selected-days",
			days: ["Thu", "Sat"]
		},
		morningOnly: !1,
		season: { kind: "year-round" }
	},
	{
		id: "meat-pies",
		name: "Meat Pies",
		photo: {
			src: "assets/meat-pies-cutout.webp",
			alt: "Golden meat pie with a crimped edge"
		},
		description: "Short-crust pastry filled with spiced minced meat and vegetables.",
		sale: {
			kind: "pastry",
			piece: {
				pricePesewas: 1200,
				preorder: !0
			}
		},
		schedule: {
			kind: "selected-days",
			days: ["Wed", "Fri"]
		},
		morningOnly: !1,
		season: { kind: "year-round" }
	}
], p = {
	Mon: "Monday",
	Tue: "Tuesday",
	Wed: "Wednesday",
	Thu: "Thursday",
	Fri: "Friday",
	Sat: "Saturday"
};
function m(e) {
	switch (e.kind) {
		case "pastry": return [["piece", e.piece]];
		case "snack": return [["serving", e.serving]];
		case "loaf": return [["loaf", e.loaf]];
		case "slice": return [["slice", e.slice]];
		case "slice-and-loaf": return [["slice", e.slice], ["loaf", e.loaf]];
	}
}
function h(e) {
	return Object.entries(p).map(([e, t], n) => ({
		key: e,
		name: t,
		number: n + 1
	})).filter(({ key: t }) => e.kind === "every-open-day" || e.days.some((e) => e === t));
}
function g(e) {
	let t = m(e.sale);
	return t.map(([n, r]) => ({
		key: e.id + ":" + n,
		unit: n,
		name: t.length > 1 ? e.name + " (" + n + ")" : e.name,
		unitPrice: r.pricePesewas,
		preorder: r.preorder
	}));
}
function _(e) {
	return e.flatMap((e) => {
		let t = h(e.schedule).map((e) => e.number);
		return g(e).filter((e) => e.preorder).map(({ key: n, name: r, unitPrice: i }) => ({
			key: n,
			id: e.id,
			name: r,
			unitPrice: i,
			days: t,
			season: e.season
		}));
	});
}
// js/bakery-today.ts
var v = !1;
function y(t) {
	if (v) return;
	let n = e(document, ".opening-panel"), r = e(n, "#opening-heading"), i = e(n, ".status-detail"), a = document.createElement("strong"), o = e(document, "#bakes"), c = e(o, "#bakes-heading"), l = e(o, "#today-bakes"), u = e(o, ".other-bakes"), p = e(u, "ul"), m = e(o, "#today-bakes-empty"), g = f.map((t) => ({
		card: e(l, "#bake-" + CSS.escape(t.id)),
		days: h(t.schedule).map((e) => e.number),
		season: t.season
	})), _, y;
	function b() {
		clearTimeout(y);
		let e = /* @__PURE__ */ new Date(), o = s(e), { open: c, beforeTime: f, time: h = "", afterTime: v = "" } = d(t, o), x = c ? "open" : "closed";
		n.dataset.status !== x && (n.dataset.status = x, r.textContent = c ? "Open now" : "Closed now"), i.textContent !== `${f}${h}${v}` && (h ? (a.textContent = h, i.replaceChildren(f, a, v)) : i.textContent = f);
		let S = o.date.getUTCDay(), C = o.date.toISOString().slice(0, 10);
		if (_ !== C) {
			let e = [], n = [];
			for (let { card: r, days: i, season: a } of g) a.kind === "seasonal" && (C < a.start || C > a.end) || (t.has(S) && i.includes(S) ? e : n).push(r);
			l.replaceChildren(...e), p.replaceChildren(...n), l.hidden = e.length === 0, m.hidden = e.length > 0, u.hidden = n.length === 0, _ = C;
		}
		document.hidden || (y = setTimeout(b, 6e4 - e.getTime() % 6e4));
	}
	b(), c.textContent = "Menu today", document.addEventListener("visibilitychange", b), v = !0;
}
// js/preorder-validation.ts
function b(t, n) {
	return n.items.length ? null : [e(t, "[data-open-bakes]", HTMLButtonElement), "Add at least one bake to continue."];
}
function x(t, n, { times: r, noDates: i }) {
	return i ? [e(t, ".preorder-cart-item:not([hidden]) input"), "These bakes have no shared pickup day. Remove a bake or order separately."] : n.pickup ? r.includes(n.pickupTime) ? null : [e(t, "#pickup-time"), "Choose an available pickup time for this date."] : [e(t, "#pickup-calendar"), "Choose an available pickup date for your order."];
}
function S(e, t, n) {
	return (b(e, t) ?? x(e, t, n)) || w(e, t);
}
function C(e) {
	let n = t(e, "customer"), r = t(e, "contact");
	return {
		customer: n.value.trim(),
		contact: r.value.replace(/[\s().-]/g, "").replace(/^0([1-9]\d{8})$/, "+233$1")
	};
}
function w(e, n) {
	let r = {
		customer: t(e, "customer"),
		contact: t(e, "contact")
	};
	return n.customer ? n.contact ? (n.contact.startsWith("+233") ? /^\+233[1-9]\d{8}$/ : /^\+[1-9]\d{7,14}$/).test(n.contact) ? null : [r.contact, "Enter a 10-digit Ghanaian number or an international number with a country code."] : [r.contact, "Enter your phone number."] : [r.customer, "Enter your name."];
}
function T() {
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
function E(n, r, i) {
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
		let t = C(s), n = w(s, t);
		n ? r.show(...n) : i(t) ? (l(t), u()) : (c.textContent = "Couldn’t save contact details. Please try again.", c.hidden = !1);
	}), {
		render(e) {
			l(e), n.open = !1;
		},
		close: u
	};
}
// js/pickup-dates.ts
var D = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric"
}), O = new Intl.DateTimeFormat("en-GB", {
	timeZone: "UTC",
	weekday: "short",
	day: "numeric",
	month: "short"
});
function k(e) {
	return O.format(/* @__PURE__ */ new Date(e + "T00:00:00Z"));
}
var A = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	hour: "numeric",
	minute: "2-digit",
	hour12: !0
});
function j(e, t) {
	let { date: n } = s(t), r = n.toISOString().slice(0, 10);
	if (N(r, e, t).length) return r;
	for (let t = 0; t < 7 && (n.setUTCDate(n.getUTCDate() + 1), !e.has(n.getUTCDay())); t += 1);
	return n.toISOString().slice(0, 10);
}
function M(e, t, n) {
	if (e < t || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return !1;
	let r = /* @__PURE__ */ new Date(`${e}T00:00:00Z`);
	return Number.isFinite(r.getTime()) && r.toISOString().startsWith(e) && n.has(r.getUTCDay());
}
function N(e, t, n = /* @__PURE__ */ new Date()) {
	if (!e) return [];
	let { date: r, minutes: i } = s(n), a = /* @__PURE__ */ new Date(`${e}T00:00:00Z`), o = t.get(a.getUTCDay());
	if (!o) return [];
	let c = [];
	for (let e = o.opens + 60; e <= o.closes - 60; e += 60) a.getTime() === r.getTime() && e <= i || c.push((/* @__PURE__ */ new Date(e * 6e4)).toISOString().slice(11, 16));
	return c;
}
function P(e) {
	return D.format(/* @__PURE__ */ new Date(`${e}T00:00:00Z`));
}
function F(e) {
	return A.format(/* @__PURE__ */ new Date(`1970-01-01T${e}:00Z`)).replace(":00", "");
}
// js/preorder-basket.ts
function I(e) {
	let t = e.content.firstElementChild?.cloneNode(!0);
	if (!(t instanceof HTMLElement)) throw Error("Invalid template: " + e.id);
	return t;
}
var L = new Intl.NumberFormat("en-GH", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});
function R(e) {
	return `GH₵\u00a0${L.format(e / 100)}`;
}
function z(t, n) {
	let r = 0, i = 0;
	for (let e of n) r += e.quantity, i += e.quantity * e.unitPrice;
	e(t, "[data-order-count]").textContent = String(r), e(t, "[data-order-total]").textContent = R(i);
}
function B(t, n, r) {
	t.replaceChildren(...n.map(({ key: t, bake: n, quantity: i, unitPrice: a }) => {
		let o = document.createElement("li"), s = document.createElement("span"), c = document.createElement("strong"), l = document.createElement("span");
		s.className = "order-item-name", s.textContent = n, c.textContent = `× ${i}`, l.textContent = R(i * a);
		let u = r.get(t);
		if (!u) throw Error("Unknown offer: " + t);
		let d = e(u.row, "img", HTMLImageElement).cloneNode();
		if (!(d instanceof HTMLImageElement)) throw Error("Missing thumbnail");
		return d.sizes = "44px", o.append(d, s, c, l), o;
	}));
}
function V(t, n) {
	let r = s().date.toISOString().slice(0, 10), i = _(f).filter(({ season: e }) => e.kind === "year-round" || e.end >= r), a = e(t, ".preorder-bakes"), o = e(t, "#bake-option-template", HTMLTemplateElement), c = e(t, ".preorder-cart-items"), l = e(t, "#cart-bake-template", HTMLTemplateElement), u = Number(e(l.content, "input", HTMLInputElement).max), d = e(t, "[data-open-bakes]", HTMLButtonElement), p = e(t, ".preorder-order-totals"), m = e(t, ".preorder-cart-empty"), h = /* @__PURE__ */ new Map();
	i.length || (m.textContent = "No bakes are available for preorder.", e(t, "[type=\"submit\"]", HTMLButtonElement).disabled = !0);
	function g(e) {
		let { quantity: t, unitPrice: n, input: r, row: i, option: a, increase: o, decrease: s, lineTotal: c } = e;
		r.value = String(t), i.hidden = t === 0, a.hidden = t > 0, s.disabled = t <= 1, c.textContent = R(t * n), o.disabled = t >= u;
	}
	function v() {
		return [...h.values()].filter(({ quantity: e }) => e > 0).map(({ key: e, name: t, quantity: n, unitPrice: r }) => ({
			key: e,
			bake: t,
			quantity: n,
			unitPrice: r
		}));
	}
	function y() {
		let e = v();
		d.disabled = e.length === h.size, m.hidden = e.length > 0, z(p, e);
	}
	function b(e, t) {
		let r = e.quantity !== t, i = document.activeElement;
		e.quantity = t, g(e), r && y(), e.row.contains(i) && t === 0 && d.focus(), i === e.increase && e.increase.disabled && e.input.focus(), i === e.decrease && e.decrease.disabled && e.input.focus(), r && n();
	}
	for (let t of i) {
		let { key: n, name: r, id: i } = t, s = document.getElementById("bake-" + i);
		if (!s) throw Error("Missing card: " + i);
		let d = I(o), f = I(l), p = e(s, "img", HTMLImageElement);
		for (let [t, n] of [[d, "48px"], [f, "72px"]]) {
			let r = e(t, "img", HTMLImageElement);
			r.src = p.src, r.srcset = p.srcset, r.sizes = n;
		}
		e(d, ".bake-card-name").textContent = r;
		let m = document.createElement("small");
		m.textContent = R(t.unitPrice), e(d, ".bake-card").append(m), m.id = "price-" + n, e(f, ".cart-bake-name").textContent = r;
		let _ = e(d, ".bake-card");
		_.setAttribute("aria-label", "Add " + r), _.setAttribute("aria-describedby", m.id);
		let v = e(f, ".cart-bake-total"), y = e(f, ".cart-bake-remove", HTMLButtonElement), x = e(f, ".bake-quantity"), S = e(x, "input", HTMLInputElement), C = e(x, "[data-quantity-step=\"-1\"]", HTMLButtonElement), w = e(x, "[data-quantity-step=\"1\"]", HTMLButtonElement);
		x.setAttribute("aria-label", `Adjust ${r} quantity`), S.setAttribute("aria-label", `Quantity for ${r}`), C.setAttribute("aria-label", `Decrease ${r} quantity`), w.setAttribute("aria-label", `Increase ${r} quantity`), y.setAttribute("aria-label", `Remove ${r}`);
		let T = {
			...t,
			maxQuantity: u,
			quantity: 0,
			option: d,
			decrease: C,
			lineTotal: v,
			row: f,
			input: S,
			increase: w
		};
		h.set(n, T), g(T), a.append(d), c.append(f), _.addEventListener("click", () => {
			a.closest("dialog")?.close(), b(T, 1), S.focus({ preventScroll: !0 });
		}), y.addEventListener("click", () => b(T, 0)), C.addEventListener("click", () => b(T, T.quantity - 1)), w.addEventListener("click", () => b(T, T.quantity + 1)), S.addEventListener("input", () => {
			let e = S.valueAsNumber;
			Number.isInteger(e) && e > 0 && e <= u && b(T, e);
		}), S.addEventListener("change", () => {
			let e = S.valueAsNumber;
			b(T, Number.isFinite(e) ? Math.min(u, Math.max(1, Math.trunc(e))) : T.quantity);
		}), S.addEventListener("keydown", (e) => {
			e.key === "Enter" && (e.preventDefault(), S.blur(), S.focus());
		});
	}
	return y(), {
		catalog: h,
		getItems: v,
		restore(e) {
			let t = new Map(e.map(({ key: e, quantity: t }) => [e, t]));
			for (let e of h.values()) e.quantity = t.get(e.key) ?? 0, g(e);
			y();
		},
		add(e) {
			let t = h.get(e);
			t && (b(t, Math.min(u, t.quantity + 1)), t.input.focus({ preventScroll: !0 }));
		}
	};
}
// js/pickup-calendar.ts
var H = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	month: "long",
	year: "numeric"
}), U = {
	ArrowLeft: -1,
	ArrowRight: 1,
	ArrowUp: -7,
	ArrowDown: 7
}, W = "9999-12";
function G(n) {
	let r = t(n, "pickup"), i = e(n, "#pickup-calendar"), a = e(i, ".pickup-month"), o = e(i, ".pickup-days"), s = e(i, "[data-month-step=\"-1\"]", HTMLButtonElement), c = e(i, "[data-month-step=\"1\"]", HTMLButtonElement), l = /* @__PURE__ */ new Map(), u = "", d = "", f = "", p = "";
	function m(e) {
		e && o.querySelector(`[value="${e}"]`)?.focus();
	}
	function h() {
		let e = /* @__PURE__ */ new Date(`${f}-01T00:00:00Z`);
		a.textContent = H.format(e), s.disabled = f <= d.slice(0, 7), c.disabled = f >= W || f >= u.slice(0, 7);
		let t = document.createDocumentFragment();
		for (let n = 0; n < (e.getUTCDay() + 6) % 7; n += 1) t.append(document.createElement("span"));
		for (let n = new Date(e); n.getUTCMonth() === e.getUTCMonth(); n.setUTCDate(n.getUTCDate() + 1)) {
			let e = n.toISOString().slice(0, 10), i = document.createElement("button");
			i.type = "button", i.value = e, i.textContent = String(n.getUTCDate()), i.disabled = e > u || e < d || !l.has(n.getUTCDay()), i.setAttribute("aria-label", P(e)), i.setAttribute("aria-pressed", String(e === r.value)), t.append(i);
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
			} else M(i.value, d, l) && (r.value !== i.value && (t(n, "pickupTime").value = ""), r.value = i.value, r.dispatchEvent(new Event("input", { bubbles: !0 })));
		}
	}), i.addEventListener("keydown", (e) => {
		let t = U[e.key];
		if (!(e.target instanceof HTMLButtonElement) || !t || !o.contains(e.target)) return;
		e.preventDefault();
		let n = /* @__PURE__ */ new Date(`${e.target.value}T00:00:00Z`);
		n.setUTCDate(n.getUTCDate() + t);
		for (let e = 0; e < 7 && !l.has(n.getUTCDay()); e += 1) n.setUTCDate(n.getUTCDate() + Math.sign(t));
		let r = n.toISOString().slice(0, 10);
		r > u || !M(r, d, l) || (r.startsWith(f) || (f = r.slice(0, 7), h()), m(r));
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
			let e = g <= u && M(g, d, l) && g.startsWith(f) ? g : o.querySelector("button:enabled")?.value;
			e ? m(e) : i.focus();
		}
	};
}
// js/preorder-options.ts
function ee(e, t, n) {
	let r = new Map(t), i = j(t, n), a = "9999-12-31";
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
function te(n, r, i) {
	let a = t(n, "pickup"), o = t(n, "pickupTime"), s = e(n, "#pickup-calendar"), c = G(n), l = e(n, ".preorder-pickup-summary"), u = e(n, "[data-open-pickup]", HTMLButtonElement), d = e(n, "#pickup-time");
	d.addEventListener("click", (e) => {
		if (!(e.target instanceof Element)) return;
		let t = e.target.closest("button");
		t && (o.value = t.value, o.dispatchEvent(new Event("input", { bubbles: !0 })));
	});
	let f = "", p;
	function m(t = o.value) {
		let n = /* @__PURE__ */ new Date(), { earliest: p, latest: m, sharedHours: h } = ee(i, r, n), g = !h.size;
		u.disabled = g, (a.value > m || !M(a.value, p, h)) && (a.value = ""), c(p, m, h);
		let _ = N(a.value, h, n), v = _.join();
		if (v !== f) {
			let e = d.contains(document.activeElement);
			d.replaceChildren(..._.map((e) => {
				let t = document.createElement("button");
				return t.type = "button", t.value = e, t.textContent = F(e), t;
			})), e && (d.querySelector("button") ?? s).focus(), f = v;
		}
		d.hidden = !_.length, o.value = _.includes(t) ? t : "";
		for (let e of d.querySelectorAll("button")) e.setAttribute("aria-pressed", String(e.value === o.value));
		let y = o.value, b = g ? "unavailable" : y ? a.value + "T" + y : "";
		if (l.dataset.selection !== b) {
			if (l.dataset.selection = b, l.replaceChildren(), y) {
				let e = document.createElement("span");
				e.textContent = k(a.value);
				let t = document.createElement("strong");
				t.textContent = F(y), l.append(e, " ", t);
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
	return document.addEventListener("visibilitychange", h), h(), a.addEventListener("input", () => m()), o.addEventListener("input", () => m()), m;
}
// js/preorder-storage.ts
function K(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var q = "corner-loaf:preorder-draft", J = "corner-loaf:preorder", ne = "corner-loaf:preorder-list";
function Y(e, t = "sessionStorage") {
	try {
		let n = window[t].getItem(e);
		return n ? JSON.parse(n) : null;
	} catch {
		return null;
	}
}
function X(e, t, n = "sessionStorage") {
	try {
		return window[n].setItem(e, JSON.stringify(t)), !0;
	} catch {
		return !1;
	}
}
function Z(e, t, n = !1) {
	if (!K(e)) return null;
	let r = typeof e.quantity == "string" ? Number(e.quantity) : e.quantity, i = Array.isArray(e.items) ? e.items : [{
		bake: e.bake,
		quantity: r
	}], a = /* @__PURE__ */ new Map();
	for (let e of i) {
		if (!K(e) || typeof e.quantity != "number") continue;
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
function re(e) {
	return Z(Y(q), e);
}
function ie(e) {
	X(q, e);
}
function ae() {
	try {
		window.sessionStorage.removeItem(q);
	} catch {}
}
function oe(e) {
	let t = Y(J, "localStorage"), n = t ?? Y(J);
	if (n === !1) return null;
	let r = Z(n, e, !0), i = (e) => !!(e?.items.length && e.customer && e.contact && /^\d{4}-\d{2}-\d{2}$/.test(e.pickup) && Number.isFinite(Date.parse(e.pickup)) && new Date(e.pickup).toISOString().startsWith(e.pickup) && (!e.pickupTime || /^([01]\d|2[0-3]):[0-5]\d$/.test(e.pickupTime)));
	if (i(r)) return t === null && Q(r), r;
	let a = Y(ne);
	if (!Array.isArray(a)) return null;
	let o = a.map((t) => K(t) ? Z(t.order, e, !0) : null).reverse().find(i) ?? null;
	return o && Q(o), o;
}
function Q(e) {
	return X(J, e, "localStorage");
}
function se() {
	return X(J, !1, "localStorage");
}
// js/preorder.ts
function ce(e, t) {
	let n = document.createElement("span");
	if (n.textContent = k(t.pickup), !t.pickupTime) {
		e.replaceChildren(n, " Select a time when editing.");
		return;
	}
	let r = document.createElement("strong");
	r.textContent = F(t.pickupTime);
	let i = document.createElement("small");
	i.textContent = "Accra time", e.replaceChildren(n, " ", r, " ", i);
}
function le(n, r) {
	let i = {
		pickup: t(n, "pickup"),
		pickupTime: t(n, "pickupTime"),
		customer: t(n, "customer"),
		contact: t(n, "contact")
	}, a = e(n, "[data-open-bakes]", HTMLButtonElement), o = e(n, "#preorder-bake-dialog", HTMLDialogElement), s = e(n, "[data-open-pickup]", HTMLButtonElement), c = e(n, "#preorder-pickup-dialog", HTMLDialogElement), l = e(n, ".preorder-cancel-edit"), u = e(document, ".preorder-saved"), d = e(u, "[data-saved-edit]"), f = e(u, "[data-saved-remove]"), p = e(document, "#preorder-remove", HTMLDialogElement), m = e(n, "[data-save-label]"), h = e(n, "[data-save-feedback]"), g = T(), _ = null, v = V(n, () => {
		g.clear(), y(), k();
	}), y = te(n, r, v), b = oe(v.catalog), w = document.querySelectorAll(".nav-order-count");
	function D(e) {
		let t = e?.items.reduce((e, t) => e + t.quantity, 0) ?? 0;
		for (let e of w) e.hidden = !t, e.textContent = String(t), e.parentElement?.setAttribute("aria-label", t ? `Preorder, ${t} saved ${t === 1 ? "item" : "items"}` : "Preorder");
	}
	D(b);
	function O() {
		return {
			items: v.getItems(),
			pickup: i.pickup.value,
			pickupTime: i.pickupTime.value,
			customer: i.customer.value,
			contact: i.contact.value
		};
	}
	function k() {
		let e = O();
		ie(_ ? {
			...e,
			..._
		} : e);
	}
	function A(e) {
		v.restore(e.items);
		for (let t of [
			"pickup",
			"customer",
			"contact"
		]) i[t].value = e[t];
		y(e.pickupTime);
	}
	function j() {
		let e = y(), t = {
			...O(),
			...C(n)
		};
		return {
			order: t,
			issue: S(n, t, e)
		};
	}
	function M() {
		_ = {
			pickup: i.pickup.value,
			pickupTime: i.pickupTime.value
		}, c.showModal();
	}
	function N(e) {
		let t;
		!e && _ && (i.pickup.value = _.pickup, t = _.pickupTime), _ = null, g.clear(), y(t), k(), c.close(), s.focus();
	}
	function P(e) {
		c.contains(e[0]) && !c.open && M(), g.show(...e), k();
	}
	let F = E(e(u, ".saved-contact", HTMLDetailsElement), g, (e) => {
		if (!b) return !1;
		let t = {
			...b,
			...e
		};
		return Q(t) ? (b = t, !0) : !1;
	}), I = "Some portions are no longer available. Review the remaining items and pickup date.";
	function L() {
		if (!b) return;
		n.hidden = !0;
		let t = e(u, "[data-saved-notice]");
		t.hidden = !b.missingItems, t.textContent = b.missingItems ? I : "", ce(e(u, "[data-saved-pickup]"), b), B(e(u, ".preorder-review-items"), b.items, v.catalog), z(e(u, ".order-totals"), b.items), F.render(b), u.hidden = !1, ae();
	}
	function R() {
		u.hidden = !0, n.hidden = !1, l.hidden = !b, m.textContent = b ? "Save changes" : "Save preorder", U(""), g.clear();
	}
	function H() {
		b && (F.close(), A(b), R(), a.focus(), k());
	}
	function U(e, t = "") {
		h.dataset.kind = t, h.textContent = e;
	}
	let W = re(v.catalog);
	b && !W ? L() : (W && A(W), R(), W?.missingItems && U(I)), n.noValidate = !0, a.addEventListener("click", () => o.showModal()), e(o, "[data-close-bakes]").addEventListener("click", () => o.close()), s.addEventListener("click", () => {
		y(), M();
	}), e(c, "[data-close-pickup]").addEventListener("click", () => N(!1)), c.addEventListener("cancel", (e) => {
		e.preventDefault(), N(!1);
	}), e(c, "[data-apply-pickup]").addEventListener("click", () => {
		let e = y(), t = x(n, O(), e);
		t ? P(t) : N(!0);
	}), l.addEventListener("click", () => {
		L(), d.focus();
	}), d.addEventListener("click", H);
	let G = e(p, "[role=\"alert\"]");
	f.addEventListener("click", () => {
		G.textContent = "", p.showModal();
	}), e(p, "[data-keep]").addEventListener("click", () => p.close()), e(p, "[data-remove]").addEventListener("click", () => {
		se() ? (F.close(), b = null, D(b), p.close(), n.reset(), v.restore([]), y(), R(), a.focus()) : G.textContent = "We couldn’t remove the saved preorder. Try again.";
	}), e(document, "#bakes").addEventListener("click", (e) => {
		if (!(e.target instanceof Element)) return;
		let t = e.target.closest(".card-preorder");
		!t?.dataset.offer || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (n.hidden && b && H(), v.add(t.dataset.offer));
	}), n.addEventListener("input", ({ target: e }) => {
		e instanceof HTMLInputElement && e.name && (g.clearIfMatching(e.name), k());
	}), n.addEventListener("submit", (e) => {
		if (e.preventDefault(), o.open || c.open) return;
		g.clear(), U("");
		let { order: t, issue: n } = j();
		n ? P(n) : Q(t) ? (b = t, D(b), L(), d.focus()) : U("We couldn’t save your preorder on this device. Your details are still here. Try again.", "error");
	});
}
// js/script.ts
n();
var $ = l(e(document, ".hours-list"));
try {
	le(e(document, "#preorder-form", HTMLFormElement), $);
} catch (e) {
	console.error("Could not initialize the preorder form.", e);
}
y($), r();
