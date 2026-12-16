(() => {
  const picks = document.querySelector(".picks");
  if (!picks) return;
  document.documentElement.classList.add("js");
  const all = (s) => [...document.querySelectorAll(s)];
  const receipt = document.querySelector(".receipt");
  const num = (n) => n.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
  let basis = all(".plan")[0].dataset.basis;
  let plan = picks.dataset.main;
  let where = "한국";

  const line = (dl, k, v) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = k; dd.textContent = v; dl.append(dt, dd);
  };
  const print = (row) => {
    const r = JSON.parse(row.dataset.r), dl = document.createElement("dl");
    const h = document.createElement("h2"), p = document.createElement("p"), sum = document.createElement("p"), tail = document.createElement("p");
    h.textContent = r.where;
    p.textContent = `${plan} 한 달 요금`;
    line(dl, "현지 표시 가격", r.local);
    if (r.rate) {
      line(dl, `${r.where} 세금 ${r.rate}%`, `−${r.cur} ${num(r.tax)}`);
    } else line(dl, "표시 가격 속 세금", r.rate === 0 ? "없음" : "확인 못 함");
    line(dl, r.rate === null ? "비교에 쓴 금액" : "세금 뺀 가격", `${r.cur} ${num(r.net)}`);
    const won = (n) => `약 ${(Math.round(n / 100) * 100).toLocaleString("ko-KR")}원`;
    sum.className = "sum";
    sum.textContent = won(r.won);
    tail.textContent = r.rate === null ? "세금이 들어 있는지 확인하지 못해 표시 가격을 그대로 바꿨어요."
      : basis === "web" || r.where === "한국" ? `한국 부가세 10%를 더하면 ${won(r.won * 1.1)}이에요.`
      : "낼 때는 그 나라 세금이 붙어요.";
    receipt.replaceChildren(h, p, dl, sum, tail);
    receipt.hidden = false;
    all("tr.on").forEach((x) => x.classList.remove("on"));
    row.classList.add("on");
  };
  const show = () => {
    const has = all(".plan").some((s) => s.dataset.basis === basis && s.dataset.plan === plan);
    if (!has) plan = all(".plan").find((s) => s.dataset.basis === basis).dataset.plan;
    all(".plan").forEach((s) => s.classList.toggle("show", s.dataset.basis === basis && s.dataset.plan === plan));
    all(".note").forEach((s) => s.classList.toggle("show", s.dataset.basis === basis));
    all("[data-set-basis]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.setBasis === basis));
    all("[data-set-plan]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.setPlan === plan));
    const rows = all(".plan.show tbody tr");
    print(rows.find((r) => JSON.parse(r.dataset.r).where === where) ?? rows[0]);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-set-basis],[data-set-plan],tbody button");
    if (!b) return;
    if (b.dataset.setBasis) { basis = b.dataset.setBasis; show(); }
    else if (b.dataset.setPlan) { plan = b.dataset.setPlan; show(); }
    else if (receipt) {
      const row = b.closest("tr");
      if (!row.dataset.r) return;
      where = JSON.parse(row.dataset.r).where;
      print(row);
      if (receipt.getBoundingClientRect().top < 0) receipt.scrollIntoView({ block: "start" });
    }
  });
  show();
})();
