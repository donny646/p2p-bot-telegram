export type Lang = "uk" | "en" | "ru";

export const translations = {
  uk: {
    // Buttons
    btnCryptoChoices: "🪙 Вибір крипти",
    btnMarketAnalysis: "📊 Аналіз ринку",
    btnProfitCounter: "💰 Підрахунок прибутку",
    btnMyAlerts: "📋 Мої сповіщення",
    btnCancelAll: "❌ Скасувати всі",
    btnBack: "🔙 Назад",
    btnAllCurrencies: "📊 Всі валюти",
    btnBinance: "📈 Binance P2P",
    btnCryptoPay: "🤖 CryptoPay",

    // Auth
    passwordPrompt: "🔐 *Введіть пароль для доступу до бота:*\n\nКупити доступ: @donnyadm або @obnali4it",
    wrongPassword: "❌ *Невірний пароль.* Спробуйте ще раз:",
    accessGranted: "✅ *Доступ надано!*",
    accessDenied: "🔐 *Доступ закрито.* Надішліть /start та введіть пароль для входу.",

    // Welcome
    welcome:
      "👋 *Ласкаво просимо до CryptoBot P2P Бот сповіщень!*\n\n" +
      "Я повідомлю вас, коли ціна опуститься нижче вашого цільового значення.\n\n" +
      "📌 *Як користуватись:*\n" +
      "• 🪙 *Вибір крипти* — оберіть валюту та створіть сповіщення\n" +
      "• 📊 *Аналіз ринку* — перевірте різницю між ціною покупки та продажу\n" +
      "• 📋 *Мої сповіщення* — переглянути активні сповіщення\n\n" +
      "Оберіть дію:",

    // Language
    languageSelect: "🌐 *Оберіть мову:*",
    languageSet: "✅ Мову встановлено: *Українська* 🇺🇦",

    // Crypto choices
    chooseCurrency: "Оберіть криптовалюту:",
    chooseMarket: (currency: string) =>
      `Ви обрали *${currency}*.\n\n🏦 *Оберіть ринок для відстеження:*\n\n• *Binance P2P* — реальні пропозиції на P2P ринку Binance\n• *CryptoPay* — курс обміну від CryptoPay`,
    chooseMarketInvalid: "⚠️ Будь ласка, оберіть ринок з кнопок нижче.",
    currentPrice: (source: string, price: string) => `\n💹 *Поточна ціна (${source}):* ${price} UAH`,
    enterPrice: (source: string, priceInfo: string) =>
      `Ринок: *${source}*${priceInfo}\n\nВведіть цільову ціну в *UAH*. Я сповіщу вас, коли ціна опуститься нижче цього значення:`,
    enterAmount:
      "💵 *Введіть суму в UAH*, яку ви плануєте витратити.\n" +
      "Я знайду лише ті пропозиції на Binance P2P, які приймають саме цю суму (в межах лімітів продавця).\n\n" +
      "_Наприклад: 5000_",
    enterAmountWithPrice: (price: string) =>
      `🎯 Цільова ціна: *${price} UAH*\n\n` +
      "💵 *Введіть суму в UAH*, яку ви плануєте витратити.\n" +
      "Я знайду лише ті пропозиції на Binance P2P, які приймають саме цю суму (в межах лімітів продавця).\n\n" +
      "_Наприклад: 5000_",
    invalidNumber: "⚠️ Будь ласка, введіть коректне позитивне число.",
    invalidAmount: "⚠️ Будь ласка, введіть коректну суму в UAH.",

    // Alert created
    alertCreated: (currency: string, source: string, price: string, amountLine: string) =>
      `✅ *Сповіщення створено!*\n\n` +
      `💰 Криптовалюта: *${currency}*\n` +
      `🏦 Ринок: *${source}*\n` +
      `🎯 Цільова ціна: *${price} UAH*\n` +
      amountLine +
      `\nЯ перевірятиму ціни кожні 5 секунд і повідомлю вас, коли з'явиться підходяща пропозиція.`,
    amountLine: (amount: string) => `💵 Сума: *${amount} UAH*\n`,
    alertSaveError: "❌ Не вдалося зберегти сповіщення. Спробуйте ще раз.",

    // Alert triggered
    alertTriggeredNow: (currency: string, source: string, currentPrice: string, targetPrice: string, amountNote: string, bankList: string) =>
      `🚨 *Сповіщення спрацювало одразу!*\n\n` +
      `💰 Криптовалюта: *${currency}*\n` +
      `🏦 Ринок: *${source}*\n` +
      `📉 Поточна ціна: *${currentPrice} UAH*\n` +
      `🎯 Ваша цільова ціна: *${targetPrice} UAH*\n` +
      amountNote +
      `\n🏦 *Перевірте пропозиції у цих банках:*\n` +
      bankList +
      `\n\nВідкрийте CryptoBot P2P та знайдіть найкращу пропозицію!`,
    alertTriggered: (currency: string, source: string, currentPrice: string, targetPrice: string, amountLine: string, bankList: string) =>
      `🚨 *Сповіщення спрацювало!*\n\n` +
      `💰 Криптовалюта: *${currency}*\n` +
      `🏦 Ринок: *${source}*\n` +
      `📉 Поточна ціна: *${currentPrice} UAH*\n` +
      `🎯 Ваша цільова ціна: *${targetPrice} UAH*\n` +
      amountLine +
      `\n🏦 *Перевірте пропозиції у цих банках:*\n` +
      bankList +
      `\n\nВідкрийте CryptoBot P2P та знайдіть найкращу пропозицію!`,
    amountNote: (amount: string) => `💵 Ваша сума: *${amount} UAH*\n`,

    // My alerts
    noAlerts: "📭 У вас немає активних сповіщень.\n\nОберіть криптовалюту нижче, щоб створити одне:",
    alertsList: (list: string) => `📋 *Ваші активні сповіщення:*\n\n${list}\n\nОберіть криптовалюту, щоб додати нове, або використайте /cancel для скасування всіх.`,
    alertsLoadError: "❌ Не вдалося завантажити сповіщення. Спробуйте ще раз.",
    alertItem: (i: number, currency: string, src: string, price: string, amountPart: string) =>
      `${i}. *${currency}* (${src}) — нижче *${price} UAH*${amountPart}`,
    alertAmountPart: (amount: string) => ` | Сума: ${amount} UAH`,

    // Cancel
    cancelSuccess: "✅ Усі ваші активні сповіщення скасовано.\n\nОберіть криптовалюту, щоб створити нове сповіщення:",
    cancelError: "❌ Не вдалося скасувати сповіщення. Спробуйте ще раз.",

    // Main menu
    mainMenu: "Головне меню:",
    defaultPrompt: "Оберіть криптовалюту з клавіатури нижче або скористайтесь командами:\n/alerts — переглянути сповіщення\n/cancel — скасувати всі сповіщення",

    // Market analysis
    fetchingData: "⏳ Отримую дані з Binance P2P...",
    analysisTitle: "📊 *Аналіз ринку Binance P2P*\n\nРізниця між найнижчою ціною покупки та найвищою ціною продажу:\n\n",
    analysisFooter: "\n\n🟢 ≥2% · 🟡 ≥1% · 🔴 <1%\n\n_Дані оновлено щойно з Binance P2P_",
    analysisUnavailable: (currency: string) => `*${currency}/UAH* — дані недоступні`,
    analysisCurrencyPrompt: "📊 *Аналіз ринку*\n\nОберіть криптовалюту або перегляньте всі одразу:",
    analysisRow: (emoji: string, currency: string, buy: string, sell: string, diff: string, pct: string) =>
      `${emoji} *${currency}/UAH*\n   📥 Купити: *${buy} UAH*\n   📤 Продати: *${sell} UAH*\n   💹 Різниця: *${diff} UAH (${pct}%)*`,

    // Profit counter
    profitCurrencyPrompt: "💰 *Підрахунок прибутку*\n\nОберіть криптовалюту для розрахунку прибутку:",
    profitAmountPrompt: (currency: string) => `💰 Криптовалюта: *${currency}*\n\nВведіть суму в *UAH*, яку ви плануєте інвестувати:`,
    fetchingPrices: "⏳ Отримую актуальні ціни з Binance P2P...",
    profitError: "❌ Не вдалося отримати ціни. Спробуйте ще раз.",
    profitResult: (currency: string, buy: string, sell: string, diff: string, pct: string, inv: string, crypto: string, revenue: string, profit: string, profitPct: string, emoji: string) =>
      `💰 *Підрахунок прибутку — ${currency}/UAH*\n\n` +
      `📥 *Ціна покупки:* ${buy} UAH\n` +
      `📤 *Ціна продажу:* ${sell} UAH\n` +
      `📊 *Різниця:* ${diff} UAH (${pct}%)\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💵 *Інвестиція:* ${inv} UAH\n` +
      `🪙 *Отримаєте крипти:* ${crypto} ${currency}\n` +
      `💵 *Виручка від продажу:* ${revenue} UAH\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `${emoji} *Прибуток: ${profit} UAH (${profitPct}%)*\n\n` +
      `_Розрахунок на основі поточних цін Binance P2P. Без урахування комісій._`,

    // CryptoBot P2P analysis
    btnCryptoBotAnalysis: "🤖 CryptoBot P2P аналіз",
    cryptoBotAnalysisCurrencyPrompt: "🤖 *CryptoBot P2P Аналіз*\n\nОберіть криптовалюту для аналізу реального ринку CryptoBot P2P:",
    fetchingCryptoBotData: "⏳ Підключаюсь до CryptoBot P2P та отримую пропозиції...",
    cryptoBotAnalysisError: "❌ Не вдалося отримати дані з CryptoBot P2P. Спробуйте ще раз.",
    cryptoBotAnalysisNoOffers: (currency: string) => `😕 *${currency}/UAH* — пропозиції не знайдені на CryptoBot P2P.`,
    cryptoBotAnalysisResult: (currency: string, bestBuy: string, bestSell: string, spread: string, spreadPct: string, spreadEmoji: string, buyCount: number, sellCount: number, buyOffers: string, sellOffers: string) =>
      `🤖 *CryptoBot P2P — ${currency}/UAH*\n\n` +
      `📥 *Найкраща ціна купівлі:* ${bestBuy} UAH\n` +
      `📤 *Найкраща ціна продажу:* ${bestSell} UAH\n` +
      `${spreadEmoji} *Спред:* ${spread} UAH (${spreadPct}%)\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `📋 *Пропозиції купівлі (${buyCount}):*\n${buyOffers}\n\n` +
      `📋 *Пропозиції продажу (${sellCount}):*\n${sellOffers}\n\n` +
      `_Дані отримано напряму з CryptoBot P2P_`,
    cryptoBotOfferRow: (price: string, min: string, max: string, methods: string) =>
      `  • *${price} UAH* | ${min}–${max} UAH${methods ? ` | ${methods}` : ""}`,
  },

  en: {
    btnCryptoChoices: "🪙 Crypto choices",
    btnMarketAnalysis: "📊 Market analysis",
    btnProfitCounter: "💰 Profit counter",
    btnMyAlerts: "📋 My alerts",
    btnCancelAll: "❌ Cancel all",
    btnBack: "🔙 Back",
    btnAllCurrencies: "📊 All currencies",
    btnBinance: "📈 Binance P2P",
    btnCryptoPay: "🤖 CryptoPay",

    passwordPrompt: "🔐 *Enter the password to access the bot:*\n\nBuy access: @donnyadm or @obnali4it",
    wrongPassword: "❌ *Wrong password.* Try again:",
    accessGranted: "✅ *Access granted!*",
    accessDenied: "🔐 *Access denied.* Send /start and enter the password.",

    welcome:
      "👋 *Welcome to the CryptoBot P2P Alert Bot!*\n\n" +
      "I will notify you when the price drops below your target.\n\n" +
      "📌 *How to use:*\n" +
      "• 🪙 *Crypto choices* — pick a currency and create an alert\n" +
      "• 📊 *Market analysis* — check the buy/sell price difference\n" +
      "• 📋 *My alerts* — view your active alerts\n\n" +
      "Choose an action:",

    languageSelect: "🌐 *Choose your language:*",
    languageSet: "✅ Language set: *English* 🇬🇧",

    chooseCurrency: "Choose a cryptocurrency:",
    chooseMarket: (currency: string) =>
      `You selected *${currency}*.\n\n🏦 *Choose a market to track:*\n\n• *Binance P2P* — real P2P market offers on Binance\n• *CryptoPay* — exchange rate from CryptoPay`,
    chooseMarketInvalid: "⚠️ Please select a market using the buttons below.",
    currentPrice: (source: string, price: string) => `\n💹 *Current price (${source}):* ${price} UAH`,
    enterPrice: (source: string, priceInfo: string) =>
      `Market: *${source}*${priceInfo}\n\nEnter your target price in *UAH*. I will notify you when the price drops below this value:`,
    enterAmount:
      "💵 *Enter the amount in UAH* you plan to spend.\n" +
      "I will only trigger when a Binance P2P offer accepts your exact amount (within the seller's limits).\n\n" +
      "_Example: 5000_",
    enterAmountWithPrice: (price: string) =>
      `🎯 Target price: *${price} UAH*\n\n` +
      "💵 *Enter the amount in UAH* you plan to spend.\n" +
      "I will only trigger when a Binance P2P offer accepts your exact amount.\n\n" +
      "_Example: 5000_",
    invalidNumber: "⚠️ Please enter a valid positive number.",
    invalidAmount: "⚠️ Please enter a valid UAH amount.",

    alertCreated: (currency: string, source: string, price: string, amountLine: string) =>
      `✅ *Alert created!*\n\n` +
      `💰 Currency: *${currency}*\n` +
      `🏦 Market: *${source}*\n` +
      `🎯 Target price: *${price} UAH*\n` +
      amountLine +
      `\nI will check prices every 5 seconds and notify you when a matching offer appears.`,
    amountLine: (amount: string) => `💵 Amount: *${amount} UAH*\n`,
    alertSaveError: "❌ Failed to save the alert. Please try again.",

    alertTriggeredNow: (currency: string, source: string, currentPrice: string, targetPrice: string, amountNote: string, bankList: string) =>
      `🚨 *Alert triggered immediately!*\n\n` +
      `💰 Currency: *${currency}*\n` +
      `🏦 Market: *${source}*\n` +
      `📉 Current price: *${currentPrice} UAH*\n` +
      `🎯 Your target price: *${targetPrice} UAH*\n` +
      amountNote +
      `\n🏦 *Check offers at these banks:*\n` +
      bankList +
      `\n\nOpen CryptoBot P2P and find the best offer!`,
    alertTriggered: (currency: string, source: string, currentPrice: string, targetPrice: string, amountLine: string, bankList: string) =>
      `🚨 *Alert triggered!*\n\n` +
      `💰 Currency: *${currency}*\n` +
      `🏦 Market: *${source}*\n` +
      `📉 Current price: *${currentPrice} UAH*\n` +
      `🎯 Your target price: *${targetPrice} UAH*\n` +
      amountLine +
      `\n🏦 *Check offers at these banks:*\n` +
      bankList +
      `\n\nOpen CryptoBot P2P and find the best offer!`,
    amountNote: (amount: string) => `💵 Your amount: *${amount} UAH*\n`,

    noAlerts: "📭 You have no active alerts.\n\nChoose a currency below to create one:",
    alertsList: (list: string) => `📋 *Your active alerts:*\n\n${list}\n\nChoose a currency to add a new one, or use /cancel to cancel all.`,
    alertsLoadError: "❌ Failed to load alerts. Please try again.",
    alertItem: (i: number, currency: string, src: string, price: string, amountPart: string) =>
      `${i}. *${currency}* (${src}) — below *${price} UAH*${amountPart}`,
    alertAmountPart: (amount: string) => ` | Amount: ${amount} UAH`,

    cancelSuccess: "✅ All your active alerts have been cancelled.\n\nChoose a currency to create a new alert:",
    cancelError: "❌ Failed to cancel alerts. Please try again.",

    mainMenu: "Main menu:",
    defaultPrompt: "Choose a currency from the keyboard below or use commands:\n/alerts — view alerts\n/cancel — cancel all alerts",

    fetchingData: "⏳ Fetching data from Binance P2P...",
    analysisTitle: "📊 *Binance P2P Market Analysis*\n\nDifference between the lowest buy price and highest sell price:\n\n",
    analysisFooter: "\n\n🟢 ≥2% · 🟡 ≥1% · 🔴 <1%\n\n_Data just updated from Binance P2P_",
    analysisUnavailable: (currency: string) => `*${currency}/UAH* — data unavailable`,
    analysisCurrencyPrompt: "📊 *Market analysis*\n\nChoose a currency or view all at once:",
    analysisRow: (emoji: string, currency: string, buy: string, sell: string, diff: string, pct: string) =>
      `${emoji} *${currency}/UAH*\n   📥 Buy: *${buy} UAH*\n   📤 Sell: *${sell} UAH*\n   💹 Difference: *${diff} UAH (${pct}%)*`,

    profitCurrencyPrompt: "💰 *Profit counter*\n\nChoose a cryptocurrency to calculate profit:",
    profitAmountPrompt: (currency: string) => `💰 Currency: *${currency}*\n\nEnter the amount in *UAH* you plan to invest:`,
    fetchingPrices: "⏳ Fetching current prices from Binance P2P...",
    profitError: "❌ Failed to fetch prices. Please try again.",
    profitResult: (currency: string, buy: string, sell: string, diff: string, pct: string, inv: string, crypto: string, revenue: string, profit: string, profitPct: string, emoji: string) =>
      `💰 *Profit counter — ${currency}/UAH*\n\n` +
      `📥 *Buy price:* ${buy} UAH\n` +
      `📤 *Sell price:* ${sell} UAH\n` +
      `📊 *Difference:* ${diff} UAH (${pct}%)\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💵 *Investment:* ${inv} UAH\n` +
      `🪙 *Crypto received:* ${crypto} ${currency}\n` +
      `💵 *Revenue from sale:* ${revenue} UAH\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `${emoji} *Profit: ${profit} UAH (${profitPct}%)*\n\n` +
      `_Calculated based on current Binance P2P prices. Fees not included._`,

    btnCryptoBotAnalysis: "🤖 CryptoBot P2P analysis",
    cryptoBotAnalysisCurrencyPrompt: "🤖 *CryptoBot P2P Analysis*\n\nChoose a cryptocurrency to analyze the live CryptoBot P2P market:",
    fetchingCryptoBotData: "⏳ Connecting to CryptoBot P2P and fetching offers...",
    cryptoBotAnalysisError: "❌ Failed to fetch data from CryptoBot P2P. Please try again.",
    cryptoBotAnalysisNoOffers: (currency: string) => `😕 *${currency}/UAH* — no offers found on CryptoBot P2P.`,
    cryptoBotAnalysisResult: (currency: string, bestBuy: string, bestSell: string, spread: string, spreadPct: string, spreadEmoji: string, buyCount: number, sellCount: number, buyOffers: string, sellOffers: string) =>
      `🤖 *CryptoBot P2P — ${currency}/UAH*\n\n` +
      `📥 *Best buy price:* ${bestBuy} UAH\n` +
      `📤 *Best sell price:* ${bestSell} UAH\n` +
      `${spreadEmoji} *Spread:* ${spread} UAH (${spreadPct}%)\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `📋 *Buy offers (${buyCount}):*\n${buyOffers}\n\n` +
      `📋 *Sell offers (${sellCount}):*\n${sellOffers}\n\n` +
      `_Data fetched directly from CryptoBot P2P_`,
    cryptoBotOfferRow: (price: string, min: string, max: string, methods: string) =>
      `  • *${price} UAH* | ${min}–${max} UAH${methods ? ` | ${methods}` : ""}`,
  },

  ru: {
    btnCryptoChoices: "🪙 Выбор крипты",
    btnMarketAnalysis: "📊 Анализ рынка",
    btnProfitCounter: "💰 Подсчёт прибыли",
    btnMyAlerts: "📋 Мои уведомления",
    btnCancelAll: "❌ Отменить все",
    btnBack: "🔙 Назад",
    btnAllCurrencies: "📊 Все валюты",
    btnBinance: "📈 Binance P2P",
    btnCryptoPay: "🤖 CryptoPay",

    passwordPrompt: "🔐 *Введите пароль для доступа к боту:*\n\nКупить доступ: @donnyadm или @obnali4it",
    wrongPassword: "❌ *Неверный пароль.* Попробуйте ещё раз:",
    accessGranted: "✅ *Доступ предоставлен!*",
    accessDenied: "🔐 *Доступ закрыт.* Отправьте /start и введите пароль.",

    welcome:
      "👋 *Добро пожаловать в CryptoBot P2P Бот уведомлений!*\n\n" +
      "Я уведомлю вас, когда цена опустится ниже вашего целевого значения.\n\n" +
      "📌 *Как пользоваться:*\n" +
      "• 🪙 *Выбор крипты* — выберите валюту и создайте уведомление\n" +
      "• 📊 *Анализ рынка* — проверьте разницу между ценой покупки и продажи\n" +
      "• 📋 *Мои уведомления* — просмотр активных уведомлений\n\n" +
      "Выберите действие:",

    languageSelect: "🌐 *Выберите язык:*",
    languageSet: "✅ Язык установлен: *Русский* 🇷🇺",

    chooseCurrency: "Выберите криптовалюту:",
    chooseMarket: (currency: string) =>
      `Вы выбрали *${currency}*.\n\n🏦 *Выберите рынок для отслеживания:*\n\n• *Binance P2P* — реальные предложения на P2P рынке Binance\n• *CryptoPay* — курс обмена от CryptoPay`,
    chooseMarketInvalid: "⚠️ Пожалуйста, выберите рынок из кнопок ниже.",
    currentPrice: (source: string, price: string) => `\n💹 *Текущая цена (${source}):* ${price} UAH`,
    enterPrice: (source: string, priceInfo: string) =>
      `Рынок: *${source}*${priceInfo}\n\nВведите целевую цену в *UAH*. Я уведомлю вас, когда цена опустится ниже этого значения:`,
    enterAmount:
      "💵 *Введите сумму в UAH*, которую вы планируете потратить.\n" +
      "Я сработаю только когда предложение на Binance P2P принимает именно эту сумму (в рамках лимитов продавца).\n\n" +
      "_Например: 5000_",
    enterAmountWithPrice: (price: string) =>
      `🎯 Целевая цена: *${price} UAH*\n\n` +
      "💵 *Введите сумму в UAH*, которую вы планируете потратить.\n" +
      "Я сработаю только когда предложение принимает именно эту сумму.\n\n" +
      "_Например: 5000_",
    invalidNumber: "⚠️ Пожалуйста, введите корректное положительное число.",
    invalidAmount: "⚠️ Пожалуйста, введите корректную сумму в UAH.",

    alertCreated: (currency: string, source: string, price: string, amountLine: string) =>
      `✅ *Уведомление создано!*\n\n` +
      `💰 Криптовалюта: *${currency}*\n` +
      `🏦 Рынок: *${source}*\n` +
      `🎯 Целевая цена: *${price} UAH*\n` +
      amountLine +
      `\nЯ буду проверять цены каждые 5 секунд и уведомлю вас, когда появится подходящее предложение.`,
    amountLine: (amount: string) => `💵 Сумма: *${amount} UAH*\n`,
    alertSaveError: "❌ Не удалось сохранить уведомление. Попробуйте ещё раз.",

    alertTriggeredNow: (currency: string, source: string, currentPrice: string, targetPrice: string, amountNote: string, bankList: string) =>
      `🚨 *Уведомление сработало сразу!*\n\n` +
      `💰 Криптовалюта: *${currency}*\n` +
      `🏦 Рынок: *${source}*\n` +
      `📉 Текущая цена: *${currentPrice} UAH*\n` +
      `🎯 Ваша целевая цена: *${targetPrice} UAH*\n` +
      amountNote +
      `\n🏦 *Проверьте предложения в этих банках:*\n` +
      bankList +
      `\n\nОткройте CryptoBot P2P и найдите лучшее предложение!`,
    alertTriggered: (currency: string, source: string, currentPrice: string, targetPrice: string, amountLine: string, bankList: string) =>
      `🚨 *Уведомление сработало!*\n\n` +
      `💰 Криптовалюта: *${currency}*\n` +
      `🏦 Рынок: *${source}*\n` +
      `📉 Текущая цена: *${currentPrice} UAH*\n` +
      `🎯 Ваша целевая цена: *${targetPrice} UAH*\n` +
      amountLine +
      `\n🏦 *Проверьте предложения в этих банках:*\n` +
      bankList +
      `\n\nОткройте CryptoBot P2P и найдите лучшее предложение!`,
    amountNote: (amount: string) => `💵 Ваша сумма: *${amount} UAH*\n`,

    noAlerts: "📭 У вас нет активных уведомлений.\n\nВыберите криптовалюту ниже, чтобы создать одно:",
    alertsList: (list: string) => `📋 *Ваши активные уведомления:*\n\n${list}\n\nВыберите криптовалюту, чтобы добавить новое, или используйте /cancel для отмены всех.`,
    alertsLoadError: "❌ Не удалось загрузить уведомления. Попробуйте ещё раз.",
    alertItem: (i: number, currency: string, src: string, price: string, amountPart: string) =>
      `${i}. *${currency}* (${src}) — ниже *${price} UAH*${amountPart}`,
    alertAmountPart: (amount: string) => ` | Сумма: ${amount} UAH`,

    cancelSuccess: "✅ Все ваши активные уведомления отменены.\n\nВыберите криптовалюту, чтобы создать новое:",
    cancelError: "❌ Не удалось отменить уведомления. Попробуйте ещё раз.",

    mainMenu: "Главное меню:",
    defaultPrompt: "Выберите криптовалюту с клавиатуры ниже или используйте команды:\n/alerts — просмотр уведомлений\n/cancel — отменить все уведомления",

    fetchingData: "⏳ Получаю данные с Binance P2P...",
    analysisTitle: "📊 *Анализ рынка Binance P2P*\n\nРазница между наименьшей ценой покупки и наибольшей ценой продажи:\n\n",
    analysisFooter: "\n\n🟢 ≥2% · 🟡 ≥1% · 🔴 <1%\n\n_Данные только что обновлены с Binance P2P_",
    analysisUnavailable: (currency: string) => `*${currency}/UAH* — данные недоступны`,
    analysisCurrencyPrompt: "📊 *Анализ рынка*\n\nВыберите криптовалюту или просмотрите все сразу:",
    analysisRow: (emoji: string, currency: string, buy: string, sell: string, diff: string, pct: string) =>
      `${emoji} *${currency}/UAH*\n   📥 Купить: *${buy} UAH*\n   📤 Продать: *${sell} UAH*\n   💹 Разница: *${diff} UAH (${pct}%)*`,

    profitCurrencyPrompt: "💰 *Подсчёт прибыли*\n\nВыберите криптовалюту для расчёта прибыли:",
    profitAmountPrompt: (currency: string) => `💰 Криптовалюта: *${currency}*\n\nВведите сумму в *UAH*, которую вы планируете инвестировать:`,
    fetchingPrices: "⏳ Получаю актуальные цены с Binance P2P...",
    profitError: "❌ Не удалось получить цены. Попробуйте ещё раз.",
    profitResult: (currency: string, buy: string, sell: string, diff: string, pct: string, inv: string, crypto: string, revenue: string, profit: string, profitPct: string, emoji: string) =>
      `💰 *Подсчёт прибыли — ${currency}/UAH*\n\n` +
      `📥 *Цена покупки:* ${buy} UAH\n` +
      `📤 *Цена продажи:* ${sell} UAH\n` +
      `📊 *Разница:* ${diff} UAH (${pct}%)\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💵 *Инвестиция:* ${inv} UAH\n` +
      `🪙 *Получите крипты:* ${crypto} ${currency}\n` +
      `💵 *Выручка от продажи:* ${revenue} UAH\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `${emoji} *Прибыль: ${profit} UAH (${profitPct}%)*\n\n` +
      `_Расчёт на основе текущих цен Binance P2P. Без учёта комиссий._`,

    btnCryptoBotAnalysis: "🤖 CryptoBot P2P анализ",
    cryptoBotAnalysisCurrencyPrompt: "🤖 *CryptoBot P2P Анализ*\n\nВыберите криптовалюту для анализа реального рынка CryptoBot P2P:",
    fetchingCryptoBotData: "⏳ Подключаюсь к CryptoBot P2P и получаю предложения...",
    cryptoBotAnalysisError: "❌ Не удалось получить данные с CryptoBot P2P. Попробуйте ещё раз.",
    cryptoBotAnalysisNoOffers: (currency: string) => `😕 *${currency}/UAH* — предложения не найдены на CryptoBot P2P.`,
    cryptoBotAnalysisResult: (currency: string, bestBuy: string, bestSell: string, spread: string, spreadPct: string, spreadEmoji: string, buyCount: number, sellCount: number, buyOffers: string, sellOffers: string) =>
      `🤖 *CryptoBot P2P — ${currency}/UAH*\n\n` +
      `📥 *Лучшая цена покупки:* ${bestBuy} UAH\n` +
      `📤 *Лучшая цена продажи:* ${bestSell} UAH\n` +
      `${spreadEmoji} *Спред:* ${spread} UAH (${spreadPct}%)\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `📋 *Предложения покупки (${buyCount}):*\n${buyOffers}\n\n` +
      `📋 *Предложения продажи (${sellCount}):*\n${sellOffers}\n\n` +
      `_Данные получены напрямую с CryptoBot P2P_`,
    cryptoBotOfferRow: (price: string, min: string, max: string, methods: string) =>
      `  • *${price} UAH* | ${min}–${max} UAH${methods ? ` | ${methods}` : ""}`,
  },
} as const;

export type Translations = typeof translations.uk;
