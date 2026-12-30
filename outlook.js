import { policies, professions, sectors, job } from "./market.js";
import { rp, duit } from "./money.js";
const $ = (id) => document.getElementById(id);
const make = (root, tag, label = "", cls = "") => {
  const node = document.createElement(tag);
  node.textContent = label;
  node.className = cls;
  root.append(node);
  return node;
};
const button = (root, label, fn) => {
  const n = make(root, "button", label);
  n.onclick = fn;
  return n;
};
professions.forEach(([name], i) => (make($("job"), "option", name).value = i));
export const selectedJob = () => Number($("job").value);
try {
  $("job").value = localStorage.getItem("jk-job") || "0";
} catch {}
if (!professions[selectedJob()]) $("job").value = "0";
function describe() {
  $("jobHint").textContent = professions[selectedJob()][1];
}
$("job").onchange = () => {
  describe();
  try {
    localStorage.setItem("jk-job", String(selectedJob()));
  } catch {}
};
describe();
const signed = (v) => (v > 0 ? "+" : "") + v;
const effect = (e) =>
  [
    e.rent ? "Sewa " + signed(e.rent) + "%" : "",
    e.build ? "Bangun " + signed(e.build) + "%" : "",
  ]
    .filter(Boolean)
    .join(" · ");
const pname = (m) => policies[m.policy]?.[0] || "Netral";
export function marketUI(c, regions) {
  const trigger = $("news"),
    report = $("report"),
    vote = $("pemilu");
  let state,
    deadline = 0,
    tab = 0,
    previous,
    notice;
  vote.oncancel = (e) => e.preventDefault();
  const tick = () => {
    const t = vote.querySelector("time");
    if (t)
      t.textContent =
        Math.max(0, Math.ceil((deadline - performance.now()) / 1000)) + " dtk";
  };
  setInterval(tick, 250);
  function election(e) {
    if (!e) {
      vote.close();
      previous = null;
      return;
    }
    deadline = state.localEnd;
    const key = e.n + "-" + e.sent;
    if (previous !== key) {
      previous = key;
      vote.replaceChildren();
      make(vote, "time");
      make(vote, "small", "PEMILU NASIONAL • RONDE " + state.market.round);
      make(
        vote,
        "h2",
        e.sent
          ? "Pilihan terkunci"
          : e.eligible
            ? "Pilih satu kebijakan"
            : "Pemungutan suara",
      );
      make(vote, "p", "", "progress9");
      if (!e.sent && e.eligible) {
        const cast = async (v) => {
          vote.querySelectorAll("button").forEach((b) => (b.disabled = true));
          try {
            await c.send({ type: "vote", choice: v, n: e.n });
          } catch {
            vote.querySelector(".progress9").textContent =
              "Suara gagal dikirim. Gunakan HTTPS atau localhost.";
            vote
              .querySelectorAll("button")
              .forEach((b) => (b.disabled = false));
          }
        };
        const grid = make(vote, "section", "", "policies9");
        policies.forEach(([name, desc], i) => {
          const b = button(grid, "", () => cast(i));
          make(b, "b", name);
          make(b, "span", desc);
        });
        button(vote, "Abstain", () => cast(-1));
      }
      make(
        vote,
        "p",
        "Satu suara per pemain. Pilihan langsung dikunci. Tanpa jawaban dihitung abstain. Seri diundi di antara peraih suara terbanyak.",
      );
    }
    vote.querySelector(".progress9").textContent =
      e.received + " / " + e.total + " suara masuk";
    tick();
    if (!vote.open) vote.showModal();
  }
  function fill() {
    const s = state,
      m = s.market,
      me = c.me();
    report.replaceChildren();
    const head = make(report, "header");
    button(head, "Tutup", () => report.close());
    make(head, "small", "JURAGAN KOTA   /   RONDE " + m.round);
    make(head, "h2", "Pasar Nusantara");
    const nav = make(report, "nav");
    ["Ikhtisar", "Harga tanah", "Kebijakan", "Riwayat"].forEach((name, i) =>
      button(nav, name, () => {
        tab = i;
        fill();
        report.scrollTop = 0;
      }).classList.toggle("chosen", tab === i),
    );
    const section = (title, text) => {
      const a = make(report, "article");
      make(a, "b", title);
      make(a, "p", text);
      return a;
    };
    if (tab === 0) {
      const grid = make(report, "div", "", "stats9");
      for (const [k, v] of [
        ["Inflasi", signed(m.inflation) + " poin"],
        ["Stabilitas", m.stability + "/100"],
        ["Indeks harga", m.prices],
        ["Bunga baru", c.eco.rate(s, me) + "%"],
      ]) {
        const b = make(grid, "div");
        make(b, "small", k);
        make(b, "strong", v);
      }
      make(
        report,
        "p",
        "Indeks awal 100. Stabilitas rendah memperbesar fluktuasi sektor dan bisa menaikkan bunga. Harga papan mengikuti pasar sebelum diskon pribadi.",
      );
      const bars = make(report, "article");
      sectors.forEach((name, i) => {
        const row = make(bars, "div", "", "index9");
        make(row, "span", name);
        const line = make(row, "div"),
          v = m.index[i],
          bar = make(line, "i");
        bar.style.width = ((v - 60) / 80) * 100 + "%";
        bar.style.background = v < 100 ? "#ffa47c" : "#79ddbe";
        make(row, "b", v);
      });
      if (m.local)
        section(
          "Lokal • " + m.local.title,
          m.local.name + " · " + effect(m.local) + " · hingga akhir ronde ini",
        );
      if (m.region)
        section(
          "Regional • " + m.region.title,
          regions[m.region.group][0] +
            " · " +
            effect(m.region) +
            " · hingga akhir ronde " +
            (m.region.end - 1),
        );
      if (s.news)
        section(
          "Nasional • " + s.news.title,
          duit(s.news.desc) +
            ([
              "panen",
              "blt",
              "pajak",
              "banjir",
              "lebaran",
              "agustus",
              "stabil",
            ].includes(s.news.id)
              ? " Sudah diterapkan."
              : " Hingga akhir ronde " + (s.newsRound + 4) + "."),
        );
      section(
        "Kebijakan • " + pname(m),
        policies[m.policy]?.[1] ||
          "Pemilu berikutnya pada ronde " +
            (m.round + ((4 - (m.round % 5) + 5) % 5)) +
            ".",
      );
      if (m.local)
        make(
          report,
          "p",
          "Lingkaran kecil berdenyut menandai peristiwa lokal. Lingkaran besar menandai kawasan. Warna jingga menunjukkan penurunan sewa.",
        );
      if (me >= 0)
        section(
          "Profesi • " + professions[job(s, me)][0],
          professions[job(s, me)][1] +
            " Gaji berikutnya " +
            rp(c.eco.salary(s, me)) +
            ".",
        );
    }
    if (tab === 1) {
      make(
        report,
        "p",
        "Harga beli langsung sesuai profesimu. Sewa mengikuti kepemilikan saat ini, sebelum kupon, promosi, janji dan duel.",
      );
      const filter = make(report, "select");
      filter.setAttribute("aria-label", "Pilih sektor");
      for (const title of ["Semua sektor", ...sectors])
        make(filter, "option", title);
      const list = make(report, "div");
      function show() {
        list.replaceChildren();
        const row = (a, b, d) => {
          const r = make(list, "div", "", "quote9");
          make(r, "span", a);
          make(r, "span", b);
          make(r, "span", d);
        };
        row("Provinsi", "Beli", "Sewa");
        c.TILES.forEach((t, i) => {
          if (
            t.type !== "city" ||
            (filter.selectedIndex && filter.value !== t.sector)
          )
            return;
          row(
            t.name + (s.owner[i] != null ? " ◆" : ""),
            rp(c.eco.buy(s, t, me)),
            rp(c.eco.rent(s, i)),
          );
        });
      }
      filter.onchange = show;
      show();
      make(report, "small", "◆ Sudah dimiliki. Harga beli menjadi acuan saja.");
    }
    if (tab === 2) {
      const a = m.result;
      make(
        report,
        "p",
        a
          ? "Hasil ronde " +
              a.round +
              " • " +
              (a.draw ? "Seri, hasil undian • " : "") +
              pname(m) +
              " • Abstain " +
              a.abstain
          : "Pemilu pertama pada ronde 4. Setiap lima ronde berikutnya, pemain memilih lagi.",
      );
      policies.forEach(([name, desc], i) =>
        section(
          (m.policy === i ? "✓ " : "") +
            name +
            (a ? " • " + a.tally[i] + " suara" : ""),
          desc,
        ),
      );
    }
    if (tab === 3) {
      if (!m.history.length) make(report, "p", "Belum ada peristiwa.");
      m.history.forEach((v) => section("Ronde " + v.round, v.text));
    }
  }
  trigger.onclick = () => {
    if (state?.market && !state.election) {
      fill();
      report.showModal();
      report.scrollTop = 0;
    }
  };
  return (s) => {
    state = s;
    const m = s.market;
    trigger.hidden = !m;
    if (!m) return;
    if (
      s.election ||
      s.ask ||
      s.duel ||
      s.auction ||
      s.rescue ||
      s.deal ||
      s.phase === "over"
    )
      report.close();
    election(s.election);
    trigger.replaceChildren();
    make(
      trigger,
      "b",
      "Pasar " +
        m.prices +
        "  •  " +
        signed(m.inflation) +
        " poin  •  Stabilitas " +
        m.stability,
    );
    make(
      trigger,
      "small",
      (s.news?.title || "Ekonomi Nusantara") + "   /   " + pname(m) + "  ↗",
    );
    const key = [m.round, m.result?.round].join(":");
    if (notice !== key) {
      notice = key;
      if (report.open) fill();
      const a = $("announce");
      a.classList.remove("show");
      const result = m.result?.round === m.round;
      if (!s.election && (result || s.newsRound === m.round - 1)) {
        a.replaceChildren();
        make(a, "small", result ? "HASIL PEMILU" : "PERISTIWA NASIONAL");
        make(a, "h2", result ? pname(m) : s.news.title);
        make(
          a,
          "p",
          result
            ? policies[m.policy]?.[1] || "Semua abstain."
            : duit(s.news.desc),
        );
        void a.offsetWidth;
        a.classList.add("show");
      }
    }
  };
}
export function marketScene(T, scene, tiles, xz) {
  const group = new T.Group();
  scene.add(group);
  const material = new T.MeshBasicMaterial({
    color: 0xffdc74,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const regionMat = material.clone(),
    ring = new T.TorusGeometry(0.83, 0.049, 8, 40);
  const circles = Array.from({ length: 5 }, (_, i) => {
    const circle = new T.Mesh(ring, i ? regionMat : material);
    circle.rotation.x = -Math.PI / 2;
    circle.visible = false;
    group.add(circle);
    return circle;
  });
  const n = 125,
    geo = new T.BufferGeometry(),
    data = new Float32Array(n * 3);
  for (let j = 0; j < data.length; j += 3) {
    data[j] = Math.random() * 28 - 14;
    data[j + 1] = Math.random() * 9;
    data[j + 2] = Math.random() * 28 - 14;
  }
  geo.setAttribute("position", new T.BufferAttribute(data, 3));
  const dust = new T.Points(
    geo,
    new T.PointsMaterial({
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  group.add(dust);
  dust.visible = false;
  let last = "",
    speed = 0;
  function mark(index, i) {
    const [x, z] = xz(i);
    circles[index].position.set(x, 0.31, z);
    circles[index].visible = true;
  }
  function sync(s) {
    const m = s.market;
    if (!m || last === m.round) return;
    last = m.round;
    circles.forEach((r) => (r.visible = false));
    if (m.local) {
      mark(
        0,
        tiles.findIndex((t) => t.name === m.local.name),
      );
      material.color.set(m.local.rent < 0 ? 0xff704c : 0xffd650);
    }
    if (m.region) {
      regionMat.color.set(m.region.rent < 0 ? 0xff9665 : 0x28dbdb);
      let j = 1;
      tiles.forEach((t, i) => {
        if (t.group === m.region.group) mark(j++, i);
      });
    }
    const id = s.news?.id,
      rain = id === "banjir" || m.region?.title === "Hujan lebat",
      haze = ["asap", "kemarau", "krisis"].includes(id);
    scene.fog.near = haze ? 27 : rain ? 48 : 110;
    scene.fog.far = haze ? 92 : rain ? 125 : 260;
    scene.fog.color.set(haze ? 0x827769 : rain ? 0x6b8a95 : 0x174343);
    dust.visible = !!id || rain;
    dust.material.color.set(
      rain
        ? 0xa3dafa
        : haze
          ? 0xcaac7c
          : ["panen", "blt", "umkm", "stabil"].includes(id)
            ? 0x85eda7
            : ["digital", "bandara", "tol", "ikn"].includes(id)
              ? 0x76daff
              : ["budaya", "pon", "agustus"].includes(id)
                ? 0xff7467
                : 0xffcd67,
    );
    dust.material.size = rain ? 0.065 : haze ? 0.095 : 0.105;
    geo.setDrawRange(0, scene.userData.low ? 35 : n);
    speed = rain ? 0.005 : haze ? 0.00035 : 0.0009;
  }
  function tick(t) {
    if (circles[0].visible)
      circles[0].scale.setScalar(0.81 + Math.sin(t * 0.003) * 0.08);
    if (!dust.visible || !t) return;
    for (let i = 0; i < n; i++)
      data[i * 3 + 1] = 0.5 + ((i * 1.37 + 9 - ((t * speed) % 9)) % 9);
    geo.attributes.position.needsUpdate = true;
  }
  return { sync, tick };
}
