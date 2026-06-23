// База данных слов
const wordDatabase = {
    en: [
        {word: "Hello", trans: "Привет"},
        {word: "World", trans: "Мир"},
        {word: "Friend", trans: "Друг"},
        {word: "School", trans: "Школа"},
        {word: "Student", trans: "Студент"},
        {word:"morning",translation:"утро"},
    {word:"evening",translation:"вечер"},
    {word:"happy",translation:"счастливый"},
    {word:"sad",translation:"грустный"},
    {word:"big",translation:"большой"},
    {word:"small",translation:"маленький"},
    {word:"new",translation:"новый"},
    {word:"old",translation:"старый"},
    {word:"beautiful",translation:"красивый"},
    {word:"important",translation:"важный"},
    {word:"easy",translation:"лёгкий"},
    {word:"difficult",translation:"сложный"},
    {word:"question",translation:"вопрос"},
    {word:"answer",translation:"ответ"},
    {word:"language",translation:"язык"},
    {word:"travel",translation:"путешествовать"},
    {word:"learn",translation:"учить"},
    {word:"write",translation:"писать"},
    {word:"read",translation:"читать"},
    {word:"speak",translation:"говорить"}
    ],
    fr: [
        {word: "Bonjour", trans: "Привет"},
        {word: "Monde", trans: "Мир"},
        {word: "Ami", trans: "Друг"},
        {word: "École", trans: "Школа"},
        {word: "Étudiant", trans: "Студент"},
        {word:"lire",translation:"читать"},
        {word:"parler",translation:"говорить"},
        {word:"écouter",translation:"слушать"},
        {word:"ouvrir",translation:"открывать"},
        {word:"fermer",translation:"закрывать"},
        {word:"courir",translation:"бежать"},
        {word:"marcher",translation:"идти"},
        {word:"penser",translation:"думать"},
        {word:"comprendre",translation:"понимать"},
        {word:"amour",translation:"любовь"},
        {word:"musique",translation:"музыка"},
        {word:"film",translation:"фильм"},
        {word:"soleil",translation:"солнце"},
        {word:"pluie",translation:"дождь"},
        {word:"neige",translation:"снег"},
        {word:"voiture",translation:"машина"},
        {word:"train",translation:"поезд"},
        {word:"avion",translation:"самолёт"},
        {word:"ordinateur",translation:"компьютер"},
        {word:"téléphone",translation:"телефон"},
        {word:"maison",translation:"дом"},
        {word:"table",translation:"стол"},
        {word:"chaise",translation:"стул"}
    ],
    cn: [
        {word: "你好", trans: "Привет"},
        {word: "世界", trans: "Мир"},
        {word: "朋友", trans: "Друг"},
        {word: "学校", trans: "Школа"},
        {word: "学生", trans: "Студент"},
        {word:"工作",translation:"работа"},
        {word:"钱",translation:"деньги"},
        {word:"食物",translation:"еда"},
        {word:"水",translation:"вода"},
        {word:"时间",translation:"время"},
        {word:"天",translation:"день"},
        {word:"夜",translation:"ночь"},
        {word:"早上",translation:"утро"},
        {word:"晚上",translation:"вечер"},
        {word:"快乐",translation:"счастливый"},
        {word:"悲伤",translation:"грустный"},
        {word:"大",translation:"большой"},
        {word:"小",translation:"маленький"},
        {word:"新",translation:"новый"},
        {word:"老",translation:"старый"},
        {word:"美丽",translation:"красивый"},
        {word:"重要",translation:"важный"},
        {word:"容易",translation:"лёгкий"},
        {word:"困难",translation:"сложный"},
        {word:"问题",translation:"вопрос"},
        {word:"回答",translation:"ответ"}
    ]
};

// --- ФУНКЦИИ АВТОРИЗАЦИИ (index.html) ---

function toggleAuthMode(isReg) {
    document.getElementById("loginBlock").classList.toggle("hidden", isReg);
    document.getElementById("regBlock").classList.toggle("hidden", !isReg);
}

function register() {
    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const pass = document.getElementById("regPass").value;

    if (!name || !email || !pass) {
        alert("Заполните все поля");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(u => u.email === email)) {
        alert("Этот email уже занят");
        return;
    }

    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        pass: pass,
        language: null,
        cards: [],
        learned: 0,
        theme: "dark"
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(newUser));
    
    window.location.href = "language.html";
}

