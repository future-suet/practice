const exercises = new Map([
  ["ベンチプレス", ["胸", "肩", "腕"]],
  ["ダンベルフライ", ["胸"]],
  ["腕立て伏せ", ["胸", "肩", "腕"]],
  ["懸垂", ["背中", "腕"]],
  ["ラットプルダウン", ["背中", "腕"]],
  ["デッドリフト", ["背中", "お尻", "脚"]],
  ["ショルダープレス", ["肩", "腕"]],
  ["サイドレイズ", ["肩"]],
  ["アームカール", ["腕"]],
  ["クランチ", ["腹"]],
  ["レッグレイズ", ["腹"]],
  ["スクワット", ["脚", "お尻"]],
  ["レッグプレス", ["脚", "お尻"]],
  ["カーフレイズ", ["脚"]],
  ["ヒップスラスト", ["お尻"]],
]);

const form = document.querySelector("#workout");
const date = document.querySelector("#date");
const exercise = document.querySelector("#exercise");
const weight = document.querySelector("#weight");
const reps = document.querySelector("#reps");
const message = document.querySelector('[role="alert"]');
const records = document.querySelector("#records");
const now = new Date();
date.value = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

for (const [name, parts] of exercises) {
  exercise.add(new Option(`${name}（${parts.join("・")}）`, name));
}

for (const part of ["胸", "背中", "肩", "腕", "腹", "脚", "お尻"]) {
  const label = document.createElement("span");
  label.textContent = part;
  label.dataset.part = part;
  document.querySelector("#parts").append(label);
}

for (const input of [weight, reps]) {
  const steps = input === weight ? 100 : 1;
  input.previousElementSibling.onclick = () => input.stepDown(steps);
  input.nextElementSibling.onclick = () => input.stepUp(steps);
}

let sets = [];
function render() {
  const trained = new Set(sets.flatMap(set => exercises.get(set.name)));
  for (const element of document.querySelectorAll("[data-part]")) {
    element.classList.toggle("active", trained.has(element.dataset.part));
  }
  document.querySelector("#count").textContent = `${trained.size} / 7 部位`;
  document.querySelector("#total").textContent = `${sets.length} セット`;
  records.replaceChildren();
  if (!sets.length) {
    const empty = document.createElement("p");
    empty.textContent = "この日の記録はまだありません";
    records.append(empty);
  }
  sets.forEach(({ name, kg, count }, index) => {
    const row = document.createElement("div");
    row.className = "record";
    const title = document.createElement("b");
    title.textContent = name;
    const remove = document.createElement("button");
    remove.textContent = "削除";
    remove.onclick = () => save(sets.filter((_, i) => i !== index));
    row.append(title, `${kg === 0 ? "自重" : kg + " kg"} × ${count} 回`, remove);
    records.append(row);
  });
}

function save(next) {
  try {
    localStorage.setItem(`replog:${date.value}`, JSON.stringify(next));
    message.textContent = "";
  } catch {
    message.textContent = "ブラウザに保存できません。変更はこの画面でのみ有効です。";
  }
  sets = next;
  render();
}

function load() {
  message.textContent = "";
  sets = [];
  try {
    const stored = JSON.parse(localStorage.getItem(`replog:${date.value}`) ?? "[]");
    sets = stored.filter(set => exercises.has(set?.name) &&
      Number.isFinite(set.kg) && Number.isInteger(set.count));
  } catch {
    message.textContent = "ブラウザの記録を読み込めませんでした。";
  }
  render();
}

date.addEventListener("input", load);
form.addEventListener("submit", event => {
  event.preventDefault();
  save([{ name: exercise.value, kg: weight.valueAsNumber, count: reps.valueAsNumber }, ...sets]);
});
load();
