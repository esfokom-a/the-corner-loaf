// Generated from ts/script.ts by npm run browser:sync.
// ts/menu-update.ts
function e() {
	let e = document.querySelector("#menu-update"), t = document.querySelector("[data-menu-version]")?.dataset.menuVersion;
	if (!e || !t) return;
	e.querySelector("button")?.addEventListener("click", () => location.reload());
	let n = !1;
	async function r() {
		if (!(document.hidden || n || !e?.hidden)) {
			n = !0;
			try {
				let n = await fetch(location.pathname, { cache: "no-cache" });
				if (!n.ok) return;
				let r = (await n.text()).match(/data-menu-version="([a-f0-9]{64})"/)?.[1];
				r && r !== t && (e.hidden = !1);
			} catch {} finally {
				n = !1;
			}
		}
	}
	document.addEventListener("visibilitychange", r), window.addEventListener("pageshow", (e) => {
		e.persisted && r();
	});
}
// ts/dom.ts
function t(e, t, n = HTMLElement) {
	let r = e.querySelector(t);
	if (!(r instanceof n)) throw Error("Missing or invalid " + t);
	return r;
}
function n(e, t) {
	let n = e.elements.namedItem(t);
	if (!(n instanceof HTMLInputElement)) throw Error("Missing input: " + t);
	return n;
}
// ts/navigation.ts
function r() {
	let e = t(document, ".site-menu"), n = t(document, ".menu-toggle"), r = t(e, ".menu-close"), i = () => n.getClientRects().length > 0, a = document.querySelectorAll(".site-wordmark, .mobile-nav-actions, body > .skip-link, main, .site-footer");
	n.setAttribute("aria-expanded", "false");
	function o(t) {
		e.classList.toggle("is-open", t), n.setAttribute("aria-expanded", String(t)), t && r.focus({ preventScroll: !0 });
		for (let e of a) e.inert = t;
	}
	function s() {
		o(!1), n.focus({ preventScroll: !0 });
	}
	n.addEventListener("click", (e) => {
		e.preventDefault(), o(!0);
	}), e.addEventListener("click", (t) => {
		let n = e.classList.contains("is-open");
		if (i() && !n || !(t.target instanceof Element)) return;
		let a = t.target.closest("a");
		if (a === r) {
			t.preventDefault(), s();
			return;
		}
		if (!a || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey) return;
		let c = document.getElementById(a.hash.slice(1));
		c && (t.preventDefault(), n && o(!1), location.hash !== a.hash && history.pushState(null, "", a.hash), c.focus({ preventScroll: !0 }), c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }));
	}), e.addEventListener("keydown", (t) => {
		t.key === "Escape" && e.classList.contains("is-open") && (t.preventDefault(), s());
	}), new ResizeObserver(() => {
		!i() && e.classList.contains("is-open") && o(!1);
	}).observe(n);
}
// ts/scrollbar.ts
function i() {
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
// ts/bakery-schedule.ts
var a = new Intl.DateTimeFormat("en-GH", {
	timeZone: "Africa/Accra",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23"
}), o = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	weekday: "long"
}), s = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	hour: "numeric",
	minute: "2-digit",
	hour12: !0
});
function c(e = /* @__PURE__ */ new Date()) {
	let t = a.formatToParts(e);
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
function l(e) {
	if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(e)) throw Error("Invalid bakery time: " + e);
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
		if (i.opens >= i.closes) throw Error("Closing must follow opening");
		for (let e of n.dataset.openDays.trim().split(/\s+/)) {
			let n = Number(e);
			if (!/^[0-6]$/.test(e) || t.has(n)) throw Error("Invalid or duplicate opening day: " + e);
			t.set(n, i);
		}
	}
	return t;
}
function d(e) {
	return s.format(/* @__PURE__ */ new Date(e * 6e4));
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
			beforeTime: `Opens ${t === 0 ? "today" : o.format(i)} at `,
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
// ts/menu-model.ts
var p = [
	{
		key: "Mon",
		name: "Monday",
		number: 1
	},
	{
		key: "Tue",
		name: "Tuesday",
		number: 2
	},
	{
		key: "Wed",
		name: "Wednesday",
		number: 3
	},
	{
		key: "Thu",
		name: "Thursday",
		number: 4
	},
	{
		key: "Fri",
		name: "Friday",
		number: 5
	},
	{
		key: "Sat",
		name: "Saturday",
		number: 6
	},
	{
		key: "Sun",
		name: "Sunday",
		number: 0
	}
];
// ts/menu-catalog.ts
function m(e) {
	switch (e.kind) {
		case "pastry": return [["piece", e.piece]];
		case "snack": return [["serving", e.serving]];
		case "loaf": return [["loaf", e.loaf]];
		case "slice": return [["slice", e.slice]];
		case "slice-and-loaf": return [["slice", e.slice], ["loaf", e.loaf]];
	}
}
function h(e, t) {
	return e.kind === "year-round" || e.start <= t && t <= e.end;
}
function g(e, t) {
	let n = new Set(t);
	return p.filter((t) => n.has(t.number) && (e.kind === "every-open-day" || e.days.includes(t.key)));
}
function _(e) {
	let t = m(e.sale);
	return t.map(([n, r]) => ({
		key: e.id + ":" + n,
		unit: n,
		name: t.length > 1 ? e.name + " (" + n + ")" : e.name,
		unitPrice: r.pricePesewas,
		preorder: r.preorder
	}));
}
function v(e, t) {
	return e.flatMap((e) => {
		let n = g(e.schedule, t).map((e) => e.number);
		return _(e).filter((e) => e.preorder).map(({ key: t, name: r, unitPrice: i }) => ({
			key: t,
			id: e.id,
			name: r,
			unitPrice: i,
			days: n,
			season: e.season
		}));
	});
}
// ts/bake-planner.ts
var y = new Intl.DateTimeFormat("en-GB", {
	timeZone: "UTC",
	weekday: "long",
	day: "numeric",
	month: "short"
});
function b(e) {
	return Array.from({ length: 7 }, (t, n) => {
		let r = new Date(e);
		return r.setUTCDate(e.getUTCDate() + n), r;
	});
}
function x({ item: e, days: t }, n, r) {
	let i = n.getUTCDay();
	return r.has(i) && t.includes(i) && h(e.season, n.toISOString().slice(0, 10));
}
function S(e, t, n) {
	let r = new Date(t);
	r.setUTCDate(t.getUTCDate() + 1);
	let i = b(r).find((t) => x(e, t, n));
	return i ? "Next bake · " + y.format(i) + (e.item.morningOnly ? " morning" : "") : "No further bake scheduled this season";
}
function C(e, n) {
	let r = t(document, ".planner-days"), i = t(document, ".planner-status"), a = t(document, ".other-bakes ul"), o = -1;
	return (s) => {
		let c = b(s), l = r.contains(document.activeElement);
		function u(t) {
			o = t;
			for (let e of r.querySelectorAll("button")) e.setAttribute("aria-pressed", String(Number(e.value) === t));
			let l = c.find((e) => e.getUTCDay() === t), u = e.filter((e) => l ? x(e, l, n) : c.some((t) => x(e, t, n)));
			a.replaceChildren(...u.map(({ card: e, item: t }) => {
				if (!h(t.season, s.toISOString().slice(0, 10))) {
					let t = e.cloneNode(!0);
					t.removeAttribute("id");
					for (let e of t.querySelectorAll(".card-preorder")) e.remove();
					return t;
				}
				if (!e.isConnected || a.contains(e)) return e;
				let n = e.cloneNode(!0);
				return n.removeAttribute("id"), n;
			}));
			let d = u.length;
			i.textContent = (l ? y.format(l) : "Next seven days") + " · " + (l && !n.has(t) ? "Shop closed" : d === 0 ? "No bakes scheduled" : d === 1 ? "1 bake" : d + " bakes");
		}
		r.replaceChildren(...[
			"All",
			"Mon",
			"Tue",
			"Wed",
			"Thu",
			"Fri",
			"Sat",
			"Sun"
		].map((e, t) => {
			let n = document.createElement("button"), r = t === 0 ? -1 : t % 7;
			n.type = "button", n.value = String(r), n.textContent = e;
			let i = c.find((e) => e.getUTCDay() === r);
			return i && n.setAttribute("aria-label", y.format(i)), n.addEventListener("click", () => u(r)), n;
		})), u(o), l && t(r, "[aria-pressed=\"true\"]").focus();
	};
}
// ts/menu-data.ts
var w = [
	{
		id: "sourdough",
		name: "Sourdough Loaf",
		photo: {
			src: "assets/sourdough-loaf-cutout.webp",
			smallSrc: "assets/sourdough-loaf-cutout-small.webp",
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
			smallSrc: "assets/whole-wheat-loaf-cutout-small.webp",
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
			smallSrc: "assets/chin-chin-cutout-small.webp",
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
			smallSrc: "assets/butter-croissants-cutout-small.webp",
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
			smallSrc: "assets/banana-bread-cutout-small.webp",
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
			smallSrc: "assets/meat-pies-cutout-small.webp",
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
], T = !1;
function E(e) {
	if (T) return;
	let n = t(document, ".opening-panel"), r = t(n, "#opening-heading"), i = t(n, ".status-detail"), a = document.createElement("strong"), o = t(document, "#bakes"), s = t(o, "#bakes-heading"), l = t(o, "#today-bakes"), u = t(o, ".other-bakes"), d = t(o, "#today-bakes-empty"), p = w.map((n) => {
		let r = t(l, "#bake-" + CSS.escape(n.id)), i = document.createElement("p");
		return i.className = "next-bake", t(r, ".product-copy").append(i), {
			item: n,
			card: r,
			label: i,
			days: g(n.schedule, e.keys()).map((e) => e.number)
		};
	}), m = C(p, e), h, _;
	function v() {
		clearTimeout(_);
		let t = /* @__PURE__ */ new Date(), o = c(t), { open: s, beforeTime: g, time: y = "", afterTime: b = "" } = f(e, o), C = s ? "open" : "closed";
		n.dataset.status !== C && (n.dataset.status = C, r.textContent = s ? "Open now" : "Closed now"), i.textContent !== `${g}${y}${b}` && (y ? (a.textContent = y, i.replaceChildren(g, a, b)) : i.textContent = g);
		let w = o.date.toISOString().slice(0, 10);
		if (h !== w) {
			let t = [];
			for (let n of p) n.label.textContent = S(n, o.date, e), x(n, o.date, e) && t.push(n.card);
			l.replaceChildren(...t), m(o.date), l.hidden = t.length === 0, d.hidden = t.length > 0, u.hidden = !1, h = w;
		}
		document.hidden || (_ = window.setTimeout(v, 6e4 - t.getTime() % 6e4));
	}
	v(), s.textContent = "Menu today", document.addEventListener("visibilitychange", v), T = !0;
}
// ts/preorder-validation.ts
function D(e, n) {
	return n.items.length ? null : [t(e, "[data-open-bakes]", HTMLButtonElement), "Add at least one bake to continue."];
}
function O(e, n, { times: r, noDates: i }) {
	return i ? [t(e, ".preorder-cart-item:not([hidden]) input"), "These bakes have no shared pickup day. Remove a bake or order separately."] : n.pickup ? r.includes(n.pickupTime) ? null : [t(e, "#pickup-time"), "Choose an available pickup time for this date."] : [t(e, "#pickup-calendar"), "Choose an available pickup date for your order."];
}
function ee(e, t, n) {
	return (D(e, t) ?? O(e, t, n)) || k(e, t);
}
function te(e) {
	let t = n(e, "customer"), r = n(e, "contact");
	return {
		customer: t.value.trim(),
		contact: r.value.replace(/[\s().-]/g, "").replace(/^0([1-9]\d{8})$/, "+233$1")
	};
}
function k(e, t) {
	let r = {
		customer: n(e, "customer"),
		contact: n(e, "contact")
	};
	return t.customer ? t.contact ? (t.contact.startsWith("+233") ? /^\+233[1-9]\d{8}$/ : /^\+[1-9]\d{7,14}$/).test(t.contact) ? null : [r.contact, "Enter a 10-digit Ghanaian number or an international number with a country code."] : [r.contact, "Enter your phone number."] : [r.customer, "Enter your name."];
}
function ne() {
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
// ts/preorder-contact.ts
function re(e, r, i) {
	let a = t(e, ".saved-contact-row"), o = t(a, "[data-edit-contact]"), s = t(e, "form", HTMLFormElement), c = t(s, "[role=\"alert\"]");
	function l(e) {
		n(s, "customer").defaultValue = e.customer, n(s, "contact").defaultValue = e.contact, t(a, "[data-saved-customer]").textContent = e.customer, t(a, "[data-saved-contact]").textContent = e.contact;
	}
	function u() {
		s.hidden || (r.clear(), c.hidden = !0, s.hidden = !0, a.hidden = !1, s.reset(), e.open && o.focus());
	}
	return e.addEventListener("toggle", () => {
		e.open || u();
	}), o.addEventListener("click", () => {
		a.hidden = !0, s.hidden = !1, n(s, "customer").focus();
	}), t(s, ".preorder-cancel-edit").addEventListener("click", u), s.addEventListener("keydown", (e) => {
		e.key === "Escape" && u();
	}), s.addEventListener("input", ({ target: e }) => e instanceof HTMLInputElement && r.clearIfMatching(e.name)), s.addEventListener("submit", (e) => {
		e.preventDefault(), c.hidden = !0;
		let t = te(s), n = k(s, t);
		n ? r.show(...n) : i(t) ? (l(t), u()) : (c.textContent = "Couldn’t save contact details. Please try again.", c.hidden = !1);
	}), {
		render(t) {
			l(t), e.open = !1;
		},
		close: u
	};
}
// ts/calendar-date.ts
function A(e) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(e)) return !1;
	let t = /* @__PURE__ */ new Date(e + "T00:00:00Z");
	return Number.isFinite(t.getTime()) && t.toISOString().slice(0, 10) === e;
}
// ts/pickup-dates.ts
var j = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric"
}), M = new Intl.DateTimeFormat("en-GB", {
	timeZone: "UTC",
	weekday: "short",
	day: "numeric",
	month: "short"
});
function N(e) {
	return M.format(/* @__PURE__ */ new Date(e + "T00:00:00Z"));
}
var P = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	hour: "numeric",
	minute: "2-digit",
	hour12: !0
}), F = 60;
function I(e) {
	return e.opens + F <= e.closes - F;
}
function L(e, t, n) {
	return e >= t && A(e) && n.has((/* @__PURE__ */ new Date(e + "T00:00:00Z")).getUTCDay());
}
function R(e, t, n = /* @__PURE__ */ new Date()) {
	if (!e) return [];
	let r = /* @__PURE__ */ new Date(`${e}T00:00:00Z`), i = t.get(r.getUTCDay());
	if (!i) return [];
	let { date: a, minutes: o } = c(n), s = [];
	for (let e = i.opens + F; e <= i.closes - F; e += 60) r.getTime() === a.getTime() && e <= o || s.push((/* @__PURE__ */ new Date(e * 6e4)).toISOString().slice(11, 16));
	return s;
}
function z(e) {
	return j.format(/* @__PURE__ */ new Date(`${e}T00:00:00Z`));
}
function B(e) {
	return P.format(/* @__PURE__ */ new Date(`1970-01-01T${e}:00Z`)).replace(":00", "");
}
// ts/order-summary.ts
var V = new Intl.NumberFormat("en-GH", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});
function H(e) {
	return `GH₵\u00a0${V.format(e / 100)}`;
}
function U(e, n) {
	let r = 0, i = 0;
	for (let e of n) r += e.quantity, i += e.quantity * e.unitPrice;
	t(e, "[data-order-count]").textContent = String(r), t(e, "[data-order-total]").textContent = H(i);
}
function ie(e, n, r) {
	e.replaceChildren(...n.map(({ key: e, bake: n, quantity: i, unitPrice: a }) => {
		let o = document.createElement("li"), s = document.createElement("span"), c = document.createElement("strong"), l = document.createElement("span");
		s.className = "order-item-name", s.textContent = n, c.textContent = `× ${i}`, l.textContent = H(i * a);
		let u = r.get(e);
		if (u) {
			let e = t(u.row, "img", HTMLImageElement).cloneNode();
			if (!(e instanceof HTMLImageElement)) throw Error("Missing thumbnail");
			e.sizes = "44px", o.append(e);
		} else o.dataset.unavailable = "true", o.append(document.createElement("span")), s.textContent += " (unavailable for new orders)";
		return o.append(s, c, l), o;
	}));
}
function W(e, t) {
	let n = document.createElement("span");
	if (n.textContent = N(t.pickup), !t.pickupTime) {
		e.replaceChildren(n, " Select a time when editing.");
		return;
	}
	let r = document.createElement("strong");
	r.textContent = B(t.pickupTime);
	let i = document.createElement("small");
	i.textContent = "Accra time", e.replaceChildren(n, " ", r, " ", i);
}
// ts/preorder-compatibility.ts
function G(e, t, n) {
	let r = c(n).date.toISOString().slice(0, 10), i = new Map([...t].filter(([, e]) => I(e))), a = "9999-12-31";
	for (let { days: t, season: n } of e) {
		for (let e of i.keys()) t.some((t) => t === e) || i.delete(e);
		n.kind === "seasonal" && (h(n, r) || i.clear(), n.end < a && (a = n.end));
	}
	let o = /* @__PURE__ */ new Date(r + "T00:00:00Z");
	for (let e = 0; e <= 7; e++) {
		let e = o.toISOString().slice(0, 10);
		if (e > a) break;
		if (i.has(o.getUTCDay()) && R(e, i, n).length) return {
			earliest: e,
			latest: a,
			sharedHours: i
		};
		o.setUTCDate(o.getUTCDate() + 1);
	}
	return i.clear(), {
		earliest: r,
		latest: a,
		sharedHours: i
	};
}
function K(e, t, n) {
	return G(e, t, n).sharedHours.size > 0;
}
// ts/preorder-basket.ts
function q(e) {
	let t = e.content.firstElementChild?.cloneNode(!0);
	if (!(t instanceof HTMLElement)) throw Error("Invalid template: " + e.id);
	return t;
}
function ae(e, n, r) {
	let i = c().date.toISOString().slice(0, 10), a = v(w, [...n.keys()]), o = t(e, ".preorder-bakes"), s = t(e, "#bake-option-template", HTMLTemplateElement), l = t(e, ".preorder-cart-items"), u = t(e, "#cart-bake-template", HTMLTemplateElement), d = Number(t(u.content, "input", HTMLInputElement).max), f = t(e, "[data-open-bakes]", HTMLButtonElement), p = t(e, ".preorder-order-totals"), m = t(e, ".preorder-cart-empty"), g = /* @__PURE__ */ new Map(), _ = m.textContent, y = t(e, "[type=\"submit\"]", HTMLButtonElement);
	function b(e) {
		let { quantity: t, unitPrice: n, input: r, row: a, option: o, increase: s, decrease: c, lineTotal: l } = e;
		r.value = String(t), a.hidden = t === 0, o.hidden = t > 0 || !h(e.season, i), c.disabled = t <= 1, l.textContent = H(t * n), s.disabled = t >= d;
	}
	function x() {
		return [...g.values()].filter(({ quantity: e }) => e > 0).map(({ key: e, name: t, quantity: n, unitPrice: r }) => ({
			key: e,
			bake: t,
			quantity: n,
			unitPrice: r
		}));
	}
	function S(e) {
		let t = [...g.values()].filter(({ quantity: e }) => e);
		for (let r of g.values()) {
			let i = r.compatibility;
			i.textContent = r.quantity || r.option.hidden || !t.length ? "" : K([...t, r], n, e) ? "Can share a pickup" : "Needs a separate pickup", r.add.setAttribute("aria-describedby", ["price-" + r.key, i.textContent ? i.id : ""].filter(Boolean).join(" "));
		}
	}
	function C() {
		let e = x();
		f.disabled = ![...g.values()].some((e) => !e.option.hidden), y.disabled = f.disabled && e.length === 0, m.textContent = y.disabled ? "No bakes are available for preorder." : _, m.hidden = e.length > 0, U(p, e);
	}
	function T(e, t) {
		let n = e.quantity !== t, i = document.activeElement;
		e.quantity = t, b(e), n && C(), e.row.contains(i) && t === 0 && f.focus(), i === e.increase && e.increase.disabled && e.input.focus(), i === e.decrease && e.decrease.disabled && e.input.focus(), n && r();
	}
	for (let e of a) {
		let { key: n, name: r, id: i } = e, a = document.getElementById("bake-" + i);
		if (!a) throw Error("Missing card: " + i);
		let c = q(s), f = q(u), p = t(a, "img", HTMLImageElement);
		for (let [e, n] of [[c, "48px"], [f, "72px"]]) {
			let r = t(e, "img", HTMLImageElement);
			r.src = p.src, r.srcset = p.srcset, r.sizes = n;
		}
		t(c, ".bake-card-name").textContent = r;
		let m = document.createElement("small");
		m.textContent = H(e.unitPrice), t(c, ".bake-card-copy").append(m), m.id = "price-" + n;
		let h = t(c, ".bake-compatibility");
		h.id = "compat-" + n, t(f, ".cart-bake-name").textContent = r;
		let _ = t(c, ".bake-card", HTMLButtonElement);
		_.setAttribute("aria-label", "Add " + r);
		let v = t(f, ".cart-bake-total"), y = t(f, ".cart-bake-remove", HTMLButtonElement), x = t(f, ".bake-quantity"), S = t(x, "input", HTMLInputElement), C = t(x, "[data-quantity-step=\"-1\"]", HTMLButtonElement), w = t(x, "[data-quantity-step=\"1\"]", HTMLButtonElement);
		x.setAttribute("aria-label", `Adjust ${r} quantity`), S.setAttribute("aria-label", `Quantity for ${r}`), C.setAttribute("aria-label", `Decrease ${r} quantity`), w.setAttribute("aria-label", `Increase ${r} quantity`), y.setAttribute("aria-label", `Remove ${r}`);
		let E = {
			...e,
			maxQuantity: d,
			quantity: 0,
			option: c,
			decrease: C,
			lineTotal: v,
			row: f,
			input: S,
			increase: w,
			compatibility: h,
			add: _
		};
		g.set(n, E), b(E), o.append(c), l.append(f), _.addEventListener("click", () => {
			o.closest("dialog")?.close(), T(E, 1), S.focus({ preventScroll: !0 });
		}), y.addEventListener("click", () => T(E, 0)), C.addEventListener("click", () => T(E, E.quantity - 1)), w.addEventListener("click", () => T(E, E.quantity + 1)), S.addEventListener("input", () => {
			let e = S.valueAsNumber;
			Number.isInteger(e) && e > 0 && e <= d && T(E, e);
		}), S.addEventListener("change", () => {
			let e = S.valueAsNumber;
			T(E, Number.isFinite(e) ? Math.min(d, Math.max(1, Math.trunc(e))) : E.quantity);
		}), S.addEventListener("keydown", (e) => {
			e.key === "Enter" && (e.preventDefault(), S.blur(), S.focus());
		});
	}
	return C(), {
		catalog: g,
		getItems: x,
		refreshSeason(e) {
			if (i !== e) {
				i = e;
				for (let e of g.values()) b(e);
				C();
			}
		},
		refreshCompatibility: S,
		restore(e) {
			let t = new Map(e.map(({ key: e, quantity: t }) => [e, t]));
			for (let e of g.values()) e.quantity = t.get(e.key) ?? 0, b(e);
			C();
		},
		add(e) {
			let t = g.get(e);
			t && h(t.season, i) && (T(t, Math.min(d, t.quantity + 1)), t.input.focus({ preventScroll: !0 }));
		}
	};
}
// ts/pickup-calendar.ts
var J = new Intl.DateTimeFormat("en-GH", {
	timeZone: "UTC",
	month: "long",
	year: "numeric"
}), Y = {
	ArrowLeft: -1,
	ArrowRight: 1,
	ArrowUp: -7,
	ArrowDown: 7
}, oe = "9999-12";
function se(e) {
	let r = n(e, "pickup"), i = t(e, "#pickup-calendar"), a = t(i, ".pickup-month"), o = t(i, ".pickup-days"), s = t(i, "[data-month-step=\"-1\"]", HTMLButtonElement), c = t(i, "[data-month-step=\"1\"]", HTMLButtonElement), l = /* @__PURE__ */ new Map(), u = "", d = "", f = "", p = "";
	function m(e) {
		e && o.querySelector(`[value="${e}"]`)?.focus();
	}
	function h() {
		let e = /* @__PURE__ */ new Date(`${f}-01T00:00:00Z`);
		a.textContent = J.format(e), s.disabled = f <= d.slice(0, 7), c.disabled = f >= oe || f >= u.slice(0, 7);
		let t = document.createDocumentFragment();
		for (let n = 0; n < (e.getUTCDay() + 6) % 7; n += 1) t.append(document.createElement("span"));
		for (let n = new Date(e); n.getUTCMonth() === e.getUTCMonth(); n.setUTCDate(n.getUTCDate() + 1)) {
			let e = n.toISOString().slice(0, 10), i = document.createElement("button");
			i.type = "button", i.value = e, i.textContent = String(n.getUTCDate()), i.disabled = e > u || e < d || !l.has(n.getUTCDay()), i.setAttribute("aria-label", z(e)), i.setAttribute("aria-pressed", String(e === r.value)), t.append(i);
		}
		o.replaceChildren(t);
	}
	return i.addEventListener("click", ({ target: t }) => {
		if (!(t instanceof Element)) return;
		let i = t.closest("button");
		if (i && !i.disabled) {
			if (i.dataset.monthStep) {
				let e = /* @__PURE__ */ new Date(`${f}-01T00:00:00Z`);
				e.setUTCMonth(e.getUTCMonth() + Number(i.dataset.monthStep)), f = e.toISOString().slice(0, 7), h(), i.disabled && o.querySelector("button:enabled")?.focus();
			} else L(i.value, d, l) && (r.value !== i.value && (n(e, "pickupTime").value = ""), r.value = i.value, r.dispatchEvent(new Event("input", { bubbles: !0 })));
		}
	}), i.addEventListener("keydown", (e) => {
		let t = Y[e.key];
		if (!(e.target instanceof HTMLButtonElement) || !t || !o.contains(e.target)) return;
		e.preventDefault();
		let n = /* @__PURE__ */ new Date(`${e.target.value}T00:00:00Z`);
		n.setUTCDate(n.getUTCDate() + t);
		for (let e = 0; e < 7 && !l.has(n.getUTCDay()); e += 1) n.setUTCDate(n.getUTCDate() + Math.sign(t));
		let r = n.toISOString().slice(0, 10);
		r > u || !L(r, d, l) || (r.startsWith(f) || (f = r.slice(0, 7), h()), m(r));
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
			let e = g <= u && L(g, d, l) && g.startsWith(f) ? g : o.querySelector("button:enabled")?.value;
			e ? m(e) : i.focus();
		}
	};
}
// ts/preorder-options.ts
function ce(e, t, n) {
	let r = c(n).date.toISOString().slice(0, 10);
	return e.refreshSeason(r), e.refreshCompatibility(n), G(e.getItems().map(({ key: t }) => {
		let n = e.catalog.get(t);
		if (!n) throw Error("Unknown portion: " + t);
		return n;
	}), t, n);
}
function le(e, r, i) {
	let a = n(e, "pickup"), o = n(e, "pickupTime"), s = t(e, "#pickup-calendar"), c = se(e), l = t(e, ".preorder-pickup-summary"), u = t(e, "[data-open-pickup]", HTMLButtonElement), d = t(e, "#pickup-time");
	d.addEventListener("click", (e) => {
		if (!(e.target instanceof Element)) return;
		let t = e.target.closest("button");
		t && (o.value = t.value, o.dispatchEvent(new Event("input", { bubbles: !0 })));
	});
	let f = "", p;
	function m(e = o.value) {
		let n = /* @__PURE__ */ new Date(), { earliest: p, latest: m, sharedHours: h } = ce(i, r, n), g = !h.size;
		u.disabled = g, (a.value > m || !L(a.value, p, h)) && (a.value = ""), c(p, m, h);
		let _ = R(a.value, h, n), v = _.join();
		if (v !== f) {
			let e = d.contains(document.activeElement);
			d.replaceChildren(..._.map((e) => {
				let t = document.createElement("button");
				return t.type = "button", t.value = e, t.textContent = B(e), t;
			})), e && (d.querySelector("button") ?? s).focus(), f = v;
		}
		d.hidden = !_.length, o.value = _.includes(e) ? e : "";
		for (let e of d.querySelectorAll("button")) e.setAttribute("aria-pressed", String(e.value === o.value));
		let y = o.value, b = g ? "unavailable" : y ? a.value + "T" + y : "";
		if (l.dataset.selection !== b) {
			if (l.dataset.selection = b, l.replaceChildren(), y) {
				let e = document.createElement("span");
				e.textContent = N(a.value);
				let t = document.createElement("strong");
				t.textContent = B(y), l.append(e, " ", t);
			} else l.textContent = g ? "No shared pickup day. Remove a bake or place separate orders." : "No pickup date or time selected.";
		}
		let x = y ? "Edit pickup" : "Choose pickup";
		return u.setAttribute("aria-label", x), u.title = x, t(u, ".pickup-edit-label").textContent = x, {
			times: _,
			noDates: g
		};
	}
	function h() {
		if (clearTimeout(p), document.hidden) return;
		m();
		let e = 6e4 - Date.now() % 6e4;
		p = window.setTimeout(h, e);
	}
	return document.addEventListener("visibilitychange", h), h(), a.addEventListener("input", () => m()), o.addEventListener("input", () => m()), m;
}
// ts/preorder-storage.ts
function X(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Z = "corner-loaf:preorder-draft", Q = "corner-loaf:preorder", ue = "corner-loaf:preorder-list";
function $(e, t = "sessionStorage") {
	try {
		let n = window[t].getItem(e);
		return n ? JSON.parse(n) : null;
	} catch {
		return null;
	}
}
function de(e, t, n = "sessionStorage") {
	try {
		return window[n].setItem(e, JSON.stringify(t)), !0;
	} catch {
		return !1;
	}
}
function fe(e, t, n = !1) {
	if (!X(e)) return null;
	let r = typeof e.quantity == "string" ? Number(e.quantity) : e.quantity, i = Array.isArray(e.items) ? e.items : [{
		bake: e.bake,
		quantity: r
	}], a = /* @__PURE__ */ new Map();
	for (let e of i) {
		if (!X(e) || typeof e.quantity != "number") continue;
		let r = e.key === void 0 ? [...t.values()].find((t) => t.name === e.bake) : typeof e.key == "string" ? t.get(e.key) : void 0, i = e.quantity;
		if (!Number.isInteger(i) || i < 1 || i > (r?.maxQuantity ?? 99)) continue;
		let o = e.unitPrice, s = e.key ?? r?.key ?? (typeof e.bake == "string" ? "legacy:" + e.bake : void 0);
		n && typeof s == "string" && s.trim() && typeof e.bake == "string" && e.bake.trim() && typeof o == "number" && o > 0 && Number.isSafeInteger(o) && Number.isSafeInteger(o * i) ? a.set(s, {
			key: s,
			bake: e.bake,
			quantity: i,
			unitPrice: o,
			...!r && { unavailable: !0 }
		}) : r && a.set(r.key, {
			key: r.key,
			bake: r.name,
			quantity: i,
			unitPrice: r.unitPrice
		});
	}
	let o = (t) => typeof e[t] == "string" ? e[t] : "";
	return {
		items: [...a.values()],
		missingItems: a.size < i.length || [...a.values()].some((e) => e.unavailable),
		pickup: o("pickup"),
		pickupTime: o("pickupTime"),
		customer: o("customer"),
		contact: o("contact")
	};
}
function pe(e) {
	let t = $(Z), n = fe(t, e);
	return n && X(t) ? {
		...n,
		editing: typeof t.editing == "string" ? t.editing : null
	} : null;
}
function me(e, t) {
	de(Z, {
		...e,
		editing: t
	});
}
function he() {
	try {
		window.sessionStorage.removeItem(Z);
	} catch {}
}
function ge(e) {
	let t = $(Q, "localStorage"), n = t ?? $(Q);
	if (n === !1) return [];
	let r = (e) => !!(e?.items.length && e.customer && e.contact && A(e.pickup) && (!e.pickupTime || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.pickupTime))), i = $(ue), a = Array.isArray(n) ? n : [n];
	function o(t) {
		return t.flatMap((t, n) => {
			let i = fe(t, e, !0);
			if (!r(i)) return [];
			let a = X(t) && typeof t.id == "string" && t.id ? t.id : "legacy-" + n;
			return [{
				...i,
				id: a
			}];
		});
	}
	let s = o(a);
	return !Array.isArray(n) && !s.length && Array.isArray(i) && (s = o(i.map((e) => X(e) ? e.order : null).reverse())), s.length && t === null && _e(s), s;
}
function _e(e) {
	return de(Q, e, "localStorage");
}
// ts/preorder.ts
function ve(e, r) {
	let i = {
		pickup: n(e, "pickup"),
		pickupTime: n(e, "pickupTime"),
		customer: n(e, "customer"),
		contact: n(e, "contact")
	}, a = t(e, "[data-open-bakes]", HTMLButtonElement), o = t(e, "#preorder-bake-dialog", HTMLDialogElement), s = t(e, "[data-open-pickup]", HTMLButtonElement), c = t(e, "#preorder-pickup-dialog", HTMLDialogElement), l = t(e, ".preorder-cancel-edit"), u = t(document, "#preorder-history"), d = t(u, "#preorder-list"), f = t(u, "[data-new-order]"), p = t(document, "#order-template", HTMLTemplateElement), m = t(document, "#order-review", HTMLDialogElement), h = t(m, "[data-confirm]"), g = t(document, "#order-toast"), _;
	function v(e) {
		clearTimeout(_), g.textContent = e, _ = window.setTimeout(() => {
			g.textContent = "";
		}, 4e3);
	}
	let y = t(document, "#preorder-remove", HTMLDialogElement), b = t(e, "[data-save-label]"), x = t(e, "[data-save-feedback]"), S = ne(), C = null, w = ae(e, r, () => {
		S.clear(), T(), P();
	}), T = le(e, r, w), E = ge(w.catalog), D = null, k = null;
	function A(e) {
		return _e(e) ? (E = e, M(), !0) : !1;
	}
	let j = document.querySelectorAll(".nav-order-count");
	function M() {
		let e = E.flatMap((e) => e.items).reduce((e, t) => e + t.quantity, 0);
		for (let t of j) t.hidden = !e, t.textContent = String(e), t.parentElement?.setAttribute("aria-label", e ? `Preorder, ${e} saved ${e === 1 ? "item" : "items"}` : "Preorder");
	}
	M();
	function N() {
		return {
			items: w.getItems(),
			pickup: i.pickup.value,
			pickupTime: i.pickupTime.value,
			customer: i.customer.value,
			contact: i.contact.value
		};
	}
	function P() {
		let e = N();
		me(C ? {
			...e,
			...C
		} : e, D);
	}
	function F(e) {
		w.restore(e.items);
		for (let t of [
			"pickup",
			"customer",
			"contact"
		]) i[t].value = e[t];
		T(e.pickupTime);
	}
	function I() {
		let t = T(), n = {
			...N(),
			...te(e)
		};
		return {
			order: n,
			issue: ee(e, n, t)
		};
	}
	function L() {
		C = {
			pickup: i.pickup.value,
			pickupTime: i.pickupTime.value
		}, c.showModal();
	}
	function R(e) {
		let t;
		!e && C && (i.pickup.value = C.pickup, t = C.pickupTime), C = null, S.clear(), T(t), P(), c.close(), s.focus();
	}
	function z(e) {
		c.contains(e[0]) && !c.open && L(), S.show(...e), P();
	}
	let B = "Some portions are no longer available. Review the remaining items and pickup date.";
	function V(e, n) {
		ie(t(e, ".preorder-review-items"), n.items, w.catalog), U(t(e, ".order-totals"), n.items);
	}
	function H(e, n) {
		let r = t(document.importNode(p.content, !0), ".preorder-saved");
		for (let e of r.querySelectorAll("input[id]")) {
			let i = t(r, "label[for=\"" + e.id + "\"]", HTMLLabelElement);
			e.id += "-" + n, i.htmlFor = e.id;
		}
		t(r, "[data-order-heading]").textContent = "Pickup " + (n + 1);
		let i = t(r, "[data-saved-notice]");
		i.hidden = !e.missingItems, i.textContent = e.missingItems ? B : "", W(t(r, "[data-saved-pickup]"), e), V(r, e);
		let o = t(r, "[data-order-count]").textContent, s = t(r, "[data-order-total]").textContent;
		t(r, "[data-order-summary]").textContent = o + (o === "1" ? " item" : " items") + " · " + s;
		let c = t(r, "[data-expand]"), l = t(r, "[data-breakdown]");
		return l.id = "pickup-details-" + n, c.setAttribute("aria-controls", l.id), c.addEventListener("click", () => {
			l.hidden = !l.hidden, c.setAttribute("aria-expanded", String(!l.hidden)), c.textContent = l.hidden ? "Details" : "Hide details";
		}), re(t(r, ".saved-contact", HTMLDetailsElement), S, (t) => A(E.map((n) => n.id === e.id ? {
			...n,
			...t
		} : n)) ? (v("Contact details updated"), !0) : !1).render(e), t(r, "[data-saved-edit]").addEventListener("click", () => {
			let t = E.find((t) => t.id === e.id);
			t && (D = t.id, F(t), K(), t.missingItems && J("Unavailable portions were left out of this edit. Cancel to keep the original preorder."), a.focus(), P());
		}), t(r, "[data-saved-remove]").addEventListener("click", () => {
			k = e.id, t(y, "[role=\"alert\"]").textContent = "", y.showModal();
		}), r;
	}
	function G(n) {
		he(), S.clear(), D = null, e.hidden = !0, u.hidden = !1;
		let r = [...E].sort((e, t) => (e.pickup + e.pickupTime).localeCompare(t.pickup + t.pickupTime)), i = r.map(H);
		d.replaceChildren(...i);
		let a = i[r.findIndex((e) => e.id === n)];
		a ? t(a, "[data-saved-edit]").focus() : n && f.focus();
	}
	function K() {
		u.hidden = !0, e.hidden = !1, l.hidden = !E.length, l.textContent = D ? "Cancel changes" : "Cancel", b.textContent = D ? "Review changes" : "Preorder", h.textContent = D ? "Save changes" : "Confirm", J(""), S.clear();
	}
	function q() {
		D = null, e.reset(), w.restore([]), i.pickup.value = "", i.pickupTime.value = "", T(), K(), a.focus();
	}
	f.addEventListener("click", q);
	function J(e, t = "") {
		x.dataset.kind = t, x.textContent = e;
	}
	let Y = pe(w.catalog);
	E.length && !Y ? G() : (Y && (D = E.find((e) => e.id === Y.editing)?.id ?? null, F(Y)), K(), Y?.missingItems && J(B)), e.noValidate = !0, a.addEventListener("click", () => o.showModal()), t(o, "[data-close-bakes]").addEventListener("click", () => o.close()), s.addEventListener("click", () => {
		T(), L();
	}), t(c, "[data-close-pickup]").addEventListener("click", () => R(!1)), c.addEventListener("cancel", (e) => {
		e.preventDefault(), R(!1);
	}), t(c, "[data-apply-pickup]").addEventListener("click", () => {
		let t = T(), n = O(e, N(), t);
		n ? z(n) : R(!0);
	}), l.addEventListener("click", () => G(D ?? "new")), t(y, "[data-keep]").addEventListener("click", () => y.close()), t(y, "[data-remove]").addEventListener("click", () => {
		k && (A(E.filter((e) => e.id !== k)) ? (y.close(), E.length ? G(k) : q(), k = null, v("Preorder removed")) : t(y, "[role=\"alert\"]").textContent = "We couldn’t remove the saved preorder. Try again.");
	}), t(document, "#bakes").addEventListener("click", (t) => {
		if (!(t.target instanceof Element)) return;
		let n = t.target.closest(".card-preorder");
		!n?.dataset.offer || t.button || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || (e.hidden && q(), w.add(n.dataset.offer));
	}), e.addEventListener("input", ({ target: e }) => {
		e instanceof HTMLInputElement && e.name && (S.clearIfMatching(e.name), P());
	}), e.addEventListener("submit", (e) => {
		if (e.preventDefault(), o.open || c.open) return;
		S.clear(), J("");
		let { order: n, issue: r } = I();
		r ? z(r) : (V(m, n), W(t(m, "[data-review-pickup]"), n), t(m, "[data-review-contact]").textContent = n.customer + " · " + n.contact, m.showModal());
	}), t(m, "[data-back]").addEventListener("click", () => m.close()), h.addEventListener("click", () => {
		if (!m.open) return;
		m.close();
		let { order: e, issue: t } = I();
		if (t) {
			z(t);
			return;
		}
		let n = D ?? crypto.randomUUID(), r = {
			...e,
			id: n
		};
		A(D ? E.map((e) => e.id === n ? r : e) : [...E, r]) ? (v(D ? "Preorder updated" : "Preorder sent successfully"), G(n)) : J("We couldn’t save your preorder on this device. Your details are still here. Try again.", "error");
	});
}
// ts/script.ts
r();
var ye = u(t(document, ".hours-list"));
try {
	ve(t(document, "#preorder-form", HTMLFormElement), ye);
} catch (e) {
	console.error("Could not initialize the preorder form.", e);
}
E(ye), i(), e();
