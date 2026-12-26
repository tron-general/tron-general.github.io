function setContact(id, value, scheme) {
  if (!value) return;
  const a = document.createElement("a");
  a.href = scheme + (scheme === "tel:" ? value.replace(/[^\d+]/g, "") : value);
  a.textContent = value;
  document.getElementById(id).replaceChildren(a);
}

async function getJson(path) {
  const res = await fetch("https://api.github.com" + path);
  if (!res.ok) throw new Error("GitHub " + res.status);
  return res.json();
}

function repoItem(repo) {
  const li = document.createElement("li");
  const h3 = document.createElement("h3");
  const a = document.createElement("a");
  a.href = repo.html_url;
  a.textContent = repo.name;
  h3.append(a);
  const p = document.createElement("p");
  p.textContent = repo.description || "설명이 아직 없습니다.";
  const small = document.createElement("small");
  const license = repo.license && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : "라이선스 확인 필요";
  small.textContent = [repo.language, license].filter(Boolean).join(", ");
  li.append(h3, p, small);
  // 릴리스가 있으면 최신 버전과 다운로드 링크를 덧붙인다. 없으면 404이므로 무시한다.
  getJson(`/repos/${repo.full_name}/releases/latest`).then((r) => {
    const link = document.createElement("a");
    link.href = r.html_url;
    link.textContent = `${r.tag_name} 다운로드`;
    small.append(", ", link);
  }).catch(() => {});
  return li;
}

async function loadRepos() {
  if (!SITE.github) return;
  const name = encodeURIComponent(SITE.github);
  const box = document.getElementById("repos");
  const more = document.getElementById("github-link");
  more.querySelector("a").href = `https://github.com/${name}`;
  more.hidden = false;
  try {
    const all = await getJson(`/users/${name}/repos?sort=updated&per_page=100`);
    const repos = all.filter((r) => !r.fork && !r.archived && r.name !== ".github" && !r.name.toLowerCase().endsWith(".github.io")).slice(0, 6);
    if (!repos.length) return;
    const ul = document.createElement("ul");
    ul.className = "repo-list";
    ul.append(...repos.map(repoItem));
    box.replaceChildren(ul);
  } catch {
    box.firstElementChild.textContent = "프로젝트 목록을 불러오지 못했습니다. GitHub에서 직접 확인해 주세요.";
  }
}

setContact("phone", SITE.phone, "tel:");
setContact("email", SITE.email, "mailto:");
loadRepos();
