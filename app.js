// data.js의 DATA를 화면에 그린다. 내용은 직접 작성한 데이터라 별도 이스케이프를 하지 않는다.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const short = (url) => url.replace(/^https?:\/\//, "");

const solveHtml = (s) => `
  <div class="solve">
    <h4>${s.title}</h4>
    <dl class="solve-body">
      <dt>문제</dt><dd>${s.problem}</dd>
      <dt>해결</dt><dd>${s.action}</dd>
      ${s.result ? `<dt>결과</dt><dd>${s.result}</dd>` : ""}
    </dl>
  </div>`;

const ADR_PRINT_ROWS = 4; // PDF에는 앞의 4행만 (style.css의 인쇄 규칙과 짝)
const adrHtml = (rows) => !rows.length ? "" : `
  <h4 class="sub">기술 선택 기록</h4>
  <table class="adr">
    <thead><tr><th>결정</th><th>선택</th><th>이유</th><th>감수한 것</th></tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>
  ${rows.length > ADR_PRINT_ROWS ? `<p class="print-only note">외 ${rows.length - ADR_PRINT_ROWS}건은 웹에서 볼 수 있습니다.</p>` : ""}`;

const chipsHtml = (stack, max) => {
  const shown = stack.slice(0, max);
  const rest = stack.length - shown.length;
  return `<ul class="chips">${shown.map((s) => `<li>${s}</li>`).join("")}${rest > 0 ? `<li class="rest">+${rest}</li>` : ""}</ul>`;
};

// 갤러리 카드의 앞면. 카드 보기에서만 보인다.
const faceHtml = (p) => `
  <div class="face">
    <div class="thumb ${p.imageFit || "cover"}">${p.thumb || p.image ? `<img src="${p.thumb || p.image}" alt="" loading="lazy">` : ""}</div>
    <div class="face-body">
      <p class="face-meta">${p.period}${p.badge ? `<span class="badge">${p.badge}</span>` : ""}</p>
      <h3><button type="button" class="open" data-open="${p.id}">${p.name}</button></h3>
      <p class="face-tag">${p.tagline}</p>
      ${chipsHtml(p.stack, p.featured ? 5 : 3)}
      ${p.featured && p.solved.length ? `<p class="face-solve"><span>문제 해결</span>${p.solved[0].title}</p>` : ""}
    </div>
  </div>`;

const figHtml = (src, alt, wide, note) => !src ? "" : `
  <a class="shot-link" href="${src}" target="_blank" rel="noopener" title="눌러서 원본 크기로 보기"><img class="shot${wide ? " wide" : ""}" src="${src}" alt="${alt || ""}" loading="lazy"></a>
  ${note ? `<p class="shot-note">${note}</p>` : ""}`;

// 상세. 카드 보기에서는 눌렀을 때 뜨는 창, 이어보기와 PDF에서는 본문으로 그대로 펼쳐진다.
const bodyHtml = (p) => `
  <dialog class="body" aria-label="${p.name}">
    <form method="dialog" class="close-row"><button class="close">닫기</button></form>
    <div class="sheet">
      <header>
        <h3>${p.name}</h3>
        <p class="meta">${p.period}</p>
        <p class="meta">${p.context}</p>
      </header>
      <p class="tagline">${p.tagline}</p>
      ${figHtml(p.image, p.imageAlt, p.imageWide, p.imageNote)}
      ${figHtml(p.image2, p.image2Alt, p.imageWide, p.image2Note)}
      ${figHtml(p.image3, p.image3Alt, p.imageWide, p.image3Note)}
      <p class="role"><b>맡은 일</b> ${p.role}</p>
      ${chipsHtml(p.stack, 99)}
      <div class="results"><b>결과</b>${list(p.results)}</div>
      <div class="solved">
        <h4 class="sub">문제 해결</h4>
        ${p.solved.map(solveHtml).join("")}
      </div>
      <details class="more">
        <summary>구현 내용 · 기술 선택 더 보기</summary>
        <h4 class="sub">구현 내용</h4>
        ${list(p.more.features)}
        ${adrHtml(p.more.adr)}
        ${p.more.solved.length ? `<h4 class="sub">그 밖의 문제 해결</h4>${p.more.solved.map(solveHtml).join("")}` : ""}
        <h4 class="sub">배운 점</h4>
        <p>${p.more.learned}</p>
      </details>
      <footer><a href="${p.repo}">${short(p.repo)}</a></footer>
    </div>
  </dialog>`;

const projectHtml = (p) => `
  <article class="project${p.featured ? " featured" : ""}" id="${p.id}" data-field="${p.field}">
    <label class="pick"><input type="checkbox" checked> PDF에 포함</label>
    ${faceHtml(p)}
    ${bodyHtml(p)}
  </article>`;

