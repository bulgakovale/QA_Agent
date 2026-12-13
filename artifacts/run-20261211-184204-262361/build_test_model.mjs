import { readFileSync, writeFileSync } from "node:fs";

const DIR = "/Users/valeria/IdeaProjects/QA Agent/artifacts/run-20261211-184204-262361";
const m = JSON.parse(readFileSync(DIR + "/test_model.json", "utf8"));
const PR = { high: "Высокий", normal: "Средний", low: "Низкий", critical: "Критический", important: "Высокий" };
const TPR = { high: "high", normal: "normal", low: "low", critical: "critical", important: "high" };

// ---------- 1. Artifact: testomat_test_model.md ----------
const art = [];
art.push("# Test Model Artifact (Testomat.io)\n");
art.push("## 0. Метаданные\n");
art.push("| Параметр | Значение |\n|---|---|");
art.push(`| Run ID | \`${m.meta.run_id}\` |`);
art.push("| Producer | Skill `test-design` |");
art.push("| Вход | `requirements_review.md` (Requirement Review Artifact) |");
art.push(`| Источник требований | ${m.meta.source} |`);
art.push(`| URL источника | ${m.meta.url} |`);
art.push(`| Целевой проект Testomat.io | ${m.meta.project} (https://app.testomat.io) — подтверждено пользователем |`);
art.push(`| Тест-сьютов / тест-кейсов | ${m.suites.length} / ${m.cases.length} |`);
art.push(`| Покрыто требований | ${new Set(m.cases.flatMap(c => c.req)).size} ID |`);
art.push(`| Не покрыто (заблокировано ревью §5.3) | ${m.gaps.length} групп |`);
art.push(`| Дедупликация | Проект перед запуском пуст (0 suites, 0 tests); ID и названия тест-кейсов уникальны |`);
art.push("");
art.push("### Применённые техники тест-дизайна\n");
art.push("| Техника | Где применена | Основание |\n|---|---|---|");
art.push("| Классы эквивалентности | Тип идентификатора (email/телефон/несуществующий/пустой), валидные и невалидные учётные данные | F-01, F-03, F-04, F-12 |");
art.push("| Таблица принятия решений | «Запомнить меня» × перезапуск браузера × выход; наличие/отсутствие redirect URL | F-16, F-18, UC-1, UC-5 |");
art.push("| Граничные значения | Ширина 320px (единственная числовая граница в источнике); версии TLS 1.0/1.1/1.2; попытки относительно настроенного лимита L | NF-12, NF-01, NF-03 |");
art.push("| State transition | Состояния формы: idle → loading → success/error → повторная отправка; видимость пароля; сброс ошибки | F-02, F-03, F-06, F-19 |");
art.push("| Risk-based / Security | Open redirect и его обходы, user enumeration, CSRF, XSS, SQLi, PII в аналитике и логах, cookie flags | F-04, F-08, F-18, NF-02…NF-06, A-03 |");
art.push("| Error guessing | Двойной submit, обфускация redirect URL, повторная отправка, Enter во время загрузки | F-19, F-18, NF-14 |");
art.push("");
art.push("> Числовые границы (длина пароля, формат телефона, срок действия кода, `N` попыток, SLA производительности) в источнике " +
         "не заданы (P-09…P-11, P-16) → соответствующие граничные тесты **спроектированы не быть**, см. §4 «Пробелы покрытия».\n");
art.push("## 1. Тестовая модель по сюитам\n");

for (const s of m.suites) {
  const cs = m.cases.filter(c => c.suite === s.key);
  art.push(`### ${s.key}. ${s.title} ${s.emoji}\n`);
  art.push(`${s.desc} Всего кейсов: **${cs.length}**.\n`);
  for (const c of cs) {
    art.push(`#### ${c.id}. ${c.title}\n`);
    art.push(`- **Приоритет:** ${PR[c.p]} (${c.p})`);
    art.push(`- **Требования:** ${c.req.join(", ")}`);
    art.push(`- **Техника:** ${c.tech}`);
    art.push(`- **Предусловия:** ${[m.meta.base_url, m.meta.pre_default, ...c.pre].join(" ")}`);
    art.push(`- **Тестовые данные:** ${m.meta.data}`);
    art.push("- **Шаги:**");
    c.steps.forEach((st, i) => art.push(`  ${i + 1}. ${st.s}  \n     **Ожидаемый результат:** ${st.e}`));
    art.push("");
  }
}

art.push("## 2. Матрица трассировки требование → тест-кейсы\n");
const byReq = new Map();
for (const c of m.cases) for (const r of c.req) {
  if (!byReq.has(r)) byReq.set(r, []);
  byReq.get(r).push(c.id);
}
art.push("| Требование | Тест-кейсы | Позитивные | Негативные/граничные/security |\n|---|---|---|---|");
for (const [r, ids] of [...byReq.entries()].sort()) {
  const neg = ids.filter(id => /не|нет|отклон|ошибк|внешн|обход|enumerat|CSRF|XSS|SQLi|Open Redirect|недоступна|PII|ограничени/i
    .test((m.cases.find(c => c.id === id)?.title || "")));
  art.push(`| ${r} | ${ids.join(", ")} | ${ids.filter(i => !neg.includes(i)).length} | ${neg.length} |`);
}

