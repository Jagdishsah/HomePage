// ==========================================
// --- BACKGROUND RANDOMIZERS ---
// ==========================================

// PERFORMANCE UPDATE: Changed w=500 to w=300 to reduce image file sizes
const sectionImages = [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=60&w=300',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=60&w=300',
    'https://images.unsplash.com/photo-1611974717482-58a252ce80be?auto=format&fit=crop&q=60&w=300',
    'https://images.unsplash.com/photo-1551288049-bbbda536339a?auto=format&fit=crop&q=60&w=300',
    'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&q=60&w=300',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=60&w=300'
];
const catBgs = document.querySelectorAll('.cat-bg');
const shuffledImages = sectionImages.sort(() => 0.5 - Math.random());
catBgs.forEach((bg, index) => {
    bg.style.backgroundImage = `url('${shuffledImages[index % shuffledImages.length]}')`;
});

// PERFORMANCE UPDATE: Changed w=2000 to w=1280 
const bgImages = [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=1280',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1280',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1280'
];
document.body.style.backgroundImage = `linear-gradient(rgba(15,23,42,0.7), rgba(15,23,42,0.9)), url('${bgImages[Math.floor(Math.random()*bgImages.length)]}')`;


// ==========================================
// --- PREMIUM ANALOG CLOCK LOGIC ---
// ==========================================
const clockFace = document.getElementById('clockFace');
if (clockFace) {
    for (let i = 0; i < 12; i++) {
        const tick = document.createElement('div');
        tick.classList.add('clock-tick');
        if (i % 3 === 0) tick.classList.add('main-tick');
        tick.style.transform = `translateX(-50%) rotate(${i * 30}deg)`;
        clockFace.appendChild(tick);
    }
}

const hourHand = document.getElementById('hourHand');
const minuteHand = document.getElementById('minuteHand');
const secondHand = document.getElementById('secondHand');

function setClock(currentDate) {
    const secondsRatio = currentDate.getSeconds() / 60;
    const minutesRatio = (secondsRatio + currentDate.getMinutes()) / 60;
    const hoursRatio = (minutesRatio + currentDate.getHours()) / 12;

    if (secondHand) secondHand.style.transform = `rotate(${secondsRatio * 360}deg)`;
    if (minuteHand) minuteHand.style.transform = `rotate(${minutesRatio * 360}deg)`;
    if (hourHand) hourHand.style.transform = `rotate(${hoursRatio * 360}deg)`;
}