function render() {
  const pr = DATA.profile;
  $("#about").innerHTML = `
    <div>
      <p class="eyebrow">${pr.name} · ${pr.role}</p>
      <h1>${pr.tagline}</h1>
      <p class="intro">${pr.intro}</p>
      <p class="contact">
        <a href="${pr.github}">${short(pr.github)}</a>
        <a href="mailto:${pr.email}">${pr.email}</a>
        <span id="phone-print" class="print-only"></span>
      </p>
      <ul class="facts">${pr.facts.map((f) => `<li>${f}</li>`).join("")}</ul>
    </div>
    <img class="photo" src="${pr.photo}" alt="${pr.name} 사진">`;

  $("#glance").innerHTML = `<h2>프로젝트 한눈에 보기</h2>
    <ul class="glance">${DATA.projects.map((p) => `
      <li data-id="${p.id}">
        <button type="button" class="g-name" data-open="${p.id}">${p.name}</button>
        <span class="g-kind">${p.period} · ${p.kind}</span>
        <span class="g-sum">${p.glance}</span>
      </li>`).join("")}</ul>`;

  // 대표 프로젝트(앞의 featured)와 그 외를 소제목으로 나눈다. 순서는 시간순이 아니라 대표성 순이다.
  const group = (p) => (p.featured ? "main" : "more");
  const title = { main: "대표 프로젝트", more: "그 외 프로젝트" };
  let prev = "";
  $("#project-list").innerHTML = DATA.projects.map((p) => {
    const g = group(p);
    const head = g !== prev ? `<h3 class="group-title" data-group="${g}">${title[g]}</h3>` : "";
    prev = g;
    return head + projectHtml(p).replace('<article class="project', `<article data-group="${g}" class="project`);
  }).join("");

  $("#papers").innerHTML = `<h2>논문</h2>${DATA.papers.map((p) => `
    <article class="paper">
      <p class="meta">${p.venue}</p>
      <h3>${p.title}</h3>
      <p class="tagline">${p.summary}</p>
      <dl class="solve-body">${p.points.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
    </article>`).join("")}`;

  $("#awards").innerHTML = `<h2>수상 · 대회</h2><ul class="awards">${DATA.awards.map((a) => `
    <li><span class="meta">${a.date}</span><b>${a.title}</b>
      <span class="meta">${a.by}${a.link ? ` · <a href="${a.link}">프로젝트 보기</a>` : ""}</span></li>`).join("")}</ul>`;

  $("#resume").innerHTML = `<h2>이력</h2><div class="resume-grid">${Object.entries(DATA.resume).map(([title, rows]) => `
    <div><h3>${title}</h3><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl></div>`).join("")}</div>`;
}

function press(group, btn) {
  $$("button", group).forEach((b) => b.setAttribute("aria-pressed", b === btn));
}

function setFilter(field) {
  $$(".project").forEach((a) => (a.hidden = !!field && a.dataset.field !== field));
  $$(".group-title").forEach((t) => (t.hidden = !$(`.project[data-group="${t.dataset.group}"]:not([hidden])`)));
  press($("#filter"), $(`#filter [data-filter="${field}"]`));
}

// 카드 보기에서는 상세 창을 열고, 이어보기에서는 그 프로젝트로 스크롤한다.
function openProject(id) {
  const art = document.getElementById(id);
  if (!art) return;
  if (art.hidden) setFilter("");
  if (document.body.classList.contains("cards")) $("dialog.body", art).showModal();
  else art.scrollIntoView();
}

function bind() {
  $("#view").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    document.body.classList.toggle("cards", btn.dataset.view === "cards");
    press($("#view"), btn);
  });

  $("#filter").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn) setFilter(btn.dataset.filter);
  });

  document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) return openProject(open.dataset.open);
    // 수상 목록의 "프로젝트 보기" 같은 #프로젝트 링크
    const a = e.target.closest('a[href^="#"]');
    const target = a && document.getElementById(a.getAttribute("href").slice(1));
    if (target?.classList.contains("project")) {
      e.preventDefault();
      openProject(target.id);
    }
    // 창 바깥(어두운 배경)을 누르면 닫는다
    if (e.target.matches("dialog.body")) e.target.close();
  });

  // PDF 내보내기 모드: 이때만 체크박스가 보인다
  const bar = $("#export-bar");
  const count = () => {
    const picks = $$(".pick input");
    $("#export-count").textContent = `${picks.filter((c) => c.checked).length} / ${picks.length}개 선택`;
    const skipped = new Set();
    picks.forEach((c) => {
      const card = c.closest(".project");
      card.classList.toggle("skip", !c.checked);
      if (!c.checked) skipped.add(card.id);
    });
    $$("#glance li").forEach((li) => li.classList.toggle("skip", skipped.has(li.dataset.id)));
  };
  const exporting = (on) => {
    if (on) setFilter(""); // 선택은 전체 목록에서 한다
    document.body.classList.toggle("exporting", on);
    bar.hidden = !on;
    count();
  };
  $("#export-btn").addEventListener("click", () => exporting(true));
  $("#export-cancel").addEventListener("click", () => exporting(false));
  $("#project-list").addEventListener("change", count);

  bar.addEventListener("submit", (e) => {
    e.preventDefault();
    const full = bar.elements.depth.value === "full";
    document.body.classList.toggle("print-full", full);
    $("#phone-print").textContent = $("#phone").value.trim();
    const opened = full ? $$("details.more:not([open])") : [];
    opened.forEach((d) => (d.open = true));
    addEventListener("afterprint", () => {
      opened.forEach((d) => (d.open = false));
      document.body.classList.remove("print-full");
      $("#phone-print").textContent = "";
      exporting(false);
    }, { once: true });
    print();
  });
}

render();
bind();