function login() {
    const email = document.getElementById("loginEmail").value;
    const pass = document.getElementById("loginPass").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(u => u.email === email && u.pass === pass);

    if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        window.location.href = user.language ? "app.html" : "language.html";
    } else {
        alert("Неверный логин или пароль");
    }
}

// --- ВЫБОР ЯЗЫКА (language.html) ---

function selectLanguage(lang) {
    // Получаем актуальные данные из хранилища
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!currentUser) {
        alert("Ошибка: пользователь не найден. Войдите заново.");
        window.location.href = "index.html";
        return;
    }

    // Привязываем язык и карточки
    currentUser.language = lang;
    currentUser.cards = wordDatabase[lang].map(item => ({
        word: item.word,
        translation: item.trans,
        interval: 1, 
        nextReview: Date.now(), 
        repetitions: 0
    }));
    currentUser.learned = 0;

    // Обновляем данные в списке всех пользователей
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }

    // Сохраняем все обратно
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    // Переходим в приложение
    window.location.replace("app.html");
}

// --- ГЛАВНОЕ ПРИЛОЖЕНИЕ (app.html) ---

let activeStudyCard = null;

function initApp() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    
    if (!currentUser) {
        window.location.href = "index.html";
        return;
    }

    if (currentUser.theme === "light") document.body.classList.add("light-theme");

    document.getElementById("displayName").textContent = currentUser.name;
    document.getElementById("displayLang").textContent = currentUser.language.toUpperCase();
    
    renderLibrary();
    updateStats();
}

function renderLibrary() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const container = document.getElementById("cardsContainer");
    if (!container) return;
    
    container.innerHTML = "";
    currentUser.cards.forEach(card => {
        const cardEl = document.createElement("div");
        cardEl.className = "flip-card";
        cardEl.innerHTML = `
            <div class="flip-inner">
                <div class="flip-front">${card.word}</div>
                <div class="flip-back">${card.translation}</div>
            </div>`;
        cardEl.onclick = function() { this.classList.toggle("flipped"); };
        container.appendChild(cardEl);
    });
}

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
    document.getElementById(sectionId).classList.remove("hidden");
    if (sectionId === "study") startStudy();
}

function startStudy() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const now = Date.now();
    const dueCards = currentUser.cards.filter(c => c.nextReview <= now);
    
    const flipBtn = document.getElementById("btnFlip");
    const rateControls = document.getElementById("rateControls");
    const studyCard = document.getElementById("studyCard");
    
    if (dueCards.length === 0) {
        document.getElementById("cardFront").textContent = "Все выучено!";
        document.getElementById("cardBack").textContent = "Ждем вас позже";
        flipBtn.classList.add("hidden");
        rateControls.classList.add("hidden");
        return;
    }
    
    activeStudyCard = dueCards[Math.floor(Math.random() * dueCards.length)];
    document.getElementById("cardFront").textContent = activeStudyCard.word;
    document.getElementById("cardBack").textContent = activeStudyCard.translation;
    
    studyCard.classList.remove("flipped");
    flipBtn.classList.remove("hidden");
    rateControls.classList.add("hidden");
}

function flipCard() {
    document.getElementById("studyCard").classList.add("flipped");
    document.getElementById("btnFlip").classList.add("hidden");
    document.getElementById("rateControls").classList.remove("hidden");
}

function rateWord(known) {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];
    
    // Находим ту же карточку в объекте пользователя
    const cardInUser = currentUser.cards.find(c => c.word === activeStudyCard.word);

    if (known) {
        cardInUser.interval *= 2;
        currentUser.learned++;
    } else {
        cardInUser.interval = 1;
    }
    
    cardInUser.nextReview = Date.now() + (cardInUser.interval * 86400000);
    
    // Сохранение
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    users[userIndex] = currentUser;
    
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    
    updateStats();
    startStudy();
}

function updateStats() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const total = currentUser.cards.length;
    const due = currentUser.cards.filter(c => c.nextReview <= Date.now()).length;
    const progress = total > 0 ? Math.min(Math.round((currentUser.learned / (total * 5)) * 100), 100) : 0;
    
    if(document.getElementById("miniProgress")) document.getElementById("miniProgress").style.width = progress + "%";
    if(document.getElementById("statTotal")) document.getElementById("statTotal").textContent = total;
    if(document.getElementById("statDue")) document.getElementById("statDue").textContent = due;
    if(document.getElementById("mainProgress")) document.getElementById("mainProgress").style.width = progress + "%";
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}

// Функции настроек, тем и добавления карточек остаются такими же, 
// главное — всегда делать JSON.parse(localStorage.getItem(...)) в начале функции.