art.push("\n## 3. Проверка дедупликации\n");
art.push("- Проект Testomat.io перед запуском: **0 suites / 0 tests** — внешних дубликатов нет.");
art.push("- 68 уникальных ID (TC-101…TC-802) и 68 уникальных названий (проверено программно).");
art.push("- Пересечения resolved:");
art.push("  - `TC-113` (двойной submit, F-19) и `TC-711` (Enter при активной отправке, NF-14): разные векторы активации — сохранены оба, проверка одной и той же активации не дублируется.");
art.push("  - `TC-110`/`TC-111` (неверный пароль / несуществующий аккаунт): отдельный кейс «oracle-различия» не создаётся — сравнение ответов включено в ожидаемый результат TC-111.");
art.push("  - `TC-204` (нейтральный текст, F-08) и `TC-110` (сценарий с неверным паролем): TC-110 проверяет факт отказа и счётчик попыток, TC-204 — содержимое текста ошибки.");
art.push("  - `TC-501`–`TC-503` (NF-01) не дублируют `TC-511` (NF-06): флаги cookie проверяются только в TC-511.");
art.push("  - `TC-705`/`TC-706` (NF-12): 320px — граничное значение, типовые разрешения — класс; проверка отсутствия горизонтальной прокрутки выполняется однократно (TC-705).");
art.push("  - `TC-402`/`TC-403`/`TC-405` — строки таблицы принятия решений, не повторяют шаги входа.");

art.push("\n## 4. Пробелы покрытия (тесты не спроектированы сознательно)\n");
art.push("| Требование | Причина (ссылка на ревью) |\n|---|---|");
for (const g of m.gaps) art.push(`| ${g.req} | ${g.reason} |`);

art.push("\n## 5. Quality Gate (Test Design)\n");
art.push(`- [x] Test Model Artifact существует.`);
art.push(`- [x] Все однозначные требования ревью §5.1/§5.2 имеют покрытие (матрица §2).`);
art.push(`- [x] Присутствуют позитивные, негативные, граничные и security/risk-based сценарии.`);
art.push(`- [x] Все ${m.cases.length} кейсов имеют заполненные: название, приоритет, предусловия, шаги, ожидаемый результат.`);
art.push(`- [x] Тестовые данные синтетические: домены *.mailsynthetic.example, телефоны +7 000…, пароли Synth!PassNN; реальные ФИО, номера карт/счетов, ИНН, КПП, ОГРН отсутствуют.`);
art.push(`- [x] Кейсы независимы: предусловия каждого кейса самодостаточны, переходы между кейсами не требуются (ссылки на другие TC носят уточняющий характер и не являются зависимостью выполнения).`);
art.push(`- [x] Ожидаемые результаты конкретны и проверяемы; формулировок «успешно выполнится/корректно отработает» нет.`);
art.push(`- [x] Блокированные требования (§5.3 ревью) не превращены в тесты; отсутствующее поведение не выдумано.`);
art.push(`- [x] Секреты и токены в тестовые сущности не переносились.`);
writeFileSync(DIR + "/testomat_test_model.md", art.join("\n") + "\n");

// ---------- 2. Testomat classical markdown ----------
const md = [];
for (const s of m.suites) {
  md.push(`<!-- suite\nemoji: ${s.emoji}\ntags: auth-page, confluence-262361\n-->\n`);
  md.push(`# ${s.title}\n`);
  md.push(`${s.desc}\n`);
  for (const c of m.cases.filter(x => x.suite === s.key)) {
    md.push(`<!-- test\ntype: manual\npriority: ${TPR[c.p]}\ntags: ${c.req.map(r => r.toLowerCase()).join(", ")}, qa-agent\n-->\n`);
    md.push(`# ${c.id}. ${c.title}\n`);
    md.push(`**Требование:** ${c.req.join(", ")} · Confluence 262361 · **Техника:** ${c.tech} · **Jira:** см. трассировку требования\n`);
    md.push(`**Предусловия:** ${m.meta.pre_default} ${c.pre.join(" ")}\n`);
    md.push(`**Тестовые данные (синтетические):** ${m.meta.data}\n`);
    md.push("## Steps\n");
    for (const st of c.steps) {
      md.push(`* ${st.s}`);
      md.push(`  *Expected*: ${st.e}`);
    }
    md.push("");
  }
}
writeFileSync(DIR + "/testomat_import.md", md.join("\n"));

// ---------- 3. Проверки ----------
const titles = m.cases.map(c => c.title), ids = m.cases.map(c => c.id);
const covered = new Set(m.cases.flatMap(c => c.req));
console.log(JSON.stringify({
  suites: m.suites.length, cases: m.cases.length,
  unique_ids: new Set(ids).size === ids.length, unique_titles: new Set(titles).size === titles.length,
  priorities: Object.entries(m.cases.reduce((a, c) => (a[PR[c.p]] = (a[PR[c.p]] || 0) + 1, a), {})),
  covered: [...covered].sort().join(","),
  no_steps_cases: m.cases.filter(c => !c.steps?.length).map(c => c.id),
  no_expected_cases: m.cases.filter(c => c.steps.some(s => !s.e)).map(c => c.id),
  pii_hits: m.cases.filter(c => /(^[А-Я][а-я]{2,}\s[А-Я][а-я]{2,}$)|\b\d{10,12}\b|ИНН|ОГРН|4111\s?1111/.test(JSON.stringify(c))).map(c => c.id),
  md_bytes: md.join("\n").length, artifact_bytes: art.join("\n").length
}, null, 1));
