//start
const API_BASE = "https://api1.binance.com/api/v3/ticker/price";
const symbols = [
    "BTCUSDT",
    "ETHUSDT",
    "BNBUSDT",
    "SOLUSDT",
    "XRPUSDT",
    "ADAUSDT",
    "ICXUSDT",
    "LSKUSDT",
];
const COIN_INFO = {
    BTCUSDT: { name: "Bitcoin",  icon: "." },
    ETHUSDT: { name: "Ethereum",  icon: "." },
    BNBUSDT: { name: "Binance Coin", icon: "." },
    SOLUSDT: { name: "Solana",   icon: "." },
    XRPUSDT: { name: "XRP", icon: "." },
    ADAUSDT: { name: "Cardano",  icon: "." },
    ICXUSDT: { name: "ICXUSDT",  icon: "." },
    LSKUSDT: { name: "LSK",  icon: "." },
};
// ---------------------------- map card -------------------------------------------
const lastPrices = new Map();
// ----------------------------- Recovery ------------------------------------------
const cardsWrap = document.getElementById("cards");
const lastUpdatedEl = document.getElementById("lastUpdated");
const apiStatusEl = document.getElementById("apiStatus");
const updateBotom = document.getElementById("updateBotom");
const intervalSelect = document.getElementById("intervalSelect");
let intervalId = null;

function createCard(symbol){
    const { name, icon } = COIN_INFO[symbol] ?? { name: symbol, icon: "" };
    const card = document.createElement("article");
    card.className = "card";
    card.id = `card-${symbol}`;
    card.innerHTML = `
    <div class="left">
        <img class="logo" src="${icon}" alt="Logo ${symbol}" onerror="this.style.display='none'"/>
        <div class="coin-meta">
          <h2>${name}</h2>
          <div class="symbol">${symbol}</div>
        </div>
    </div>
    <div class="right">
        <div class="price" id="price-${symbol}">—</div>
        <div class="quote">Versus USDT</div>
        <div class="delta" id="delta-${symbol}" style="display:none;"></div>
    </div>`;
cardsWrap.appendChild(card);
}
//----------------------------------- card -----------------------------------------------
function initCards(){
    cardsWrap.innerHTML = "";
    symbols.forEach(createCard);
}
// ---------------------------------  Prices ---------------------------------------------
async function fetchPrices(){
// -------------------------------under testing ------------------------------------------
    try{
    setApiStatus("Updating is underway...", "gold");
    const symbolsParam = encodeURIComponent(JSON.stringify(symbols));
    const url = `${API_BASE}?symbols=${symbolsParam}`;
    const res = await fetch(url, { cache: "no-store" });
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json(); // { symbol: "BTCUSDT", price: "xxxxx.xx" }
// --------------------------------- connected -------------------------------------------
    const now = new Date();
    updateTime(now);
    setApiStatus("Connected", "green");
//---------------------------------- update ----------------------------------------------
    for(const item of data){
        const symbol = item.symbol;
        const price = Number(item.price);
        updateCard(symbol, price);
    }
}catch(err){
//-------------------------------------- not connected ------------------------------------
    console.error(err);
    setApiStatus("Interruption/error", "red");
}
}
function setApiStatus(text, tone){
apiStatusEl.innerHTML = `Status: <span class="badge ${tone}">${text}</span>`;
}
//----------------------------------- time and date ----------------------------------------
function updateTime(date){
    const formatted = new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "medium",
    }).format(date);
        lastUpdatedEl.textContent = formatted;
}
//---------------------------------- clacuate price ----------------------------------------
function formatNumber(n){
  if (n >= 1000) return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n);
  if (n >= 1)    return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(n);
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 8 }).format(n);
}

function updateCard(symbol, price){
    const priceEl = document.getElementById(`price-${symbol}`);
    const deltaEl = document.getElementById(`delta-${symbol}`);
if(!priceEl) return;
const prev = lastPrices.get(symbol);
lastPrices.set(symbol, price);
priceEl.textContent = `${formatNumber(price)} USDT`;  
// ---------------------------------------- up/down ----------------------------------------
    if(prev !== undefined && !Number.isNaN(prev)){
        const diff = price - prev;
        const pct = prev === 0 ? 0 : (diff / prev) * 100;
        deltaEl.style.display = "inline-flex";
        deltaEl.classList.toggle("up", diff > 0);
        deltaEl.classList.toggle("down", diff < 0);
//------------------------------------ Simple approximation (+/-)---------------------------
    const sign = diff > 0 ? "+" : "";
    deltaEl.textContent = `${sign}${diff.toFixed(3)}  (${sign}${pct.toFixed(3)}%)`;
}else{
    deltaEl.style.display = "none";
}
}
function startAutoRefresh(ms){
    if(intervalId) clearInterval(intervalId);
    intervalId = setInterval(fetchPrices, ms);
}
updateBotom.addEventListener("click", fetchPrices);
intervalSelect.addEventListener("change", (e)=>{
    const ms = Number(e.target.value) || 10000;
    startAutoRefresh(ms);
});
initCards();
fetchPrices();       
startAutoRefresh(5000);   
// -------------------------------------- End ---------------------------------------------------     
