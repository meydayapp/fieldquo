// app/i18n/marketingBase/ru.js
//
// Russian for the marketing site's core catalogue — nav, hero, pricing,
// FAQ, footer, contact, booking and the auth screens. Keys and
// {placeholders} match the English exactly; the braces are code, so they
// are copied through untranslated. Merged into the MARKETING half of
// app/i18n/messages.js, where check:translations gates a missing key.

export const MARKETING_BASE_RU = {
  "nav.features": "Возможности",
  "nav.product": "Продукт",
  "nav.pricing": "Тарифы",
  "pricing.group.winning": "Получение заказов",
  "pricing.group.doing": "Выполнение работы",
  "pricing.group.paid": "Получение оплаты",
  "pricing.group.running": "Управление бизнесом",
  "pricing.includedTitle": "Всё это есть на каждом тарифе",
  "pricing.includedBody":
    "Нет тарифа, который открывает расчёт себестоимости заказа, нет доплаты за AI, нет надстройки за приём оплаты. Тарифы отличаются только тем, сколько человек в них работает, — больше ничем.",
  "pricing.includedMore":
    "Это короткий список. Посмотреть всё, что умеет FieldQuo →",
  "nav.allFeatures": "Все функции",
  "nav.compare": "Сравнение",
  "nav.savings": "Экономия",
  "nav.glossary": "Словарь терминов",
  "product.allFeatures.label": "Все функции",
  "product.allFeatures.desc": "Каждая часть FieldQuo и что она вам даёт",
  "product.compare.label": "Сравнение",
  "product.compare.desc":
    "FieldQuo против Jobber, Housecall Pro, ServiceTitan и Projul",
  "nav.industries": "Отрасли",
  "nav.resources": "Материалы",
  "nav.contact": "Контакты",
  "nav.login": "Войти",
  "nav.signup": "Начать бесплатный период",
  "nav.dashboard": "Перейти в кабинет",
  "product.quoting.label": "Сметы и счета",
  "product.quoting.description":
    "Составляйте и отправляйте профессиональные сметы за минуты",
  "product.scheduling.label": "Планирование и диспетчеризация",
  "product.scheduling.description":
    "Бронирование в стиле Calendly, визиты и назначение исполнителей",
  "product.team.label": "Команда и зарплата",
  "product.team.description":
    "Учёт рабочего времени, выплаты подрядчикам, доступ по ролям",
  "product.analytics.label": "Аналитика и AI",
  "product.analytics.description": "Знайте свои цифры — и что с ними делать",
  "hero.title":
    "Сметы, счета и расписание для выездных сервисных команд",
  "hero.subtitle":
    "Составьте смету на месте, отправьте её, не успев отъехать от дома клиента, и получите оплату, не выбивая её ни у кого.",
  "hero.cta": "Начать бесплатный период",
  "home.closing.title": "Готовы отправить первую смету?",
  "hero.ctaSecondary": "Посмотреть, как это работает",
  // Example text a visitor reads, not a mailbox anyone sends to — so it is
  // localised, the way uk.js ("ви@вашакомпанія.com") and every other Latin
  // and Cyrillic locale in messages.js localises it. Only zh leaves it in
  // English, which is a CJK convention rather than the rule here.
  "hero.emailPlaceholder": "вы@вашакомпания.com",
  "hero.requestDemo": "Запросить демо",
  "hero.demo.title": "Записаться на 30-минутное демо",
  "hero.demo.openCta": "Записаться на демо или обратный звонок",
  "hero.demo.openHint":
    "30 минут, живьём, без слайдов. Или оставьте номер, и мы позвоним.",
  "hero.demo.close": "Закрыть",
  "hero.demo.modeSlot": "Выбрать время",
  "hero.demo.modeCallback": "Позвоните мне",
  "hero.demo.phone": "Номер телефона",
  "hero.demo.whenBest": "Когда удобнее позвонить (необязательно)",
  "hero.demo.requestCallback": "Запросить обратный звонок",
  "hero.demo.callbackSent": "Принято — скоро позвоним.",
  "hero.demo.callbackBody":
    "Позвоним на {phone}. Если не дозвонимся, напишем на {email}.",
  "hero.demo.subtitle":
    "Выберите время, и мы покажем FieldQuo в работе.",
  "hero.demo.loading": "Загружаем свободное время…",
  "hero.demo.noSlots":
    "Свободного времени сейчас нет — напишите на hello@fieldquo.com, и мы что-нибудь подберём.",
  "hero.demo.name": "Ваше имя",
  "hero.demo.email": "Рабочая почта",
  "hero.demo.company": "Компания (необязательно)",
  "hero.demo.pickSlot": "Выберите время выше",
  "hero.demo.confirmWithTime": "Подтвердить {time}",
  "hero.demo.confirmedTitle": "Вы записаны!",
  "hero.demo.confirmedBody":
    "Приглашение в календарь отправили на {email}. До встречи {when}.",
  "hero.demo.genericError": "Что-то пошло не так — попробуйте ещё раз.",
  "hero.sending": "Отправляем…",
  "hero.demoThanks":
    "Спасибо — скоро свяжемся с вами, чтобы договориться о демо.",
  "hero.tabs.quotes.label": "Сметы",
  "hero.tabs.quotes.headline":
    "Отправьте профессиональную смету за минуты, а не за часы",
  "hero.tabs.quotes.body":
    "Составляйте сметы по своим ценам, с категориями услуг и фотографиями — клиент одобряет онлайн, без переписки туда-обратно.",
  "hero.tabs.quotes.alt":
    "Подрядчик составляет смету на планшете у дома клиентки, пока она смотрит её на телефоне",
  "hero.tabs.scheduling.label": "Расписание",
  "hero.tabs.scheduling.headline":
    "Пусть клиенты записываются к вам прямо с вашего сайта",
  "hero.tabs.scheduling.body":
    "Страница бронирования показывает ваше реальное свободное время, назначает нужного человека из команды и подтверждает запись автоматически.",
  "hero.tabs.scheduling.alt":
    "Клиентка выбирает время визита на странице бронирования подрядчика со своего телефона",
  "hero.tabs.invoicing.label": "Счета",
  "hero.tabs.invoicing.headline": "Получайте оплату, не выбивая её ни у кого",
  "hero.tabs.invoicing.body":
    "Превратите принятую смету в счёт одним нажатием, и клиент сможет оплатить онлайн сразу, как счёт придёт ему на почту.",
  "hero.tabs.invoicing.alt":
    "Клиент читает смету на телефоне, внизу — кнопка «Одобрить»",
  "hero.tabs.analytics.label": "Аналитика",
  "hero.tabs.analytics.headline":
    "Знайте, сколько брать, ещё до того, как начнёте угадывать",
  "hero.tabs.analytics.body":
    "Смотрите свои реальные накладные расходы, минимальную цену за заказ и то, как вы выглядите на фоне других компаний в своей отрасли.",
  "hero.tabs.analytics.alt":
    "Панель с себестоимостью заказа, минимальной ценой и сравнением ваших средних цен с другими компаниями в вашей отрасли",
  "features.title": "Всё, что нужно, чтобы довести заказ до конца",
  "features.quotes.title": "Сметы за минуты",
  "features.quotes.body":
    "Считайте по собственному каталогу, добавляйте фотографии и отправляйте смету, которую клиент одобрит с телефона.",
  "features.invoices.title": "Счета, которые оплачивают",
  "features.invoices.body":
    "Превращайте одобренную смету в счёт одним нажатием, принимайте оплату картой и следите за тем, что ещё не оплачено.",
  "features.scheduling.title": "Расписание, которое держится",
  "features.scheduling.body":
    "Ставьте заказы в календарь, назначайте бригады и давайте клиентам выбрать время из вашего реального расписания.",
  "features.followups.title": "Повторные контакты на автопилоте",
  "features.followups.body":
    "Сметы без ответа и просроченные счета напоминают о себе сами, вашими словами.",
  "pricing.title": "Простые и понятные тарифы",
  "pricing.subtitle":
    "В каждый тариф входят сметы, счета и расписание. Выберите тариф под размер своей команды.",
  "pricing.month": "/месяц",
  "pricing.cta": "Начать бесплатный период",
  "pricing.empty":
    "Тарифы ещё дорабатываются — зайдите чуть позже или свяжитесь с нами, чтобы узнать цену раннего доступа.",
  "contact.title": "Свяжитесь с нами",
  "contact.subtitle": "Вопросы о продукте, тарифах или переносе данных.",
  "contact.name": "Ваше имя",
  "contact.email": "Электронная почта",
  "contact.message": "Сообщение",
  "contact.send": "Отправить сообщение",
  "contact.sending": "Отправляем…",
  "contact.sent": "Спасибо — скоро свяжемся с вами.",
  "contact.error":
    "Что-то пошло не так. Попробуйте ещё раз или напишите нам напрямую.",
  "booking.work.serviceLabel": "Что за работа?",
  "booking.work.serviceUnsure": "Пока не знаю",
  "booking.work.notesLabel": "Что нам стоит знать?",
  "booking.work.notesPlaceholder":
    "Что нужно сделать, примерный объём, что-то необычное с доступом к месту…",
  "booking.work.notesHint": "Необязательно — но так мы приедем подготовленными.",
  "booking.mode.howTitle": "Как вам удобнее встретиться?",
  "booking.mode.whereTitle": "Куда нам приехать?",
  "booking.mode.addressHint":
    "Нужен для выезда на объект — и позволяет скрыть то время, к которому мы не успели бы к вам добраться.",
  "booking.mode.addressHintPlain": "Нужен для выезда на объект.",
  "booking.mode.travelChecking":
    "Проверяем, к какому времени успеваем по этому адресу…",
  "booking.mode.travelApplied":
    "Показано время, к которому успеваем по адресу {address}.",
  "booking.mode.travelNotFound":
    "Мы не нашли этот адрес на карте, поэтому показано всё время. Проверьте его перед записью.",
  "booking.mode.timeUnreachable":
    "Это время не подходит для данного адреса — мы не успеем к нему приехать.",
  "booking.mode.pickAnotherTime": "Выбрать другое время",
  "booking.mode.phoneToRing": "Номер для звонка",
  "booking.mode.phoneHint":
    "Позвоним на этот номер в выбранное вами время.",
  "booking.mode.feeWord": "плата за бронирование",
  "features.everything": "Всё, что нужно вашему бизнесу, в одном месте",
  "features.anyTrade": "Создано для любой специализации",
  "ai.badge": "FieldQuo AI",
  "ai.title": "Задайте вопрос о своём бизнесе и получите настоящий ответ",
  "ai.body":
    "FieldQuo AI читает ваши собственные сметы, счета и расходы, а не выдаёт общие советы. Спросите, как идёт конверсия смет в этом месяце или были ли материалы дешевле в прошлом, и получите ответ по вашим реальным цифрам.",
  "ai.samples.pricing":
    "«Не ставлю ли я цены слишком низко по сравнению с прошлым кварталом?»",
  "ai.samples.topClients":
    "«Какие из моих клиентов заплатили больше всего в этом году?»",
  "ai.samples.materials":
    "«Стоит ли сейчас закупить какие-нибудь материалы?»",
  "ai.chat.question": "Какая у меня конверсия смет в этом месяце?",
  "ai.chat.answer":
    "Вы отправили 14 смет, 6 из них приняли — конверсия 43% против 31% в прошлом месяце. Лучше всего конвертируются сметы на покраску.",
  "resources.title": "Бесплатные материалы",
  "resources.help.description":
    "Руководства по настройке и работе в FieldQuo",
  "resources.faq.description": "Быстрые ответы на частые вопросы",
  "resources.contact.description": "Поговорить с живым человеком",
  "pricing.popular": "Самый популярный",
  "pricing.selected": "Выбран",
  "pricing.firstMonth": "Первые 14 дней",
  "pricing.free": "Бесплатно",
  "pricing.then": "Затем",
  "pricing.perMonthShort": "/мес.",
  "pricing.seatsUnlimited": "Неограниченное число аккаунтов сотрудников",
  "pricing.seatsOne": "1 аккаунт сотрудника",
  "pricing.seatsMany": "{count} аккаунтов сотрудников",
  "pricing.rbacSeats": "1 главный аккаунт + {count} аккаунтов с правами по ролям",
  "pricing.crewIncluded": "{count} участников бригады включено — бесплатно",
  "pricing.custom.title": "Нужно больше людей? Соберите свой тариф.",
  "pricing.custom.body":
    "После {baseSeats} пользователей добавляйте столько, сколько нужно. С каждым добавленным пользователем идёт участник бригады, по {seatPrice} за пользователя в месяц — тот же шаг, что и в тарифах выше.",
  "pricing.custom.seats": "Пользователи",
  "pricing.custom.quickPicks": "Быстрый выбор",
  "pricing.custom.fewer": "На одного меньше",
  "pricing.custom.more": "На одного больше",
  "pricing.custom.cap":
    "До {maxSeats} пользователей и {maxCrew} человек в бригаде — всего {maxPeople} человек. Нужно больше?",
  "pricing.custom.contact": "Свяжитесь с нами",
  "pricing.custom.annual": "или {amount} в год при оплате за год",
  "pricing.annualDeal.payMonths":
    "платите за {paid} мес., получаете 12 (экономия {saves} против месячной оплаты)",
  "pricing.annualDeal.payOneMonth":
    "платите за 1 месяц, получаете 12 (экономия {saves} против месячной оплаты)",
  "pricing.annualDeal.saves":
    "экономия {saves} ({percent}%) против 12 × месячной оплаты",
  "pricing.annualDeal.noDiscount":
    "скидки за год нет — столько же, сколько 12 × месячная оплата",
  "pricing.annualDeal.costsMore":
    "скидки за год нет — на {extra} дороже, чем 12 × месячная оплата",
  "pricing.annualDeal.noMonthly":
    "только годовая оплата — месячной цены для сравнения нет",
  "pricing.annualDeal.none": "Годового варианта нет",
  "pricing.offer.perMonth": "{amount}/мес.",
  "pricing.offer.regularPrice": "обычная цена",
  "pricing.offer.billedYearly": "Списывается {amount} раз в год",
  "pricing.offer.billedYearOne": "Списывается {amount} за первый год",
  "pricing.offer.youSaveYear": "Вы экономите {amount} в год",
  "pricing.offer.youSaveYearOne": "Вы экономите {amount} в первый год",
  "pricing.offer.firstYearThen": "Первые 12 месяцев, затем {amount}/год",
  "pricing.offer.firstMonthsThen":
    "Первые {months} месяцев, затем {amount}/мес.",
  "pricing.offer.firstMonthThen": "Первый месяц, затем {amount}/мес.",
  "pricing.offer.endsOn": "Предложение действует до {date}",
  "pricing.offer.ribbon": "Скидка {percent}%",
  "pricing.offer.tabYear": "Годовое обязательство",
  "pricing.offer.tabSave": "скидка {percent}%",
  "pricing.offer.tabSaveUpTo": "скидка до {percent}%",
  "pricing.offer.tabMonthly": "Месячная оплата",
  "pricing.offer.withheld":
    "Цена {label} действует для нового тарифа или для изменения, которое начинается с вашего продления, — но не для перехода на годовую оплату сегодня.",
  "pricing.seatsOneIncluded": "1 пользователь — сметы, заказы и счета",
  "pricing.seatsManyIncluded": "{count} пользователей — сметы, заказы и счета",
  "pricingPage.currencyBasis":
    "Один набор цен. Валюта списания определяется адресом бизнеса, который вы указываете при регистрации: канадским компаниям счёт выставляется в канадских долларах, австралийским — в австралийских, британским — в фунтах, компаниям из ЕС — в евро, а компаниям из всех остальных стран — в долларах США. Число при этом одно и то же, а не пересчитанное.",
  "pricingPage.currencyPicker": "Показывать цены в",
  "pricingPage.vatNote":
    "Цены в фунтах и евро указаны без НДС: где НДС применяется, он добавляется при оплате по ставке вашей страны, и не начисляется, если вы указали действующий номер плательщика НДС.",
  "pricing.fullAccess": "Полный доступ — сметы, счета, расписание, аналитика",
  "pricing.quoteLimit": "До {count} смет в месяц",
  "pricing.aiIncluded": "AI-помощник включён",
  "faq.title": "Частые вопросы",
  "faq.items.install.q": "Нужно ли что-то устанавливать?",
  "faq.items.install.a":
    "Нет — FieldQuo полностью работает в браузере. Зайти можно и с телефона.",
  "faq.items.onlinePayment.q": "Могут ли клиенты оплачивать счета онлайн?",
  "faq.items.onlinePayment.a":
    "Да. Подключите свой аккаунт Stripe, и клиенты смогут платить прямо из письма со счётом — деньги идут сразу вам.",
  "faq.items.financing.q": "Могут ли клиенты платить частями?",
  "faq.items.financing.a":
    "Да, там, где Stripe это разрешает для вашего бизнеса. Включите оплату частями в Настройках → Платежи, и клиенты смогут оплатить счёт частями через Klarna при оформлении — или через Affirm, но только там, где Stripe одобрит для этого ваш бизнес. Решение по вашему клиенту принимает сам сервис, а вы получаете всю сумму сразу, минус комиссия, по обычному графику выплат (у Affirm зачисление может занять до двух рабочих дней).",
  "faq.items.permissions.q":
    "Могу ли я управлять тем, что видят и делают мои сотрудники?",
  "faq.items.permissions.a":
    "Да. У каждого участника команды есть роль — сотрудник, руководитель или администратор, — которая определяет, что он может создавать, назначать и открывать.",
  "faq.items.trade.q": "А если моей специализации нет в списке?",
  "faq.items.trade.a":
    "FieldQuo подходит любому подрядному или сервисному бизнесу. Вы можете включать и отключать отдельные категории услуг и устанавливать свои цены независимо от специализации.",
  "faq.items.contract.q": "Есть ли договор или долгосрочные обязательства?",
  "faq.items.contract.a":
    "Нет. Тарифы оплачиваются месяц за месяцем — отменить можно в любой момент.",
  "footer.product": "Продукт",
  "footer.company": "Компания",
  "footer.legal": "Правовая информация",
  "footer.privacy": "Конфиденциальность",
  "footer.terms": "Условия",
  "footer.security": "Безопасность",
  "footer.rights": "Все права защищены.",
  "footer.tagline":
    "Единая платформа для подрядчиков и мастеров выездного сервиса — сметы, расписание, счета и платежи в одном месте.",
  "footer.links.help": "Центр помощи",
  "footer.links.faq": "Вопросы и ответы",
  "footer.links.blog": "Блог",
  "footer.links.contact": "Связаться с нами",
  "footer.links.about": "О нас",
  "footer.links.careers": "Вакансии",
  "footer.links.privacy": "Политика конфиденциальности",
  "footer.links.terms": "Условия использования",
  "footer.links.security": "Безопасность",
  "theme.label": "Тема",
  "theme.light": "Светлая",
  "theme.dark": "Тёмная",
  "theme.system": "Как в системе",
  "pricingPage.title": "Простые и понятные тарифы",
  "pricingPage.subtitle":
    "В каждый тариф входят сметы, счета и расписание. Выберите тариф под размер своей команды.",
  "pricingPage.perMonth": "/месяц",
  "pricingPage.currencyNote":
    "Все цены указаны в {currency}. Валюта списания определяется страной, которую вы выбираете при регистрации.",
  "pricingPage.taxNote": "Плюс применимые налоги.",
  "pricingPage.processingFees":
    "Приём оплаты: платёж картой стоит {card} за операцию, а списание со счёта в Канаде — {debit}; это удерживается из каждого платежа до того, как он дойдёт до вашего банка, никогда не выставляется отдельно, и месячной платы за приём платежей нет.",
  "pricingPage.videoPosts":
    "Видеопубликации: {included} в месяц входят в каждый тариф. Видеопакет стоит {price}/месяц ещё за {videos} — каждое видео до {length}, и одно видео считается один раз для Instagram, Facebook и TikTok.",
  "pricingPage.emptyTitle":
    "Тарифы ещё дорабатываются — зайдите чуть позже.",
  "pricingPage.emptyCta": "Спросить нас о цене раннего доступа",
  "notFound.title": "Мы не можем найти эту страницу",
  "notFound.body":
    "Возможно, ссылка битая или страница переехала. Длинные ссылки в сообщениях разрезает надвое чаще, чем кажется, — проверьте, что адрес у вас целиком.",
  "notFound.home": "На главную",
  "common.loading": "Загрузка…",
  "common.learnMore": "Подробнее",
  "common.getStarted": "Начать",
  "common.back": "Назад",
  "feature.leads.name": "Учёт лидов",
  "feature.leads.summary":
    "Все обращения в одном списке, с оценкой от горячих до холодных и превращением в смету одним нажатием.",
  "feature.lead_form.name": "Форма заявки для вашего сайта",
  "feature.lead_form.summary":
    "Форма, которую можно поставить на любой сайт; то, что по ней приходит, попадает в список лидов, а не в почтовый ящик.",
  "feature.quotes.name": "Сметы",
  "feature.quotes.summary":
    "Составьте смету по своим расценкам, сгруппируйте её по комнатам или объёмам работ и добавьте фотографии.",
  "feature.priced_options.name": "Варианты «хорошо, лучше, отлично»",
  "feature.priced_options.summary":
    "Отправьте один заказ в трёх ценах и дайте клиенту выбрать тот, который он хочет.",
  "feature.quote_send.name": "Отправка сметы по почте",
  "feature.quote_send.summary":
    "Одна кнопка отправляет смету с вашего адреса, с PDF во вложении, на языке клиента.",
  "feature.quote_pdf.name": "PDF сметы в ваших цветах",
  "feature.quote_pdf.summary":
    "PDF с вашим логотипом и фирменным цветом — нигде на нём не сказано FieldQuo.",
  "feature.online_approval.name": "Клиент одобряет и подписывает онлайн",
  "feature.online_approval.summary":
    "Клиент открывает ссылку, выбирает дополнения, подписывает — и работа согласована. Ничего не нужно печатать и не нужно перезваниваться.",
  "feature.ai_quote_review.name": "AI-проверка сметы",
  "feature.ai_quote_review.summary":
    "Перед отправкой: что вы забыли, как цена смотрится на фоне тех смет, которые вы выиграли, и как сказать понятнее.",
  "feature.add_on_upsell.name": "Предлагаемые дополнения",
  "feature.add_on_upsell.summary":
    "Необязательные дополнения внизу сметы, с ценами из вашей собственной истории, которые клиент может отметить.",
  "feature.follow_ups.name": "Автоматические напоминания",
  "feature.follow_ups.summary":
    "Смета, по которой стало тихо, получает напоминание по вашему графику и вашими словами, без того чтобы вы об этом помнили.",
  "feature.voice_receptionist.name": "AI-секретарь",
  "feature.voice_receptionist.summary":
    "Отвечает на звонки, когда вы на стремянке, записывает детали, назначает визит и оставляет вам запись разговора.",
  "feature.voice_callbacks.name": "Подтверждающие звонки",
  "feature.voice_callbacks.summary":
    "Ассистент звонит заранее и подтверждает завтрашние визиты, чтобы вы не потеряли утро из-за того, что никого не оказалось дома.",
  "feature.call_to_quote.name": "Смета, набросанная из разговора",
  "feature.call_to_quote.summary":
    "То, что описал звонивший, возвращается черновиком сметы, который вы открываете, правите и отправляете.",
  "feature.booking_page.name": "Страница онлайн-записи",
  "feature.booking_page.summary":
    "Клиенты выбирают время из вашего реального расписания, с учётом дороги и интервалов прибытия.",
  "feature.booking_deposit.name": "Депозит, чтобы закрепить время",
  "feature.booking_deposit.summary":
    "Берите плату за выезд при записи и зачитывайте её в счёт, когда работа пойдёт.",
  "feature.website_builder.name": "Ваш собственный сайт",
  "feature.website_builder.summary":
    "Сайт, написанный из того, что вы уже нам рассказали, на вашем собственном адресе, который можно править блок за блоком.",
  "feature.instant_quotes.name": "Мгновенная онлайн-оценка",
  "feature.instant_quotes.summary":
    "Посетитель отвечает на несколько вопросов и сразу получает диапазон цен по расценкам, которые задали вы.",
  "feature.self_quote.name": "Клиенты сами считают свой заказ",
  "feature.self_quote.summary":
    "Публичная форма, где владелец жилья описывает работу и загружает фотографии; это приходит как начатая смета.",
  "feature.kitchen_designer.name": "Конструктор кухонь и шкафов",
  "feature.kitchen_designer.summary":
    "Начертите линию гарнитура, выберите отделку — и цены на шкафы и план помещения попадут прямо в смету.",
  "feature.paint_takeoff.name": "Покраска по нормам выработки",
  "feature.paint_takeoff.summary":
    "Обмерьте комнату или фасад, выберите основание — и смета посчитает часы по вашим нормам, а галлоны краски по расходу на площадь.",
  "feature.aerial_measure.name": "Обмер с воздуха",
  "feature.aerial_measure.summary":
    "Введите адрес и получите площадь и уклон кровли — или обведите подъездную дорожку или патио, не выезжая на место.",
  "feature.funnels.name": "Воронки для лидов",
  "feature.funnels.summary":
    "Многошаговые страницы под объявление или листовку, с цифрами о том, где люди уходят.",
  "feature.email_campaigns.name": "Рассылки по почте",
  "feature.email_campaigns.summary":
    "Напишите один раз, отправьте по своей базе клиентов со своего адреса и посмотрите, до кого письмо дошло.",
  "feature.door_hanger_routes.name": "Маршруты для листовок на двери",
  "feature.door_hanger_routes.summary":
    "Распланируйте улицы, распределите их и отмечайте пройденные адреса, пока бригада обходит район.",
  "feature.review_requests.name": "Запросы отзывов",
  "feature.review_requests.summary":
    "Когда заказ отмечен выполненным, клиент получает одну вежливую просьбу оставить отзыв.",
  "feature.testimonials.name": "Отзывы на вашем сайте",
  "feature.testimonials.summary":
    "Собирайте то, что сказали клиенты, и показывайте это на своём сайте и в сметах.",
  "feature.referrals.name": "Пригласите другого подрядчика",
  "feature.referrals.summary":
    "На платном тарифе отправьте приглашение; он получит бесплатный месяц, когда выберет тариф, а вы — когда он начнёт платить.",
  "feature.embeds.name": "Готовые виджеты",
  "feature.embeds.summary":
    "Вставьте одну строку в любой сайт, который у вас уже есть, чтобы встроить запись, форму сметы или отзывы.",
  "feature.bio_link.name": "Одна ссылка для всех ваших профилей",
  "feature.bio_link.summary":
    "Одна страница в вашем оформлении — для Instagram или наклейки на машине, — которая ведёт ко всему, что вы предлагаете.",
  "feature.subcontractor_bids.name": "Субподрядчики",
  "feature.subcontractor_bids.summary":
    "Держите на учёте компании, которых нанимаете, ставьте любую на заказ по согласованной цене, фиксируйте выплаты с итогом за год и следите за сроками их страховки и допусков.",
  "feature.jobs.name": "Заказы",
  "feature.jobs.summary":
    "Одобренная смета становится заказом, в котором уже есть объём работ, адрес и документы.",
  "feature.scheduling.name": "Планирование и диспетчеризация",
  "feature.scheduling.summary":
    "Ставьте визиты в календарь, назначайте того, кто поедет, и смотрите неделю всей бригады сразу.",
  "feature.crew_shifts.name": "Смены бригады",
  "feature.crew_shifts.summary":
    "Составьте график на следующую неделю, опубликуйте его — и каждый увидит свои смены.",
  "feature.hr_compliance.name": "Личные дела и соответствие требованиям",
  "feature.hr_compliance.summary":
    "Дело на каждого: удостоверения и лицензии с напоминаниями о сроках, чек-лист приёма на работу, регламенты, подписанные по имени, и общая картина того, у кого чего не хватает.",
  "feature.recurring_jobs.name": "Повторяющиеся заказы",
  "feature.recurring_jobs.summary":
    "Недельные, месячные или сезонные работы, которые сами возвращаются в календарь.",
  "feature.appointment_reminders.name": "Напоминания о визитах",
  "feature.appointment_reminders.summary":
    "Клиент получает сообщение перед вашим приездом, и закрытых дверей на месте становится меньше.",
  "feature.client_reschedule.name": "Клиенты переносят визит сами",
  "feature.client_reschedule.summary":
    "Ссылка в подтверждении позволяет клиенту перенести визит, не звоня вам.",
  "feature.job_costing.name": "Себестоимость заказа",
  "feature.job_costing.summary":
    "Труд, материалы и расходы против цены, которую вы выставили, — чтобы вы знали, сколько заработали на самом деле.",
  "feature.materials.name": "Материалы на заказе",
  "feature.materials.summary":
    "Что завезли на объект, сколько это стоило и что ещё нужно купить.",
  "feature.job_photos.name": "Фотографии до и после",
  "feature.job_photos.summary":
    "Фотографии подшиты к заказу и готовы пойти в смету, в счёт или на ваш сайт.",
  "feature.checklists.name": "Чек-листы по заказу",
  "feature.checklists.summary":
    "Список того, что нужно сделать на объекте, который отмечает тот, кто это делает.",
  "feature.suggested_tasks.name": "Предлагаемые следующие шаги",
  "feature.suggested_tasks.summary":
    "Заказ сам предлагает задачи, которые обычно нужны на таких работах, чтобы ничего не забылось.",
  "feature.tasks.name": "Список дел",
  "feature.tasks.summary":
    "Всё, чем нужно заняться, отсортировано по тому, что ударит больнее всего, если это оставить.",
  "feature.work_areas.name": "Участки работ",
  "feature.work_areas.summary":
    "Разбейте большой заказ на комнаты или зоны и передайте каждую отдельному человеку.",
  "feature.time_clock.name": "Отметка прихода и ухода",
  "feature.time_clock.summary":
    "Бригада отмечается на том заказе, на котором работает, с любого телефона, какой есть.",
  "feature.timesheets.name": "Табели, которые вы утверждаете",
  "feature.timesheets.summary":
    "Часы приходят привязанными к реальным заказам; вы утверждаете их, прежде чем они превратятся в зарплату.",
  "feature.crew_inbox.name": "Входящие от бригады",
  "feature.crew_inbox.summary":
    "Бригада отправляет фотографии и сообщения на один номер, и они сами подшиваются к нужному заказу.",
  "feature.time_off.name": "Отпуска и отгулы",
  "feature.time_off.summary":
    "Заявки уходят нужному руководителю, остатки дней набегают сами, и календарь об этом знает.",
  "feature.invoices.name": "Счета",
  "feature.invoices.summary":
    "Одобренная смета превращается в счёт, который выглядит как смета, потому что из неё и собран.",
  "feature.invoice_send.name": "Отправка счёта",
  "feature.invoice_send.summary":
    "Отправляется с вашего адреса, со ссылкой на счёт и кнопкой оплаты внутри.",
  "feature.invoice_changes.name": "Изменённые счета под учётом",
  "feature.invoice_changes.summary":
    "Правьте выставленный счёт — старый сохраняется, поэтому никогда не возникнет вопроса, о чём договорились.",
  "feature.card_payments.name": "Оплата картой",
  "feature.card_payments.summary":
    "Клиент платит с телефона, и деньги уходят на ваш счёт, а не на наш.",
  "feature.offline_payment_methods.name": "Все остальные способы получить оплату",
  "feature.offline_payment_methods.summary":
    "Перевод, чек, наличные — Zelle, Venmo, Cash App и чек в США — напечатаны на счёте вместе с тем, куда отправлять.",
  "feature.stripe_connect.name": "Ваш собственный счёт для выплат",
  "feature.stripe_connect.summary":
    "Подключите банк один раз — и каждый платёж клиента приходит прямо на него.",
  "feature.financing.name": "Клиенты платят по частям каждый месяц",
  "feature.financing.summary":
    "Включите оплату частями при оформлении для крупных работ, которые владельцы жилья откладывают.",
  "feature.service_plans.name": "Планы обслуживания",
  "feature.service_plans.summary":
    "Подпишите клиента на регулярный план, и карта будет списываться по графику, без ваших напоминаний.",
  "feature.client_portal.name": "Кабинет клиента",
  "feature.client_portal.summary":
    "Одна ссылка, где клиент видит свои сметы, счета и то, что ещё должен.",
  "feature.sales_tax.name": "Налог с продаж по адресу",
  "feature.sales_tax.summary":
    "Задайте свои ставки один раз — и в документ попадёт та, которая действует там, где идёт работа.",
  "feature.dashboard.name": "Сводка",
  "feature.dashboard.summary":
    "Что выставлено, выиграно, запланировано и не оплачено — на одном экране, по состоянию на это утро.",
  "feature.break_even.name": "Ваша точка безубыточности",
  "feature.break_even.summary":
    "Сколько день должен принести, прежде чем вы заработаете хоть копейку, — посчитано по вашим реальным накладным расходам.",
  "feature.benchmark.name": "Как ваши цены смотрятся на фоне других",
  "feature.benchmark.summary":
    "Где ваши расценки и доля принятых смет находятся относительно других компаний в вашей отрасли — никто не назван, включая вас.",
  "feature.monthly_digest.name": "Месячный разбор",
  "feature.monthly_digest.summary":
    "Раз в месяц ваши цифры объясняются предложениями, а не графиками.",
  "feature.goals.name": "Цель по выручке",
  "feature.goals.summary":
    "Поставьте цель на год и смотрите, насколько вы впереди или позади.",
  "feature.expenses.name": "Расходы и накладные",
  "feature.expenses.summary":
    "Записывайте, что тратите, отделяя то, что относится к заказу, от того, что относится к бизнесу.",
  "feature.marketing_spend.name": "Что приносит ваша реклама",
  "feature.marketing_spend.summary":
    "Фиксируйте траты по каналам — включая автоматический импорт из Meta Ads — и смотрите общую стоимость лида по всему, что вы делаете, чтобы приводить работу.",
  "feature.payroll.name": "Зарплата",
  "feature.payroll.summary":
    "Утверждённые часы становятся расчётом зарплаты с PDF-расчётным листком на каждого, который можно отдать на руки.",
  "feature.contractor_payouts.name": "Выплаты подрядчикам из приложения",
  "feature.contractor_payouts.summary":
    "Утверждённые часы того, кто отмечен в вашем составе как подрядчик, уходят настоящим переводом на его банковский счёт.",
  "feature.price_book.name": "Ваш прайс-лист",
  "feature.price_book.summary":
    "Ваши услуги и расценки в одном месте, загруженные из таблицы, а не набранные заново.",
  "feature.material_costs.name": "Стоимость материалов и нормы расхода",
  "feature.material_costs.summary":
    "Сколько вам стоит литр краски или лист фанеры и сколько его уходит на заказ такого размера.",
  "feature.team_access.name": "Роли и доступ в команде",
  "feature.team_access.summary":
    "Решайте по каждому пункту, что именно каждый человек может видеть и менять, — и это держится на сервере, а не только на экране.",
  "feature.white_label.name": "Всё с вашим именем",
  "feature.white_label.summary":
    "Ваш логотип и ваш цвет на каждой смете, счёте, странице и письме, которые видит владелец жилья.",
  "feature.own_email_domain.name": "Письма с вашего собственного адреса",
  "feature.own_email_domain.summary":
    "Подтвердите домен один раз — и всё будет уходить от вас, а не с общего адреса.",
  "feature.quote_email_wording.name": "Своё сопроводительное письмо",
  "feature.quote_email_wording.summary":
    "Меняйте текст письма со сметой раздел за разделом — оно остаётся на том языке, на котором написана смета.",
  "feature.document_layouts.name": "Свой вид сметы и счёта",
  "feature.document_layouts.summary":
    "Выбирайте, какие разделы попадают в печатный документ и какой из вариантов используется по умолчанию.",
  "feature.contract_terms.name": "Ваши условия на каждом документе",
  "feature.contract_terms.summary":
    "Условия оплаты и текст договора, которые сами прикрепляются к тому, что вы отправляете.",
  "feature.languages.name": "Язык вашего клиента",
  "feature.languages.summary":
    "Отправляйте смету на языке, на котором говорит клиент; подписанный документ сохраняет те слова, с которыми его подписали.",
  "feature.ai_copilot.name": "Спросите FieldQuo AI",
  "feature.ai_copilot.summary":
    "Задайте вопрос о своём бизнесе обычными словами и получите ответ по собственным цифрам.",
  "feature.activity_log.name": "Кто что изменил",
  "feature.activity_log.summary":
    "Непрерывная запись каждой отправки, правки и одобрения, с именем и временем рядом.",
  "feature.clients.name": "Список клиентов",
  "feature.clients.summary":
    "Каждый клиент, его объекты и история, загруженные оттуда, где они лежат сейчас.",
  "feature.priced_options.limits":
    "Расчёт цен за этим уже сделан, и три сметы система может подготовить внутри себя, но экрана для этого пока нет — так что сегодня вам пришлось бы собирать все три самостоятельно. По этому пункту спросите нас перед покупкой.",
  "footer.links.glossary": "Словарь",
  "resources.glossary.description":
    "Понятные определения терминов, которые встречаются в сметах, договорах и уведомлениях о залоговом праве.",
  "auth.aside.login.heading": "Всё, на чём держится ваш день",
  "auth.aside.login.point1":
    "Составьте смету на месте и отправьте её, не успев отъехать от дома клиента.",
  "auth.aside.login.point2":
    "Назначьте визит, учтите часы и материалы и выставьте счёт по тому, сколько заказ реально занял.",
  "auth.aside.login.point3":
    "Принимайте оплату онлайн — с вашим логотипом на счёте и вашим именем в поле «От кого».",
  "auth.aside.login.newHere":
    "Впервые здесь? Создать бизнес — это несколько минут, а первые 14 дней бесплатны.",
  "auth.aside.login.newHereCta": "Начать 14-дневный бесплатный период",
  "auth.aside.signup.heading": "Что вы сейчас настраиваете",
  "auth.aside.signup.point1":
    "Сметы и счета с вашим логотипом и вашим фирменным цветом. Ничто из того, что видит клиент, нас не упоминает.",
  "auth.aside.signup.point2":
    "Заказы, визиты, часы и материалы, посчитанные против сметы, — чтобы вы знали, сколько принёс каждый.",
  "auth.aside.signup.point3":
    "Страница записи, сайт и онлайн-оплата — всё смотрит в один календарь.",
  "auth.aside.signup.billing":
    "{trial}. Ни карты, ни тарифа сегодня — тариф вы выбираете внутри приложения до того, как закончатся 14 бесплатных дней, и до этого ничего не списывается.",
  "auth.aside.trades":
    "Создано для {count} специализаций, от покраски до кровли.",
};

export default MARKETING_BASE_RU;
