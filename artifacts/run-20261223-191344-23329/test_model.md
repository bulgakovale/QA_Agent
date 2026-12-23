# Test Model Artifact

- **run_id:** run-20261223-191344-23329
- **Источник требований:** Confluence pageId=2916353 — https://ufakazna.atlassian.net/wiki/spaces/~70121d265984c1c554926a4b75af37c2ff12f/pages/2916353/-
- **Testomat.io проект:** new-project-a84a9
- **Suite:** «Страница авторизации (Confluence 2916353)» (ID: e02339fd)
- **Проверка дублей:** до создания проект не содержал тестов и сьютов (total=0).

## TC-01 — F-01: Форма входа содержит поля «Email/Телефон» и «Пароль»

- **Local ID:** TC-01
- **Source Requirement:** F-01 (Confluence pageId=2916353, п. 2.1 «Форма входа»)
- **Priority:** HIGH
- **Type:** positive
- **Preconditions:** Страница авторизации интернет-магазина доступна.
- **Steps:**
  1. Открыть страницу авторизации интернет-магазина.
  2. Проверить состав полей формы входа.
- **Expected Result:** Отображается форма входа, содержащая поле «Email/Телефон» и поле «Пароль».
- **Risk Reference:** —
- **Testomat.io ID:** 06f902ca (https://app.testomat.io/projects/new-project-a84a9/test/06f902ca)
- **Jira traceability:** KAN-57

## TC-02 — F-02: Поле «Пароль» маскирует вводимые символы по умолчанию

- **Local ID:** TC-02
- **Source Requirement:** F-02 (Confluence pageId=2916353, п. 2.1 «Форма входа»)
- **Priority:** HIGH
- **Type:** positive
- **Preconditions:** Открыта страница авторизации интернет-магазина; поле «Пароль» пустое.
- **Steps:**
  1. Ввести в поле «Пароль» значение `TestPass123!` (синтетические данные).
  2. Проверить отображение символов в поле «Пароль».
- **Expected Result:** Символы в поле «Пароль» замаскированы (поле имеет тип password); открытое значение пароля не отображается.
- **Risk Reference:** RS-03
- **Testomat.io ID:** 85fd7cde (https://app.testomat.io/projects/new-project-a84a9/test/85fd7cde)
- **Jira traceability:** KAN-58

## TC-03 — F-02: Переключатель «Показать пароль» отображает введённый пароль

- **Local ID:** TC-03
- **Source Requirement:** F-02 (Confluence pageId=2916353, п. 2.1 «Форма входа»)
- **Priority:** HIGH
- **Type:** positive
- **Preconditions:** Открыта страница авторизации интернет-магазина; в поле «Пароль» введено `TestPass123!` (синтетические данные); символы замаскированы.
- **Steps:**
  1. Активировать переключатель «Показать пароль».
- **Expected Result:** Введённый пароль отображается в поле открытым текстом.
- **Risk Reference:** RS-03
- **Testomat.io ID:** cd08f78a (https://app.testomat.io/projects/new-project-a84a9/test/cd08f78a)
- **Jira traceability:** KAN-58

## TC-04 — F-02: Повторное переключение «Показать пароль» возвращает маскировку

- **Local ID:** TC-04
- **Source Requirement:** F-02 (Confluence pageId=2916353, п. 2.1 «Форма входа»)
- **Priority:** MEDIUM
- **Type:** boundary
- **Preconditions:** Открыта страница авторизации интернет-магазина; в поле «Пароль» введено `TestPass123!` (синтетические данные); пароль отображается открытым текстом после активации переключателя «Показать пароль».
- **Steps:**
  1. Повторно активировать переключатель «Показать пароль».
- **Expected Result:** Отображение пароля снова маскируется (поле возвращается к типу password); открытое значение пароля не отображается.
- **Risk Reference:** RS-03
- **Testomat.io ID:** b753ffca (https://app.testomat.io/projects/new-project-a84a9/test/b753ffca)
- **Jira traceability:** KAN-58

## TC-05 — F-04: Неверный пароль существующего аккаунта — нейтральная ошибка «Неверный email или пароль»

- **Local ID:** TC-05
- **Source Requirement:** F-04 (Confluence pageId=2916353, п. 2.1 «Форма входа»)
- **Priority:** HIGH
- **Type:** negative
- **Preconditions:** В системе существует тестовый аккаунт с email `qa.user@example.test` и паролем `ValidPass123!` (синтетические данные); открыта страница авторизации интернет-магазина.
- **Steps:**
  1. Ввести email `qa.user@example.test` в поле «Email/Телефон».
  2. Ввести неверный пароль `WrongPass123!` в поле «Пароль».
  3. Отправить форму входа.
- **Expected Result:** Валидация выполняется на сервере; вход не выполнен; отображается понятное сообщение об ошибке с текстом «Неверный email или пароль». Текст ошибки не указывает, что именно неверно, и не раскрывает существование аккаунта.
- **Risk Reference:** RS-01
- **Testomat.io ID:** d1a63915 (https://app.testomat.io/projects/new-project-a84a9/test/d1a63915)
- **Jira traceability:** KAN-59

## TC-06 — F-04: Несуществующий аккаунт — то же нейтральное сообщение без раскрытия существования аккаунта

- **Local ID:** TC-06
- **Source Requirement:** F-04 (Confluence pageId=2916353, п. 2.1 «Форма входа»)
- **Priority:** HIGH
- **Type:** risk-based
- **Preconditions:** Аккаунт с email `nonexistent.qa@example.test` отсутствует в системе (синтетические данные); открыта страница авторизации интернет-магазина.
- **Steps:**
  1. Ввести email `nonexistent.qa@example.test` в поле «Email/Телефон».
  2. Ввести пароль `AnyPass123!` в поле «Пароль».
  3. Отправить форму входа.
- **Expected Result:** Валидация выполняется на сервере; вход не выполнен; отображается понятное сообщение с текстом «Неверный email или пароль», совпадающее с сообщением для существующего аккаунта с неверным паролем (TC-05). Сообщение не раскрывает, что аккаунт не существует, и не уточняет, что именно неверно.
- **Risk Reference:** RS-01 (защита от перечисления аккаунтов)
- **Testomat.io ID:** ec73809b (https://app.testomat.io/projects/new-project-a84a9/test/ec73809b)
- **Jira traceability:** KAN-59

## Покрытие требований

| Требование | Тест-кейсы |
|---|---|
| F-01 | TC-01 |
| F-02 | TC-02, TC-03, TC-04 |
| F-04 | TC-05, TC-06 |

## Итоги Testomat.io

- **Создано тест-кейсов:** 6 (все в статусе manual)
- **created_ids:** 06f902ca, 85fd7cde, cd08f78a, b753ffca, d1a63915, ec73809b
- **Ошибки создания:** отсутствуют
- **Примечание:** попытка связать тесты с Jira-задачами через Testomat.io API вернула 400 «No connected Jira project for KAN-57/58/59» — в Testomat.io не подключена интеграция с Jira-проектом KAN. Это не влияет на создание тест-кейсов; трассировка сохранена в описании тестов и в настоящем Артефакте.
- **Test Design Gate:** PASSED
- **Testomat.io Gate:** PASSED
- **Статус:** SUCCESS