// ==========================================
// --- DYNAMIC TERMINAL GREETING ---
// ==========================================
let lastGreeting = null;
let lastGreetingDate = null;
function updateGreeting(currentDate) {
    const hour = currentDate.getHours();
    const greetingText = document.getElementById('greetingText');
    const greetingSubtext = document.getElementById('greetingSubtext');
    
    if (!greetingText || !greetingSubtext) return;

    let greeting = 'Good Evening';
    if (hour >= 5 && hour < 12) {
        greeting = 'Good Morning';
    } else if (hour >= 12 && hour < 17) {
        greeting = 'Good Afternoon';
    }

    if (greeting !== lastGreeting) {
        greetingText.innerHTML = `${greeting}, <span class="highlight">Analyst</span>.`;
        lastGreeting = greeting;
    }
    const dateKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}-${currentDate.getDate()}`;
    if (dateKey !== lastGreetingDate) {
        const dateOpts = { weekday: 'long', month: 'long', day: 'numeric' };
        const dateString = currentDate.toLocaleDateString('en-US', dateOpts);
        greetingSubtext.innerText = `Today is ${dateString}. Market connections are standing by.`;
        lastGreetingDate = dateKey;
    }
}

// Use one browser-local instant for both displays, including after a suspended tab resumes.
function refreshDashboard() {
    const now = new Date();
    setClock(now);
    updateGreeting(now);
}
refreshDashboard();
setInterval(refreshDashboard, 1000);


// ==========================================
// --- TICKER RESEARCH LINKS ---
// ==========================================
const searchForm = document.getElementById('tickerSearchForm');
const tickerInput = document.getElementById('tickerInput');
const tickerResults = document.getElementById('tickerResults');
const tickerStatus = document.getElementById('tickerStatus');
const tickerAlpha = document.getElementById('tickerAlpha');
const tickerChukul = document.getElementById('tickerChukul');

function clearTickerResults() {
    tickerResults.hidden = true;
    tickerAlpha.removeAttribute('href');
    tickerChukul.removeAttribute('href');
}
if (searchForm && tickerInput && tickerResults && tickerStatus && tickerAlpha && tickerChukul) {
    tickerInput.addEventListener('input', () => {
        clearTickerResults();
        tickerInput.removeAttribute('aria-invalid');
        tickerStatus.textContent = '';
    });
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        clearTickerResults();
        const ticker = tickerInput.value.trim().toUpperCase();
        if (!/^[A-Z0-9][A-Z0-9._-]{0,31}$/.test(ticker)) {
            tickerInput.setAttribute('aria-invalid', 'true');
            tickerStatus.textContent = 'Enter a ticker using 1–32 letters, digits, dots, underscores or hyphens; start with a letter or digit.';
            tickerInput.focus();
            return;
        }
        tickerInput.removeAttribute('aria-invalid');
        tickerInput.value = ticker;
        const alpha = new URL('https://nepsealpha.com/search');
        alpha.searchParams.set('q', ticker);
        const chukul = new URL('https://chukul.com/stock-profile');
        chukul.searchParams.set('symbol', ticker);
        tickerAlpha.href = alpha.href;
        tickerChukul.href = chukul.href;
        tickerStatus.textContent = 'Research links for ' + ticker + '. Choose a site to open in a new tab.';
        tickerResults.hidden = false;
    });
}


// ==========================================
// --- LINK TOGGLES & RENDERERS ---
// ==========================================
function toggleLinks() {
    const hiddenLinks = document.getElementById('extra-links');
    const btn = document.getElementById('seeMoreExtraBtn');
    if (hiddenLinks.style.display === 'block') {
        hiddenLinks.style.display = 'none';
        btn.innerHTML = 'See More ▼';
    } else {
        hiddenLinks.style.display = 'block';
        btn.innerHTML = 'See Less ▲';
    }
}

const aiTools = [
    {name: "Gemini Pro", url: "https://gemini.google.com/u/1/app"},
    {name: "Gemini", url: "https://gemini.google.com"},
    {name: "ChatGPT", url: "https://chatgpt.com"},
    {name: "Perplexity", url: "https://perplexity.ai"},
    {name: "Claude 3.5", url: "https://claude.ai"},
    {name: "Deepseek", url: "https://chat.deepseek.com"},
    {name: "Grok AI", url: "https://grok.com/"},
    {name: "Bard AI", url: "https://bard.google.com"},
    {name: "DALL·E", url: "https://openai.com/dall-e"},
    {name: "Runway ML", url: "https://runwayml.com"}
];
const aiList = document.getElementById('ai-links');
const seeMoreBtn = document.getElementById('seeMoreBtn');
let expanded = false;

function renderAILinks() {
    if (!aiList) return;
    aiList.innerHTML = '';
    const toShow = expanded ? aiTools.length : 5;
    aiTools.slice(0, toShow).forEach(tool => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = tool.url;
        a.target = "_blank";
        a.textContent = tool.name;
        li.appendChild(a);
        aiList.appendChild(li);
    });
    if (seeMoreBtn) {
        seeMoreBtn.style.display = aiTools.length > 5 ? 'block' : 'none';
        seeMoreBtn.textContent = expanded ? 'See Less ▲' : 'See More ▼';
    }
}

if (seeMoreBtn) {
    seeMoreBtn.addEventListener('click', () => {
        expanded = !expanded;
        renderAILinks();
    });
}
renderAILinks();
