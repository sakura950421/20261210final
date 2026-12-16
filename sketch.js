const MP = globalThis.MP; // 使用老師原版遠端模組。
import { QUESTION_BANK } from "./questions.js"; // 匯入七座島的題庫。
import * as THREE from "three"; // 載入三維函式庫。
import { createScene } from "./scene.js"; // 載入場景模組。

// ==================================================
// 01. 基本設定
// ==================================================

const SAVE_KEY = "cat_time_island_book_v1";
const DAY_SECONDS = 300;
const SPEED = 6;
const PRICES = {hair:6, clothes:7, bag:5, pet:12}; // 21件商品共146點。
const TAU = Math.PI * 2;

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rad = v => v * Math.PI / 180;
const random = (a, b) => a + Math.random() * (b - a);
const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

const COLORS = {
  grass: 0xa9d77b,
  grass2: 0x8ec76b,
  grass3: 0xc3e59a,
  rock: 0x798f9e,
  soil: 0xb89872,
  wood: 0xa67c52,
  cream: 0xffedcf,
  roof: 0xd28b72,
  water: 0x82cddd,
  skin: 0xffd8b4,
  hair: 0x745342,
  white: 0xfffcf1,
  pink: 0xf1b7c2,
  blue: 0x8cc9e7
};

// ==================================================
// 02. 歷史資料與題庫
// answer 從 0 開始計算
// ==================================================

const eras = [
  {
    name: "史前與原住民族",
    year: "1624年以前",
    shop: "部落家屋",
    npc: "部落工藝師",
    grass: 0xa9d77b,
    hint: "在沒有文字紀錄的年代，人們留下石器、陶器與生活遺跡，這些都是理解早期生活的重要線索。",
    question: "研究臺灣史前文化時，哪一種資料特別重要？",
    options: ["現代報紙", "考古遺物", "電視新聞", "火車時刻表"],
    answer: 1,
    explanation: "考古遺物能幫助我們了解沒有文字紀錄的史前生活。原住民族的歷史也持續至今。",
    sights: [
      ["傳統家屋", "臺灣原住民族各族群依環境與文化發展不同的家屋形式。"],
      ["石器工坊", "史前居民使用石器進行狩獵、農耕與日常工作。"],
      ["陶器", "陶器是研究史前生活及文化交流的重要考古資料。"],
      ["小米田", "小米在部分原住民族的飲食、祭儀與文化中具有重要地位。"],
      ["木舟", "舟船是沿海居民交通、漁撈與交流的工具。"],
      ["部落廣場", "公共空間是族人聚會及文化活動的重要場所。"],
      ["森林", "自然環境與原住民族的生活、知識及文化密切相關。"]
    ]
  },
  {
    name: "荷西時期",
    year: "1624－1662",
    shop: "港口貿易商館",
    npc: "港口商人",
    grass: 0xb6d88d,
    hint: "十七世紀，歐洲勢力來到臺灣。荷蘭人在南部建立據點，西班牙人曾在北部建立據點。",
    question: "熱蘭遮城主要由哪個歐洲勢力建立？",
    options: ["英國", "葡萄牙", "荷蘭", "法國"],
    answer: 2,
    explanation: "荷蘭東印度公司在大員建立熱蘭遮城，作為統治及貿易據點。",
    sights: [
      ["熱蘭遮城", "荷蘭人在大員建立的重要城堡。"],
      ["港口", "臺灣在十七世紀的東亞海上貿易中具有重要地位。"],
      ["貿易貨箱", "當時貿易商品包含鹿皮、糖等物產。"],
      ["商船", "海上航運連結臺灣、日本、中國及東南亞。"],
      ["紅磚城牆", "城堡具有防禦、行政與貿易管理等功能。"],
      ["瞭望塔", "城堡的防禦設施可用來觀察周圍環境。"],
      ["甘蔗田", "糖是荷治時期重要的貿易商品之一。"]
    ]
  },
  {
    name: "明鄭時期",
    year: "1662－1683",
    shop: "府城書院",
    npc: "府城書生",
    grass: 0xb4d78a,
    hint: "十七世紀中葉，一支由鄭氏領導的軍隊渡海來臺，建立政權，並發展屯田與文教。",
    question: "1662年結束荷蘭在臺主要統治的是誰？",
    options: ["鄭成功", "施琅", "劉銘傳", "沈葆楨"],
    answer: 0,
    explanation: "鄭成功於1661年率軍來臺，1662年荷蘭方面投降。",
    sights: [
      ["孔廟", "臺南孔廟始建於明鄭時期，是文教發展的重要象徵。"],
      ["書院", "明鄭政權重視儒學教育。"],
      ["屯田", "軍隊屯田有助於糧食供應及土地開墾。"],
      ["古井", "水源對早期聚落的發展十分重要。"],
      ["軍營", "明鄭政權具有鮮明的軍事背景。"],
      ["市集", "聚落發展帶動物資交換與商業活動。"],
      ["府城城門", "此處為象徵府城發展的遊戲化場景，非當年城門的精確復原。"]
    ]
  },
  {
    name: "清領時期",
    year: "1683－1895",
    shop: "大稻埕茶行",
    npc: "茶行掌櫃",
    grass: 0xaed58d,
    hint: "十九世紀開港通商後，臺灣北部的茶葉透過港口出口海外，帶動商業發展。",
    question: "清領後期大稻埕重要的出口商品之一是什麼？",
    options: ["電腦", "汽車", "石油", "茶葉"],
    answer: 3,
    explanation: "開港通商後，茶葉出口帶動大稻埕的商業繁榮。",
    sights: [
      ["茶行", "大稻埕因茶葉貿易而繁榮。"],
      ["茶園", "臺灣北部茶業在十九世紀逐漸發展。"],
      ["傳統街屋", "街屋結合居住、商業及倉儲功能。"],
      ["廟宇", "廟宇是地方信仰與社會活動的重要中心。"],
      ["碼頭", "開港通商促進臺灣與海外的貿易。"],
      ["茶葉木箱", "茶葉經加工、包裝後運往海外。"],
      ["農田", "農業是清領時期臺灣的重要經濟活動。"]
    ]
  },
  {
    name: "日治時期",
    year: "1895－1945",
    shop: "木造火車站",
    npc: "車站站務員",
    grass: 0xb8dca0,
    hint: "日治時期發展鐵路、公路及公共設施，縱貫鐵路的全線通車是交通史的重要事件。",
    question: "臺灣縱貫鐵路於哪一年全線通車？",
    options: ["1895年", "1908年", "1945年", "1987年"],
    answer: 1,
    explanation: "臺灣縱貫鐵路於1908年全線通車，促進南北交通與物資運輸。",
    sights: [
      ["木造車站", "鐵路是日治時期重要的交通建設。"],
      ["鐵軌", "1908年縱貫鐵路全線通車。"],
      ["小火車", "鐵路促進人員及物資運輸。"],
      ["學校", "日治時期建立近代學校制度，但教育存在差別待遇。"],
      ["糖廠", "製糖業是當時重要的產業。"],
      ["郵局", "近代郵政制度促進資訊交流。"],
      ["日式宿舍", "木造宿舍反映當時部分建築與生活特色。"]
    ]
  },
  {
    name: "戰後臺灣",
    year: "1945－1987",
    shop: "復古柑仔店",
    npc: "地方居民",
    grass: 0xb1d792,
    hint: "戰後初期，社會與政治矛盾逐漸累積，1947年發生重大事件，之後臺灣也經歷長期戒嚴。",
    question: "二二八事件發生於哪一年？",
    options: ["1945年", "1946年", "1947年", "1987年"],
    answer: 2,
    explanation: "二二八事件發生於1947年，對臺灣社會及政治發展造成深遠影響。",
    sights: [
      ["柑仔店", "傳統雜貨店是許多地方居民日常購物的場所。"],
      ["老電視", "電視逐漸進入家庭，改變娛樂與資訊傳播方式。"],
      ["眷村", "戰後部分來臺軍人及家屬居住於眷村。"],
      ["紀念廣場", "透過歷史記憶理解二二八事件及人權的重要性。"],
      ["工廠", "戰後臺灣逐步發展出口導向工業。"],
      ["老公車", "公共交通隨城市及人口發展而改變。"],
      ["報社", "戒嚴時期言論及出版自由受到限制。"]
    ]
  },
  {
    name: "民主化與現代臺灣",
    year: "1987年至今",
    shop: "城市生活館",
    npc: "城市導覽員",
    grass: 0xa8d78e,
    hint: "1987年解除戒嚴後，臺灣民主制度持續發展，人民逐漸取得直接選舉總統的權利。",
    question: "臺灣首次總統直接民選是哪一年？",
    options: ["1987年", "1990年", "1992年", "1996年"],
    answer: 3,
    explanation: "1996年臺灣首次舉行總統直接民選。",
    sights: [
      ["城市高樓", "現代都市呈現經濟與建築技術的發展。"],
      ["捷運站", "大眾運輸改變城市生活及通勤方式。"],
      ["投票所", "選舉是民主制度中重要的公民參與方式。"],
      ["科技園區", "半導體及資訊科技是現代臺灣的重要產業。"],
      ["城市公園", "都市綠地提供休憩與公共活動空間。"],
      ["便利商店", "便利商店是現代臺灣常見的生活設施。"],
      ["公共圖書館", "公共圖書館提供閱讀、資訊與終身學習資源。"]
    ]
  }
];

// ==================================================
// 03. 商店商品：21種，每種2點
// ==================================================

const products = [
  [0, "hair", "自然束髮", "tied"],
  [0, "clothes", "奶茶色上衣", 0xd5b38b],
  [0, "bag", "編織背包", 0xc49b68],

  [1, "hair", "栗色短髮", "chestnut"],
  [1, "clothes", "海鹽藍上衣", 0x91c9e4],
  [1, "pet", "薰衣草星星貓", 0xbba4e8],

  [2, "hair", "俏皮馬尾", "ponytail"],
  [2, "clothes", "抹茶色上衣", 0xa6c78d],
  [2, "bag", "竹編背包", 0xc8b37b],

  [3, "hair", "雙辮子", "braids"],
  [3, "clothes", "杏仁色上衣", 0xe5d3ae],
  [3, "bag", "森林背包", 0x83b49a],

  [4, "hair", "柔順中長髮", "medium"],
  [4, "clothes", "霧藍色上衣", 0x9eafca],
  [4, "bag", "復古書包", 0xb77c59],

  [5, "hair", "丸子頭", "bun"],
  [5, "clothes", "草莓牛奶上衣", 0xefb5c3],
  [5, "pet", "薄荷星星貓", 0x9edcc5],

  [6, "clothes", "蜂蜜奶油上衣", 0xffdf91],
  [6, "bag", "雲朵背包", 0xf8f5e7],
  [6, "pet", "櫻花星星貓", 0xf3b6d1]
].map((a, id) => ({
  id,
  island: a[0],
  type: a[1],
  name: a[2],
  value: a[3],
  price: PRICES[a[1]] // 依商品分類定價。
}));

// ==================================================
// 04. 遊戲狀態
// ==================================================

let profile = {
  name: "",
  hair: "short",
  bottom: "shorts",
  clothes: COLORS.white,
  bag: null,
  pet: null
};

let currentIsland = 0;
let points = 0;
let owned = new Set();
let captured = new Set();
let rewarded = new Set(); // 完成五題的島嶼。
let earnedQuestions = new Set(); // 每題首次答對才發點。
let visited = new Set();
let discovered = new Set();
let savedQuestions = new Set();
let wrongQuestions = new Set();
let quizStatus = Array(7).fill("未作答");

let started = false;
let activeModal = null;
let gameTime = 480;
let automaticTime = true;
let overview = false;

let viewSize = 35;
let cameraYaw = 42;
let cameraAngle = 45;

let target = null;
let transition = null;
let portalCooldown = 0;
let quizInside = false;
let confetti = [];
let toastTimer;
let quizToken = 0;

let player, pet;
let nearAction = null;
let selectedCategory = "hair";
let selectedItem = null;
let wardrobeMode = "bag";

const keys = new Set();

// 不規則群島排列
const islandPositions = [
  [-48, 0, 24],
  [0, 0, 38],
  [49, 0, 12],
  [-37, 0, -30],
  [15, 0, -13],
  [62, 0, -43],
  [-6, 0, -70]
];

const islands = [];

// ==================================================
// 05. 建立所有介面
// ==================================================

document.body.innerHTML = `
<div id="world"></div>
<div id="hud"></div>

<div id="info" class="floating">
  <!-- 步驟一：建立可收合的資訊標題與操作按鈕。 -->
  <div class="infoHeading"><h3>🐾 貓咪時光島</h3><button id="infoToggle" type="button" aria-expanded="true" aria-controls="infoBody" aria-label="收合個人資訊" title="收合個人資訊">‹</button></div>
  <div id="infoBody">
  <div id="playerInfo"></div>
  <hr style="border:0;border-top:1px dashed #d8cbb5">
  <div id="progressInfo"></div>
  <button id="bagBtn">🎒 背包</button>
  <button id="timelineBtn">📖 歷史時間軸</button>
  <button id="overviewBtn">群島視野</button>
  <button id="resetCamera">重置視角</button>
  <button id="saveBtn">儲存進度</button>
  <button id="helpBtn">操作說明</button>
  <!-- 遊戲內聲音設定：與開場共用同一組音量。 -->
  <details id="gameSoundSettings"><summary>⚙ 聲音設定</summary>
    <fieldset class="soundSettings"><legend>音量</legend>
      <label for="gameMusicVolume">背景音樂 <output id="gameMusicValue">70%</output></label><input id="gameMusicVolume" type="range" min="0" max="100" value="70">
      <label for="gameEffectsVolume">遊戲音效 <output id="gameEffectsValue">80%</output></label><input id="gameEffectsVolume" type="range" min="0" max="100" value="80">
    </fieldset>
  </details>
  </div>
</div>

<div id="clock" class="floating">
  <div id="clockTime">08:00 ▾</div>
  <small id="clockPhase"></small>
  <div id="clockDetail">
    <input id="timeSlider" type="range" min="0" max="1439">
    <button data-time="330">🌅 黎明</button>
    <button data-time="720">☀ 白天</button>
    <button data-time="1080">🌇 黃昏</button>
    <button data-time="1320">☾ 夜晚</button>
    <button id="autoTime">自動循環</button>
  </div>
</div>

<div id="controls" class="floating">
  WASD／方向鍵：移動　 E：互動<br>
  左鍵拖曳：旋轉　滑鼠上下：俯角　滾輪：縮放
</div>

<div id="nearby"></div>
<div id="toast"></div>
<div id="flash"></div>

<div id="opening">
  <div id="book" class="book">
    <div class="pages">
      <div class="page leftPage">
        <h2>旅行者的紀錄</h2>
        <p>在書上留下你的名字，開啟一段穿越時間的旅程。</p>
        <label>旅行者姓名</label>
        <p><input id="nameInput" maxlength="12"
                  placeholder="請寫下你的名字"></p>

        <label>髮型</label>
        <p>
          <select id="hairInput">
            <option value="short">短髮</option>
            <option value="long">長髮</option>
          </select>
        </p>

        <label>下半身服裝</label>
        <p>
          <select id="bottomInput">
            <option value="shorts">白色短褲</option>
            <option value="skirt">白色裙子</option>
          </select>
        </p>

        <!-- 聲音設定：兩種聲音獨立開關。 -->
        <fieldset class="soundSettings"><legend>聲音設定</legend><label for="musicVolume">背景音樂 <output id="musicValue">70%</output></label><input id="musicVolume" type="range" min="0" max="100" value="70"><label for="effectsVolume">遊戲音效 <output id="effectsValue">80%</output></label><input id="effectsVolume" type="range" min="0" max="100" value="80"></fieldset>
        <p id="joinNotice" role="alert" aria-live="polite" style="color:#a34343;min-height:1.2em;font-size:13px"></p>
        <button id="startBtn">確認，開啟旅程</button>
        <button id="continueBtn" style="display:none">繼續上次旅程</button>
      </div>

      <div class="page rightPage">
        <h3>旅行者的模樣</h3>
        <div id="startPreview" class="preview"></div>
        <p><small>拖曳角色即可旋轉觀看</small></p>
      </div>
    </div>

    <div id="cover" class="cover">
      <div class="bookDecoration">🐾</div>
      <h1>貓咪時光島</h1>
      <p>穿越七個時代，尋找散落的歷史記憶</p>
      <button id="openBook">翻開歷史之書</button>
    </div>
    <div class="bookLight"></div>
  </div>
</div>

<div id="helpModal" class="modal">
  <div class="panel">
    <button class="close" data-close="helpModal">×</button>
    <h2>🐈 歡迎來到貓咪時光島</h2>
    <div class="note">
      使用 WASD 或方向鍵移動，也可以點擊地面。<br>
      靠近貓咪、NPC、景物或商店時，按 E 或點擊互動。
    </div>
    <div class="note">
      紅色傳送門通往過去，藍色傳送門通往未來。
      走到發光區域即可傳送，不必另外按鍵。
    </div>
    <div class="note">
      每座島有3隻野生貓咪及1道歷史題目。
      捕捉貓咪獲得1點，首次答對獲得3點。
      每件造型依分類定價，答對新題可獲1點。
    </div>
    <div class="note">
      走近特色景物即可閱讀歷史介紹。
      背包內可以查看圖鑑、集點卡、收藏題目及錯題本。
    </div>
    <button data-close="helpModal">開始探索</button>
    <button data-close="helpModal">略過教學</button>
  </div>
</div>

<div id="quizModal" class="modal">
  <div class="panel">
    <button class="close" data-close="quizModal">×</button>
    <h2>歷史小考驗</h2>
    <div id="quizContent"></div>
  </div>
</div>

<div id="npcModal" class="modal">
  <div class="panel">
    <button class="close" data-close="npcModal">×</button>
    <h2 id="npcTitle"></h2>
    <p id="npcText" class="note"></p>
    <button data-close="npcModal">謝謝你的提示</button>
  </div>
</div>

<div id="sightModal" class="modal">
  <div class="panel">
    <button class="close" data-close="sightModal">×</button>
    <h2 id="sightTitle"></h2>
    <p id="sightText" class="note"></p>
    <button data-close="sightModal">收進歷史圖鑑</button>
  </div>
</div>

<!-- 商店與背包共用雙頁書本，保留原有 ID 供事件處理使用 -->
<div id="wardrobeModal" class="modal">
  <div class="panel wardrobe-book">
    <button class="close" data-close="wardrobeModal" aria-label="關閉">×</button>
    <div class="book-spread">
      <!-- 左頁：點數與可捲動商品清單 -->
      <section class="shop-page shop-left">
        <h2 id="wardrobeTitle">旅行者背包</h2>
        <p id="wardrobePoints"></p>
        <div id="itemList"></div>
        <small class="page-number">— 01 —</small>
      </section>
      <!-- 右頁：角色預覽與固定購買按鈕 -->
      <section class="shop-page shop-right">
        <h3>旅行者的衣櫃</h3>
        <div id="wardrobePreview" class="preview"></div>
        <small>拖曳角色即可旋轉觀看</small>
        <p id="selectedName"></p>
        <button id="equipBtn" disabled>請選擇商品</button>
        <small class="page-number">— 02 —</small>
      </section>
    </div>
    <!-- 側邊書籤：四種商品分類與四種學習紀錄 -->
    <nav class="book-tabs" aria-label="旅行手冊分類">
      <button data-tab="hair">髮型</button>
      <button data-tab="clothes">衣服</button>
      <button data-tab="bag">背包</button>
      <button data-tab="pet">寵物</button>
      <button id="stampBtn">集點卡</button>
      <button id="notesBtn">歷史圖鑑</button>
      <button id="questionsBtn">收藏題目</button>
      <button id="wrongBtn">錯題本</button>
    </nav>
  </div>
</div>

<div id="recordModal" class="modal">
  <div class="panel">
    <button class="close" data-close="recordModal">×</button>
    <h2 id="recordTitle"></h2>
    <div id="recordContent"></div>
  </div>
</div>

<div id="timelineModal" class="modal">
  <div class="panel">
    <button class="close" data-close="timelineModal">×</button>
    <h2>歷史之書・目錄</h2>
    <div id="timelineContent"></div>
  </div>
</div>
`;

// 聲音設定步驟一：建立獨立播放器，完整循環音檔。
const backgroundMusic = new Audio("./2_23 AM _ しゃろう.mp3");
backgroundMusic.loop = true;
const SOUND_KEY = "cat_time_island_sound_v1";
let soundSettings = {music:70,effects:80};
// 讀取舊版開關或新版音量，限制於 0 至 100。
const volumeValue = (v, fallback) => typeof v === "boolean" ? (v ? fallback : 0) : typeof v === "number" && Number.isFinite(v) ? Math.max(0,Math.min(100,v)) : fallback;
try { const saved=JSON.parse(localStorage.getItem(SOUND_KEY)||"null"); if(saved) soundSettings={music:volumeValue(saved.music,70),effects:volumeValue(saved.effects,80)}; } catch(error){console.warn(error);}
// 同步開場及遊戲內的四個滑桿，避免兩處設定不一致。
const volumeControls = [["music","music"],["effects","effects"],["gameMusic","music"],["gameEffects","effects"]];
function renderVolumes(){
  for(const [id,key] of volumeControls){ $(id+"Volume").value=soundSettings[key]; $(id+"Value").textContent=soundSettings[key]+"%"; }
  backgroundMusic.volume=soundSettings.music/100;
}
renderVolumes();
// 音量為零時暫停，恢復音量時繼續播放。
function applyMusic(){backgroundMusic.volume=soundSettings.music/100;if(!soundSettings.music){backgroundMusic.pause();return;}if(backgroundMusic.paused)backgroundMusic.play().catch(()=>{});}
// 任一滑桿變動時即時更新、同步顯示及儲存。
for(const [id,key] of volumeControls){
  $(id+"Volume").addEventListener("input",event=>{
    soundSettings[key]=Number(event.target.value); renderVolumes();
    try{localStorage.setItem(SOUND_KEY,JSON.stringify(soundSettings));}catch(error){console.warn(error);}
    applyMusic();
  });
}
// 步驟五：首次操作後播放，不因換島而重新播放。
document.addEventListener("click",applyMusic);
document.addEventListener("keydown",applyMusic);

// ==================================================
// 06. Three.js 場景
// ==================================================

const {scene, renderer, camera, cameraFocus, hemi, sun, waterMaterial, water} = createScene(COLORS.water); // 初始化三維場景。

// ==================================================
// 07. 基本3D造型工具
// ==================================================

// 建立網格、材質與位置。
function mesh(parent, geometry, color, x, y, z, extra = {}) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85,
    ...extra
  });

  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// 使用立方體建立物件。
function box(g, w, h, d, c, x, y, z) {
  return mesh(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
}

// 建立球體並調整比例。
function ball(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = mesh(
    g,
    new THREE.SphereGeometry(r, 16, 12),
    c, x, y, z
  );
  m.scale.set(sx, sy, sz);
  return m;
}

// 建立膠囊體。
function capsule(g, r, length, c, x, y, z) {
  return mesh(
    g,
    new THREE.CapsuleGeometry(r, length, 5, 12),
    c, x, y, z
  );
}

// 建立圓錐體。
function cone(g, r, h, c, x, y, z, sides = 8) {
  return mesh(
    g,
    new THREE.ConeGeometry(r, h, sides),
    c, x, y, z
  );
}

// 建立圓柱體。
function cylinder(g, r1, r2, h, c, x, y, z, sides = 12) {
  return mesh(
    g,
    new THREE.CylinderGeometry(r1, r2, h, sides),
    c, x, y, z
  );
}

// 建立可共同移動的物件群組。
function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}

// 釋放模型資源。
function dispose(g) {
  if (!g) return;
  g.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      if (Array.isArray(o.material)) {
        o.material.forEach(m => m.dispose());
      } else {
        o.material.dispose();
      }
    }
  });
  g.removeFromParent();
}

// ==================================================
// 08. 圓潤大頭公仔
// ==================================================

// 組合頭部、身體、四肢及配件。
function makeChibi(data) {
  const g = new THREE.Group();

  const skin = COLORS.skin;
  const hairColor = data.hair === "chestnut"
    ? 0xa47753 : COLORS.hair;

  // 頭部
  ball(g, 0.43, skin, 0, 1.35, 0, 1, 1.02, 0.94);

  // 頭頂髮帽
  const cap = mesh(
    g,
    new THREE.SphereGeometry(
      0.447, 20, 14, 0, TAU, 0, Math.PI * 0.59
    ),
    hairColor, 0, 1.39, -0.025
  );

  cap.scale.set(1.04, 1, 1.03);

  // 後腦勺髮型
  ball(g, 0.35, hairColor,
       0, 1.34, -0.19, 1.08, 1.12, 0.75);

  // 自然分束瀏海
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.13;
    const strand = ball(
      g, 0.15, hairColor,
      x, 1.61 - Math.abs(i - 2) * 0.025, 0.29,
      0.85, 1.12, 0.6
    );
    strand.rotation.z = -0.25 + i * 0.1;
  }

  // 長髮：沿著背部形成整體髮片
  if (data.hair === "long" || data.hair === "medium") {
    const length = data.hair === "long" ? 0.58 : 0.32;

    ball(
      g, 0.39, hairColor,
      0, 1.16 - length * 0.25, -0.25,
      1.05, 0.95 + length, 0.48
    );

    for (const side of [-1, 1]) {
      const strand = capsule(
        g, 0.105, length,
        hairColor,
        side * 0.33,
        1.21 - length * 0.27,
        -0.09
      );
      strand.rotation.z = side * 0.10;
    }
  }

  if (data.hair === "ponytail" || data.hair === "tied") {
    ball(g, 0.14, COLORS.pink, 0, 1.47, -0.38);
    const tail = capsule(
      g, 0.15,
      data.hair === "ponytail" ? 0.48 : 0.22,
      hairColor, 0, 1.2, -0.47
    );
    tail.rotation.x = -0.25;
  }

  if (data.hair === "bun") {
    ball(g, 0.22, hairColor, 0, 1.82, -0.1);
  }

  if (data.hair === "braids") {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        ball(g, 0.105, hairColor,
          side * (0.34 + i * 0.008),
          1.25 - i * 0.10, -0.08);
      }
      ball(g, 0.09, COLORS.pink,
        side * 0.38, 0.78, -0.08);
    }
  }

  // 耳朵
  for (const side of [-1, 1]) {
    ball(g, 0.095, skin, side * 0.42, 1.32, 0);
  }

  // 五官
  for (const side of [-1, 1]) {
    ball(g, 0.038, 0x493c35,
      side * 0.145, 1.35, 0.382,
      0.85, 1.2, 0.6);

    ball(g, 0.048, 0xf1b29d,
      side * 0.23, 1.24, 0.34,
      1, 0.55, 0.3);
  }

  ball(g, 0.023, 0xd69d87, 0, 1.22, 0.407);

  // 身體
  capsule(g, 0.235, 0.26, data.clothes, 0, 0.81, 0);

  if (data.bottom === "skirt") {
    cylinder(g, 0.22, 0.34, 0.28,
      COLORS.white, 0, 0.48, 0, 16);
  } else {
    ball(g, 0.18, COLORS.white, -0.12, 0.48, 0, 0.9, 1, 1);
    ball(g, 0.18, COLORS.white, 0.12, 0.48, 0, 0.9, 1, 1);
  }

  const arms = [];
  const legs = [];

  for (const side of [-1, 1]) {
    const arm = group(g, side * 0.25, 0.95, 0);

    capsule(arm, 0.095, 0.16,
      data.clothes, 0, -0.10, 0);

    ball(arm, 0.09, skin, 0, -0.25, 0);
    arms.push(arm);

    const leg = group(g, side * 0.12, 0.43, 0);

    capsule(leg, 0.09, 0.15,
      skin, 0, -0.12, 0);

    ball(leg, 0.115, 0xb69b7d,
      0, -0.31, 0.035, 0.9, 0.7, 1.3);

    legs.push(leg);
  }

  if (data.bag !== null) {
    ball(g, 0.26, data.bag,
      0, 0.83, -0.25, 1, 1.2, 0.65);

    box(g, 0.28, 0.16, 0.09,
      0xffe4af, 0, 0.75, -0.42);
  }

  // 公仔衣領、袖口、鞋底與眼睛高光；保留原骨架。
  for(const side of [-1,1]){ball(g,.012,0xfff9ee,side*.145-.008,1.363,.405);const collar=box(g,.13,.045,.035,0xfff5df,side*.065,1.02,.17);collar.rotation.z=side*.35;}
  for(const arm of arms)cylinder(arm,.096,.096,.035,0xfff5df,0,-.18,0,10);
  for(const leg of legs)ball(leg,.105,0x8d7866,0,-.365,.035,.9,.22,1.25);
  if(data.bag!==null)for(const side of [-1,1])box(g,.045,.32,.035,data.bag,side*.15,.84,.19);

  g.userData.arms = arms;
  g.userData.legs = legs;

  return g;
}

// 依移動狀態更新四肢擺動。
function walkAnimation(g, t, moving) {
  if (!g) return;

  const a = moving ? Math.sin(t * 10) * 0.55 : 0;

  g.userData.arms?.forEach((m, i) => {
    m.rotation.x = lerp(
      m.rotation.x, a * (i ? 1 : -1), 0.25
    );
  });

  g.userData.legs?.forEach((m, i) => {
    m.rotation.x = lerp(
      m.rotation.x, a * (i ? -1 : 1), 0.25
    );
  });
}

// ==================================================
// 09. 貓咪
// ==================================================

// 組合貓咪模型。
function makeCat(color, special = false) {
  const g = new THREE.Group();

  ball(g, 0.23, color,
    0, 0.32, 0, 0.85, 0.9, 1.4);

  ball(g, 0.22, color,
    0, 0.48, 0.27, 1, 0.92, 0.9);

  for (const side of [-1, 1]) {
    const ear = cone(
      g, 0.115, 0.23,
      color, side * 0.14, 0.68, 0.25, 4
    );
    ear.rotation.y = Math.PI / 4;

    ball(g, 0.026, 0x443e37,
      side * 0.08, 0.48, 0.46);

    ball(g, 0.05, 0xf1c4b5,
      side * 0.14, 0.42, 0.43,
      0.8, 0.5, 0.4);
  }

  ball(g, 0.026, 0xe49a9d, 0, 0.43, 0.48);

  // 貓耳內側、眼睛高光及小鬍鬚。
  for(const side of [-1,1]){const inner=cone(g,.058,.13,0xe8b2a4,side*.14,.67,.305,4);inner.rotation.y=Math.PI/4;ball(g,.009,0xfff7e7,side*.08-.006,.49,.484);for(let j=0;j<2;j++){const whisker=box(g,.10,.008,.008,0x8d796c,side*.19,.425+j*.025,.447);whisker.rotation.z=side*(j-.5)*.22;}}

  const legs = [];

  for (const x of [-0.12, 0.12]) {
    for (const z of [-0.19, 0.19]) {
      const leg = group(g, x, 0.23, z);
      capsule(leg, 0.065, 0.12,
        color, 0, -0.10, 0);
      legs.push(leg);
    }
  }

  const tail = capsule(g, 0.065, 0.34,
    color, 0, 0.44, -0.34);

  tail.rotation.x = -0.6;

  if (special) {
    const star = mesh(
      g, new THREE.OctahedronGeometry(0.105),
      0xffe08c, 0, 0.87, 0,
      { emissive: 0xffce65, emissiveIntensity: 0.6 }
    );
    g.userData.star = star;
  }

  g.userData.legs = legs;
  g.userData.tail = tail;

  return g;
}

// 更新貓咪動畫。
function animateCat(cat, t, moving) {
  cat.userData.legs.forEach((leg, i) => {
    leg.rotation.x = moving
      ? Math.sin(t * 11 + i * Math.PI) * 0.5
      : 0;
  });

  cat.userData.tail.rotation.z = Math.sin(t * 2) * 0.3;

  if (cat.userData.star) {
    cat.userData.star.rotation.y = t;
  }
}

// ==================================================
// 10. 地形與浮空島
// ==================================================

// 計算地面高度。
function terrainHeight(x, z) {
  return Math.sin(x * 0.15) *
         Math.cos(z * 0.13) * 0.20;
}

// 計算島嶼邊界半徑。
function islandRadius(angle, seed) {
  return 21.5
    + Math.sin(angle * 3 + seed) * 1.6
    + Math.cos(angle * 5 - seed) * 0.8;
}

// 判斷座標是否位於島內。
function insideIsland(x, z, seed, margin = 0.7) {
  const angle = Math.atan2(z, x);
  return Math.hypot(x, z) <
    islandRadius(angle, seed) - margin;
}

// 建立島嶼地形與岩層。
function makeTerrain(island) {
  const g = island.group;
  const seed = island.index;
  // 舊版七島自然色盤，僅改變材質與景觀外觀。
  const palette = [
    [0x79b85b,0x9bd46c,0xb38d61,0x778e85], [0x9cc879,0xc6d995,0xc4a47a,0x9b8d83],
    [0x86b96d,0xb4d38a,0xb98d69,0x8a8c79], [0x8eb76c,0xb7ce82,0xb88d6c,0x948477],
    [0xa0c88b,0xc6dfa5,0xb5a08b,0x8998a0], [0x94b879,0xc4d09a,0xb29b79,0x9b9486],
    [0x79c58e,0xb2dfa8,0xb5a18c,0x8d9faa]
  ][seed];
  const shape = new THREE.Shape();

  for (let i = 0; i <= 80; i++) {
    const a = i / 80 * TAU;
    const r = islandRadius(a, seed);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  }

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 1.4,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.25,
    bevelThickness: 0.25
  });

  const ground = new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({
      color: palette[0], roughness: 1
    }),
    new THREE.MeshStandardMaterial({
      color: palette[2], roughness: 1
    })
  ]);

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.4;
  ground.receiveShadow = true;
  g.add(ground);

  // 下方岩壁
  const vertices = [];
  const indices = [];
  const rings = 4;
  const count = 40;

  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < count; i++) {
      const a = i / count * TAU;
      const r = islandRadius(a, seed) *
        [0.97, 0.87, 0.58, 0.12][j];

      vertices.push(
        Math.cos(a) * r,
        [-1.2, -3.5, -6.5, -9.8][j]
          + Math.sin(i * 2.3 + j) * 0.45,
        Math.sin(a) * r
      );
    }
  }

  for (let j = 0; j < rings - 1; j++) {
    for (let i = 0; i < count; i++) {
      const a = j * count + i;
      const b = j * count + (i + 1) % count;
      const c = a + count;
      const d = b + count;

      indices.push(a, c, b, b, c, d);
    }
  }

  const rockGeo = new THREE.BufferGeometry();

  rockGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  rockGeo.setIndex(indices);
  rockGeo.computeVertexNormals();
  // 依岩壁高度及切面建立自然色階，不改變地形。
  const rockColors=[];for(let j=0;j<rings;j++)for(let i=0;i<count;i++){const c=new THREE.Color(palette[3]);c.lerp(new THREE.Color(palette[2]),[.62,.30,.08,0][j]);c.multiplyScalar([1,.89,.75,.61][j]*(.95+.05*Math.sin(i*2.3)));rockColors.push(c.r,c.g,c.b);}rockGeo.setAttribute("color",new THREE.Float32BufferAttribute(rockColors,3));

  mesh(g, rockGeo, 0xffffff, 0, 0, 0, {
    vertexColors:true,
    flatShading: true,
    side: THREE.DoubleSide
  });

  // 草坡及小丘
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU + seed;
    const hill = mesh(g, new THREE.IcosahedronGeometry(random(1.2, 2.3), 1),
      palette[i % 2], Math.cos(a)*19, -0.65, Math.sin(a)*19, {flatShading:true});
    hill.scale.set(1.3,0.65,1.2);
  }

  makeWaterfall(island);
}

// 建立瀑布景物。
function makeWaterfall(island) {
  const a = 0.7 + island.index * 0.6;
  const r = islandRadius(a, island.index) - 0.2;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;

  const g = group(island.group, x, 0, z);
  g.rotation.y = Math.PI / 2 - a;

  const stream = box(g, 1.25, 11.5, 0.32,
    0xa8e5f6, 0, -5.6, 0.15);

  stream.material.transparent = true;
  stream.material.opacity = 0.8;

  const drops = [];

  for (let i = 0; i < 12; i++) {
    const d = ball(g, random(0.07, 0.14),
      0xe6fbff, random(-0.5, 0.5),
      random(-11, 0), 0.38,
      0.7, 2.5, 0.6);

    drops.push(d);
  }

  island.waterfalls.push(...drops);

  ball(island.group, 1.8, 0x8cd8e9,
    x * 0.92, 0.06, z * 0.92,
    1, 0.06, 0.8);
}

// ==================================================
// 11. 植物與景觀
// ==================================================

function makeTree(parent, x, z, type = 0) {
  const g = group(parent, x, 0, z);
  const scale = random(0.8, 1.4);

  cylinder(g, 0.15, 0.23, 1.7,
    COLORS.wood, 0, 0.85, 0, 8);

  if (type === 1) {
    for (let i = 0; i < 3; i++) {
      cone(g, 1.1 - i * 0.22, 1.5,
        [0x428f64, 0x60aa69, 0x83c477][i],
        0, 1.5 + i * 0.65, 0, 7);
    }
  } else {
    const colors = type === 2
      ? [0xe9a1b6, 0xf7c4ce, 0xe5a8c3]
      : [0x55a65a, 0x86c96b, 0x70b65d];

    // 樹冠使用切面造型，維持原有位置及碰撞。
    const crown=mesh(g,new THREE.IcosahedronGeometry(0.95,1),colors[0],0,2,0,{flatShading:true}); crown.scale.y=1.1;
    mesh(g,new THREE.IcosahedronGeometry(0.67,1),colors[1],-0.55,1.85,0.1,{flatShading:true});
    mesh(g,new THREE.IcosahedronGeometry(0.65,1),colors[2],0.55,1.9,-0.15,{flatShading:true});
  }

  // 樹幹刻面、枝條與樹冠小切面，均位於原樹模型範圍內。
  for(let j=0;j<3;j++){const a=j*TAU/3;const branch=cylinder(g,.045,.085,.58,0x936844,Math.cos(a)*.16,1.32,Math.sin(a)*.16,5);branch.rotation.z=.45*Math.cos(a);branch.rotation.x=.45*Math.sin(a);}
  if(type!==1){for(let j=0;j<5;j++){const a=j*TAU/5;mesh(g,new THREE.IcosahedronGeometry(.31,0),type===2?0xf5c0d0:0x91c978,Math.cos(a)*.61,2.24+.13*Math.sin(j),Math.sin(a)*.55,{flatShading:true});}}
  else for(let j=0;j<3;j++){const r=.78-j*.17;const trim=cone(g,r,.55,[0x539b65,0x76b96c,0xa1d183][j],0,1.78+j*.65,0,7);trim.rotation.y=.15;}

  g.scale.setScalar(scale);
  return g;
}

function flower(parent, x, z, color) {
  const g = group(parent, x, 0, z);

  cylinder(g, 0.025, 0.035, 0.3,
    0x77ad5d, 0, 0.15, 0, 5);

  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    ball(g, 0.075, color,
      Math.cos(a) * 0.08, 0.32,
      Math.sin(a) * 0.08);
  }

  // 葉片貼近原花莖，保持花朵位置不變。
  for(const side of [-1,1]){const leaf=ball(g,.09,0x649c53,side*.055,.12,0,1,.25,.48);leaf.rotation.z=side*.45;}

  ball(g, 0.055, 0xffd56f, 0, 0.35, 0);
}

function bench(parent, x, z, rotation = 0) {
  const g = group(parent, x, 0, z);
  g.rotation.y = rotation;

  box(g, 1.5, 0.14, 0.5, COLORS.wood, 0, 0.55, 0);
  box(g, 1.5, 0.45, 0.10, COLORS.wood, 0, 0.9, -0.23);

  for (const side of [-1, 1]) {
    box(g, 0.13, 0.55, 0.4,
      0x897866, side * 0.55, 0.27, 0);
  }  // 木椅座板及靠背接縫。
  for(let j=-1;j<=1;j++)box(g,1.46,.018,.018,0x916c49,0,.629,j*.14);
  for(const side of [-1,1]){box(g,.09,.38,.09,0x84694e,side*.55,.72,-.23);box(g,.09,.07,.42,0xb38a60,side*.66,.82,0);}


}

function lamp(parent, x, z) {
  const g = group(parent, x, 0, z);

  cylinder(g, 0.06, 0.1, 2,
    0x736b60, 0, 1, 0, 8);

  const light = box(g, 0.32, 0.42, 0.32,
    0xffe9a9, 0, 2.1, 0);

  light.material.emissive.set(0xffce7b);
  light.material.emissiveIntensity = 0.3;

  cone(g, 0.29, 0.2, 0x736b60,
    0, 2.43, 0, 4);

  // 燈罩框架與底座，不影響原燈光動畫。
  for(const a of [-1,1])for(const b of [-1,1])box(g,.025,.43,.025,0x776653,a*.16,2.1,b*.16);
  cylinder(g,.17,.22,.12,0x817565,0,.06,0,8);

  return light;
}

function steppingPath(parent, points) {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];

    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.ceil(length / 0.9);

    for (let j = 0; j < count; j++) {
      const t = j / count;
      const x = lerp(a[0], b[0], t);
      const z = lerp(a[1], b[1], t);

      const stone = cylinder(
        parent, 0.48, 0.53, 0.08,
        0xe4d5b7, x, 0.04, z, 6
      );
      stone.rotation.y = random(0, TAU);
    }
  }
}

// ==================================================
// 12. 建築模型
// ==================================================

function windowModel(g, x, y, z, w = 0.65, h = 0.8) {
  box(g, w + 0.14, h + 0.14, 0.13,
    0x8e6d50, x, y, z);

  const glass = box(g, w, h, 0.15,
    0x91b8ca, x, y, z + 0.03);

  box(g, 0.055, h, 0.18,
    0xe5c6a2, x, y, z + 0.05);

  box(g, w, 0.055, 0.18,
    0xe5c6a2, x, y, z + 0.05);

  return glass;
}

function gableRoof(g, w, d, y, color) {
  // 屋頂使用連續木板與屋脊，所有細節均在原屋頂範圍內。
  const tint=(f)=>new THREE.Color(color).multiplyScalar(f);
  for(const side of [-1,1]){
    const panel=group(g,side*w*.24,y,0); panel.rotation.z=side*-.43;
    box(panel,w*.58,.16,d+.5,color,0,0,0);
    const count=Math.ceil((d+.5)/.22);
    for(let i=0;i<count;i++){
      const z=-(d+.5)/2+(i+.5)*(d+.5)/count;
      box(panel,w*.58,.045,(d+.5)/count-.012,tint([.94,1.03,1.10,1][i%4]),0,.10,z);
    }
    for(const z of [-(d+.5)/2,(d+.5)/2])box(panel,w*.58,.18,.075,tint(.75),0,0,z);
  }
  box(g,.13,.15,d+.5,tint(.83),0,y+w*.24*Math.sin(.43),0);
}

function house(parent, x, z, style = {}) {
  const g = group(parent, x, 0, z);

  const w = style.w || 3.8;
  const h = style.h || 2.7;
  const d = style.d || 3.2;
  const wall = style.wall || COLORS.cream;
  const roof = style.roof || COLORS.roof;

  box(g, w + 0.35, 0.24, d + 0.35,
    0xc6ae8b, 0, 0.12, 0);

  box(g, w, h, d, wall, 0, h / 2 + 0.2, 0);

  gableRoof(g, w, d, h + 0.6, roof);

  box(g, 0.85, 1.6, 0.16,
    0xa27c56, 0, 1.0, d / 2 + 0.1);

  ball(g, 0.055, 0xf0d58e,
    0.28, 0.95, d / 2 + 0.21);

  windowModel(g, -w * 0.30, 1.65, d / 2 + 0.06);
  windowModel(g, w * 0.30, 1.65, d / 2 + 0.06);

  // 側牆木框、窗台與細緻牆裙，均屬原建築的裝飾。
  for(const side of [-1,1]){
    for(let j=1;j<5;j++)box(g,.065,h-.15,.09,0xa98b68,side*(w/2+.025),h/2+.2,-d/2+j*d/5);
    box(g,.09,.13,d,0x947654,side*(w/2+.025),.43,0);
    box(g,.9,.10,.22,0xc2a17a,side*w*.30,1.18,d/2+.12);
  }
  // 木框及屋簷
  for (const side of [-1, 1]) {
    box(g, 0.13, h, 0.16,
      COLORS.wood, side * w / 2,
      h / 2 + 0.2, d / 2 + 0.06);
  }

  box(g, w, 0.12, 0.16,
    COLORS.wood, 0, h + 0.05, d / 2 + 0.08);

  box(g, 1.4, 0.16, 0.8,
    roof, 0, 1.95, d / 2 + 0.3);

  box(g, 1.4, 0.15, 0.6,
    0xe1c7a3, 0, 0.08, d / 2 + 0.4);

  return g;
}

function hut(parent, x, z) {
  const g=group(parent,x,0,z);
  // 原有部落家屋位置不變，改用木造微縮模型外觀。
  const w=3.35,d=3.25,h=1.85;
  box(g,3.9,.22,3.9,0xb28a50,0,.11,0);
  box(g,w,h,d,0x947044,0,1.13,0);
  // 木板立面與側牆，保留門口位置。
  for(let i=0;i<15;i++){
    const xx=-w/2+(i+.5)*w/15;
    const c=[0x80582f,0x9b7440,0xb38b50][i%3];
    if(Math.abs(xx)>.43)box(g,.19,h,.065,c,xx,1.13,d/2+.025);
    box(g,.19,h,.065,c,xx,1.13,-d/2-.025);
    for(const side of [-1,1])box(g,.065,h,.19,c,side*w/2,1.13,xx*d/w);
  }
  box(g,.85,1.48,.08,0x4e3826,0,.95,d/2+.06);
  for(const side of [-1,1]){
    box(g,.13,1.65,.15,0x694624,side*.49,1.03,d/2+.1);
    for(const zz of [-1,1])box(g,.17,2.1,.17,0x694624,side*1.65,1.17,zz*1.65);
  }
  box(g,1.1,.14,.48,0xb48b51,0,.12,1.72);
  gableRoof(g,3.8,3.65,2.35,0xb58a3e);
  return g;
}

function castle(parent, x, z) {
  const g = group(parent, x, 0, z);

  box(g, 5.8, 2.5, 4.5,
    0xb86f57, 0, 1.25, 0);

  box(g, 5.9, 0.22, 4.6,
    0xe8c8a6, 0, 2.55, 0);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(g, 1.25, 3.5, 1.25,
        0xc78063, sx * 2.5, 1.75, sz * 1.9);

      box(g, 1.5, 0.25, 1.5,
        0xe7c4a1, sx * 2.5, 3.6, sz * 1.9);
    }
  }

  for (let i = -2; i <= 2; i++) {
    box(g, 0.48, 0.55, 0.5,
      0xc78063, i, 2.9, 2.05);
  }

  box(g, 1.2, 1.65, 0.16,
    0x765741, 0, 0.82, 2.32);
  // 城堡原牆面加入交錯磚縫與窄窗。
  for(let row=0;row<7;row++)for(let col=0;col<11;col++){
    const xx=-2.65+col*.5+(row%2)*.12;
    if(Math.abs(xx)<.72 && row<5)continue;
    box(g,.46,.29,.035,[0xb97860,0xc88b70,0xad6953][(row+col)%3],xx,.18+row*.33,2.27);
  }
  for(const side of [-1,1])box(g,.22,.55,.04,0x654b3b,side*2.5,2.65,2.54);

  return g;
}

function temple(parent, x, z) {
  const g = group(parent, x, 0, z);

  box(g, 5.2, 0.25, 4.2,
    0xc9b6a0, 0, 0.12, 0);

  box(g, 4.1, 2.3, 3.2,
    0xf0d4ad, 0, 1.4, 0);

  for (let i = -2; i <= 2; i++) {
    cylinder(g, 0.13, 0.15, 2.5,
      0xb9654e, i * 0.9, 1.5, 1.9, 10);
  }

  gableRoof(g, 5.6, 4.4, 3.1, 0xb86e52);

  box(g, 5.5, 0.12, 0.3,
    0xe2a86a, 0, 2.8, 2.2);

  box(g, 1.5, 0.45, 0.18,
    0x715340, 0, 2.45, 2.0);

  return g;
}

function station(parent, x, z) {
  const g = house(parent, x, z, {
    w: 4.2, h: 3.1, d: 3.4,
    wall: 0xf4e3c0,
    roof: 0xc87952
  });

  // 月台
  box(g, 6.8, 0.28, 1.6,
    0xe2caa6, 0.6, 0.14, 2.55);

  // 遮雨棚
  for (let i = 0; i < 8; i++) {
    box(g, 0.42, 0.13, 1.5,
      i % 2 ? 0xffedce : 0xe5b57a,
      2.2 + i * 0.42, 2.1, 1.9);
  }

  for (const x of [2.1, 5.3]) {
    box(g, 0.13, 2.1, 0.13,
      COLORS.wood, x, 1.05, 2.5);
  }

  bench(g, 3.6, 1.9);
  return g;
}

function tower(parent, x, z) {
  const g = group(parent, x, 0, z);

  box(g, 4.5, 1, 4.5,
    0xe6e4d5, 0, 0.5, 0);

  for (let i = 0; i < 6; i++) {
    const w = 3.1 - i * 0.18;

    box(g, w, 1.2, w,
      0x81b5bd, 0, 1.6 + i * 1.18, 0);

    box(g, w + 0.24, 0.13, w + 0.24,
      0xd8e7dc, 0, 2.15 + i * 1.18, 0);

    for (let j = -1; j <= 1; j++) {
      box(g, 0.43, 0.75, 0.08,
        0xb8d9de, j * 0.65,
        1.6 + i * 1.18, w / 2 + 0.05);
    }
  }

  cylinder(g, 0.06, 0.13, 1.5,
    0xd5e3df, 0, 8.7, 0, 8);

  return g;
}

function shopBuilding(island, x, z) {
  const i = island.index;
  const parent = island.group;

  let g;

  if (i === 0) g = hut(parent, x, z);
  if (i === 1) g = castle(parent, x, z);
  if (i === 2) g = temple(parent, x, z);

  if (i === 3) g = house(parent, x, z, {
    w: 4.5, h: 3.6, d: 3.5,
    wall: 0xc98b72,
    roof: 0x85786c
  });

  if (i === 4) g = station(parent, x, z);

  if (i === 5) g = house(parent, x, z, {
    wall: 0xe9d5b2,
    roof: 0x8bb7a2
  });

  if (i === 6) g = tower(parent, x, z);

  island.blocks.push({
    x, z,
    w: i === 4 ? 5.5 : 3.3,
    d: 2.6
  });

  return g;
}

// ==================================================
// 13. 時代特色景物
// ==================================================

function field(parent, x, z, color) {
  const g = group(parent, x, 0, z);
  // 保留原田地的尺寸、五列四株及中心座標，重建土壤與作物外觀。
  box(g,3.3,.12,2.5,0x92704b,0,.06,0);
  for(const side of [-1,1]) {
    box(g,.13,.13,2.5,0xb89968,side*1.58,.13,0);
    box(g,3.05,.13,.13,0xb89968,0,.13,side*1.18);
  }
  const tea = color===0x477e43;
  const gold = color===0xd5b951 || color===0xd2bd57 || color===0xc9a447;
  for(let a=0;a<5;a++) {
    const xx=-1.3+a*.65;
    // 土壟具有斜面，行間保留深色泥土。
    const ridge=mesh(g,new THREE.CylinderGeometry(.20,.28,2.20,8),0xb18b5d,xx,.14,0,{flatShading:true});
    ridge.rotation.x=Math.PI/2; ridge.scale.z=.38;
    for(let b=0;b<4;b++) {
      const zz=-.9+b*.6;
      // 茶樹採低矮分枝葉團；穀物採細莖、披針葉及穗。
      if(tea){
        cylinder(g,.035,.055,.27,0x806044,xx,.29,zz,5);
        for(let k=0;k<5;k++) {const ang=k*TAU/5; const leaf=mesh(g,new THREE.IcosahedronGeometry(.17,0),[0x477e43,0x67954c,0x8ab45b][k%3],xx+Math.cos(ang)*.11,.38+(k%2)*.06,zz+Math.sin(ang)*.11,{flatShading:true});leaf.scale.set(1,.65,1);}
      }else{
        for(let k=0;k<3;k++){
          const ang=k*TAU/3+b*.6; const px=xx+Math.cos(ang)*.07,pz=zz+Math.sin(ang)*.07;
          const h=.37+.05*((a+b+k)%3);
          cylinder(g,.013,.023,h,0x638b39,px,.18+h/2,pz,5);
          for(let j=0;j<2;j++){const leaf=mesh(g,new THREE.SphereGeometry(.12,5,3),[0x729e40,0x9aba55][j],px+Math.cos(ang+j*2)*.07,.29+j*.10,pz+Math.sin(ang+j*2)*.07,{flatShading:true});leaf.scale.set(.30,1.55,.45);leaf.rotation.z=.65*Math.cos(ang+j*2);leaf.rotation.x=.65*Math.sin(ang+j*2);}
          if(gold){const ear=mesh(g,new THREE.IcosahedronGeometry(.065,0),0xe2bb58,px,.20+h,pz,{flatShading:true});ear.scale.y=2.1;}
        }
      }
    }
  }
  return g;
}

function crates(parent, x, z) {
  const g = group(parent, x, 0, z);

  for (let i = 0; i < 4; i++) {
    const a = i % 2;
    const b = Math.floor(i / 2);

    box(g, 0.7, 0.7, 0.7,
      0xc29b69, a * 0.75,
      0.35, b * 0.75);

    box(g, 0.74, 0.09, 0.74,
      0x9d784f, a * 0.75,
      0.62, b * 0.75);
  }

  // 木箱面板接縫與加固條。
  for(let i=0;i<4;i++){const x=i%2*.75,z=Math.floor(i/2)*.75;for(let j=1;j<3;j++)box(g,.65,.018,.015,0x98734c,x,j*.19,z+.355);for(const a of [-1,1])box(g,.065,.62,.025,0xa77e50,x+a*.29,.35,z+.36);}

  return g;
}

function train(parent, x, z) {
  const g = group(parent, x, 0, z);

  for (let i = -5; i <= 5; i++) {
    box(g, 1.8, 0.10, 0.22,
      0x947552, 0, 0.05, i * 0.55);
  }

  for (const side of [-1, 1]) {
    box(g, 0.09, 0.13, 6.4,
      0x858789, side * 0.58, 0.14, 0);
  }

  const body = ball(g, 1, 0xffeac6,
    0, 0.95, 0, 0.76, 0.65, 1.8);

  box(g, 1.35, 0.22, 2.7,
    0x91b877, 0, 0.65, 0);

  for (let i = -1; i <= 1; i++) {
    box(g, 0.08, 0.4, 0.46,
      0x7899a8, 0.70, 1.1, i * 0.7);
  }

  for (const side of [-1, 1]) {
    for (const z of [-0.9, 0.9]) {
      const wheel = cylinder(
        g, 0.24, 0.24, 0.14,
        0x666963, side * 0.65, 0.35, z
      );
      wheel.rotation.z = Math.PI / 2;
    }
  }

  // 車頭燈、車窗框與輪軸細節。
  ball(g,.13,0xffe4a2,0,.98,1.72,1,1,.4);for(const side of [-1,1]){for(let i=-1;i<=1;i++){box(g,.025,.42,.035,0xe5d3ae,side*.72,1.1,i*.7);if(side<0)box(g,.06,.4,.46,0x7899a8,side*.70,1.1,i*.7);}for(const z of [-.9,.9]){const hub=cylinder(g,.10,.10,.025,0xb6aaa0,side*.735,.35,z,10);hub.rotation.z=Math.PI/2;}}

  return g;
}

function boat(parent, x, z) {
  const g = group(parent, x, 0, z);

  ball(g, 1, 0xa77b50,
    0, 0.35, 0, 0.65, 0.3, 1.7);

  cylinder(g, 0.055, 0.07, 2.1,
    COLORS.wood, 0, 1.4, 0);

  box(g, 0.08, 1.2, 1.2,
    0xffebc5, 0, 1.6, 0.55);

  // 船身木條、座板及帆面接縫。
  for(const z of [-.65,0,.65])box(g,.88,.065,.14,0xc59a69,0,.55,z);
  box(g,.09,.025,1.16,0xd7b98b,0,1.55,.55);

  return g;
}

function well(parent, x, z) {
  const g = group(parent, x, 0, z);

  cylinder(g, 0.65, 0.7, 0.65,
    0xa6a8a1, 0, 0.32, 0);

  cylinder(g, 0.48, 0.48, 0.04,
    0x7caebe, 0, 0.67, 0);

  // 井口石磚與水面細環。
  for(let j=0;j<12;j++){const a=j*TAU/12;const stone=box(g,.28,.13,.17,j%2?0xbab9ae:0x92978e,Math.cos(a)*.57,.68,Math.sin(a)*.57);stone.rotation.y=-a+Math.PI/2;}

  return g;
}

function makeSign(parent, x, z) {
  const g = group(parent, x, 0, z);

  box(g, 0.09, 0.9, 0.09,
    COLORS.wood, 0, 0.45, 0);

  box(g, 0.65, 0.44, 0.12,
    0xe6cba0, 0, 0.93, 0);

  box(g, 0.35, 0.045, 0.14,
    0xa28662, 0, 0.98, 0.01);

  box(g, 0.28, 0.045, 0.14,
    0xa28662, 0, 0.86, 0.01);

  return g;
}

// 各時代專屬景物，主要通道留空
function eraProp(parent,i,id,x,z){
  const g=group(parent,x,0,z);
  const B=(w,h,d,c,x=0,y=h/2,z=0)=>box(g,w,h,d,c,x,y,z);
  const post=(x,z,h=2)=>cylinder(g,.10,.14,h,0x986a43,x,h/2,z,8);
  const roof=(c)=>gableRoof(g,3.6,3,2.5,c);
  const plot=(c)=>field(g,0,0,c);
  const dock=()=>{B(4,.22,3,0xb58b5d); for(let j=-2;j<=2;j++)B(.07,.03,3,0x85633f,j*.75,.24); for(const a of [-1,1])post(a*1.8,-1,1);};
  const stall=()=>{for(const a of [-1,1])for(const b of [-1,1])post(a*1.5,b,2);B(3.4,.18,2.5,0xc98965,0,2.1);B(3,.75,1,0xa77a4c);};
  const tree=()=>makeTree(g,0,0,i===4?2:0);
  const blockHouse=(c,r)=>house(g,0,0,{w:3.4,d:2.8,h:2.2,wall:c,roof:r});
  switch(i*10+id){
    case 1: stall(); for(let j=0;j<5;j++)mesh(g,new THREE.DodecahedronGeometry(.25),0x87918c,j*.48-1,.95,0);break;
    case 2: for(let j=0;j<5;j++){ball(g,.35,0xb66c42,j*.65-1.3,.4,0,.85,1.2,.85);cylinder(g,.18,.23,.15,0x925437,j*.65-1.3,.8,0);}break;
    case 3: plot(0xd5b951);break;
    case 4: dock();boat(g,0,0);break;
    case 5: cylinder(g,1.7,1.8,.12,0xc4a477,0,.06,0);for(let j=0;j<8;j++)mesh(g,new THREE.DodecahedronGeometry(.25),0x88877c,Math.cos(j*TAU/8)*.7,.2,Math.sin(j*TAU/8)*.7);cone(g,.38,.7,0xf29b42,0,.45,0);break;
    case 6: tree();makeTree(g,-1.4,-1,1);makeTree(g,1.4,-1,1);break;
    case 11: dock();break;
    case 12: crates(g,-.7,-.7);break;
    case 13: dock();boat(g,0,0);break;
    case 14: B(4,1.7,.7,0xb86f57);for(let j=-2;j<=2;j++)B(.45,.5,.8,0xc78063,j*.8,1.9);break;
    case 15: B(1.8,3.8,1.8,0xb86f57);B(2.2,.25,2.2,0xe7c4a1,0,3.9);break;
    case 16: plot(0x83aa48);break;
    case 21: temple(g,0,0);break;
    case 22: plot(0x94bc4c);break;
    case 23: well(g,0,0);break;
    case 24: for(const a of [-1,1]){const m=cone(g,1.3,2,0xb8a17b,a*1.1,1,0,4);m.rotation.y=Math.PI/4;}break;
    case 25: stall();crates(g,-1,0);break;
    case 26: for(const a of [-1,1])B(.55,2.3,.65,0xb66a49,a*1.4);B(3.5,.35,.9,0xb66a49,0,2.3);roof(0x875d48);break;
    case 31: plot(0x477e43);break;
    case 32: for(const a of [-1,1])house(g,a*1.05,0,{w:2,d:2.7,h:2.8,wall:0xc78d65,roof:0x76645b});break;
    case 33: temple(g,0,0);break;
    case 34: dock();break;
    case 35: crates(g,-.7,-.7);break;
    case 36: plot(0xd2bd57);break;
    case 41: for(let j=-4;j<=4;j++)B(2,.1,.2,0x937654,0,.08,j*.48);for(const a of [-1,1])B(.1,.15,4.5,0x65717a,a*.65,.15);break;
    case 42: train(g,0,0);break;
    case 43: B(4,2.4,2.5,0xe6d7b6);roof(0x646e69);for(const a of [-1,0,1])windowModel(g,a*1.1,1.5,1.3);break;
    case 44: case 54: B(3.8,2,2.8,0xc4b8a5);for(const a of [-1,0,1]){const r=B(1.3,.5,2.9,0x8b7563,a*1.2,2.2);r.rotation.z=.22;}cylinder(g,.25,.36,3.4,0xa47862,1.4,1.7,-.8);break;
    case 45: blockHouse(0xe5d6ba,0x876f60);B(.5,.85,.5,0xb94340,1.5,.43,1.8);break;
    case 46: blockHouse(0xbba58a,0x596e68);break;
    case 51: B(2,1.5,.85,0x8a6346);B(1.65,1.1,.08,0x556d72,0,.8,.47);for(const a of [-1,1]){const m=B(.06,.8,.06,0x777777,a*.3,1.8);m.rotation.z=a*.4;}break;
    case 52: for(const a of [-1,1])house(g,a*1.05,0,{w:2,d:2.5,h:1.7,wall:0xe0c3a0,roof:0x718c86});break;
    case 53: cylinder(g,1.8,1.8,.2,0xc9c5b8,0,.1,0);B(.8,1.6,.65,0x9b9e98);break;
    case 55: B(2.1,1.6,3.6,0xd4a45e,0,1);for(const a of [-1,1])for(const z of [-1,0,1])B(.08,.65,.7,0x8aabb8,a*1.07,1.35,z);for(const a of [-1,1])for(const z of [-1.1,1.1]){const w=cylinder(g,.34,.34,.2,0x4c5251,a, .35,z);w.rotation.z=Math.PI/2;}break;
    case 56: B(3,2.3,2.6,0xc6b49c);B(3.1,.35,.15,0x835e4e,0,2.1,1.4);for(let j=0;j<3;j++)B(.7,.12,.5,0xf0e8d6,j*.8-.8,.8,1.5);break;
    case 61: B(3.5,.25,2.8,0xaaaeb0);B(3.2,2.2,.12,0x79b6c6,0,1.3,-1);for(const a of [-1,1])post(a*1.5,1);B(3.6,.2,3,0x639b9e,0,2.5);break;
    case 62: B(3.5,2.2,2.7,0xe3e1d6);B(1.2,.65,.8,0x83a6b5,0,.6,1.8);B(.7,.04,.12,0x425e68,0,.95,1.8);break;
    case 63: B(3.8,2.5,2.8,0xa4c6ce);for(let j=0;j<4;j++)B(3.9,.08,.08,0xe3eee9,0,.5+j*.55,1.43);break;
    case 64: tree();bench(g,1,1);cylinder(g,.65,.8,.15,0x8dcad9,-1,.1,1);break;
    case 65: B(3.5,2.2,2.7,0xf4f0df);B(3.6,.35,.18,0x69a878,0,2,1.4);B(2.8,.95,.12,0x90c3cc,0,1,1.4);break;
    case 66: B(3.8,2.6,2.7,0xd7c9a8);for(let j=0;j<4;j++)B(.6,1.6,.12,0x91b8c4,j*.85-1.25,1.4,1.4);break;
  }
  // 依原有景點的材質與形體增加立面細節，不增加獨立景點。
  const surfaces=g.children.filter(m=>m.isMesh && m.geometry.type==='BoxGeometry');
  for(const m of surfaces){
    const {width:w,height:h,depth:d}=m.geometry.parameters;
    if(w<1.6||h<1.2||d<.6)continue;
    const detail=group(g,m.position.x,m.position.y,m.position.z);detail.quaternion.copy(m.quaternion);
    const base=m.material.color;
    const trim=base.clone().multiplyScalar(.72), light=base.clone().lerp(new THREE.Color(0xffffff),.25);
    if(i===1){ // 荷西磚造景物：交錯磚縫。
      for(let row=0;row<Math.floor(h/.28);row++)for(let col=0;col<Math.floor(w/.46);col++){
        const xx=-w/2+.23+col*.46+(row%2)*.10;if(xx+.20>w/2)continue;
        box(detail,.42,.245,.025,base.clone().multiplyScalar(.91+.06*((row+col)%3)),xx,-h/2+.14+row*.28,d/2+.015);
      }
    }else if(i>=4){ // 近現代景物：窗框、側面分格及基座。
      for(const side of [-1,1])for(let j=0;j<Math.max(2,Math.floor(d/.65));j++){
        const zz=-d/2+(j+.5)*d/Math.max(2,Math.floor(d/.65));
        box(detail,.035,Math.min(.58,h*.32),.40,trim,side*(w/2+.018),h*.13,zz);
        box(detail,.045,Math.min(.46,h*.25),.30,0x9dbdc1,side*(w/2+.035),h*.13,zz);
      }
      box(detail,w,.07,.04,light,0,-h/2+.10,d/2+.025);
    }else{ // 木造及傳統景物：角柱、基座與木板分縫。
      for(const side of [-1,1])box(detail,.075,h,.04,trim,side*(w/2-.06),0,d/2+.025);
      for(let j=1;j<Math.floor(w/.32);j++)box(detail,.018,h*.82,.018,trim,-w/2+j*.32,0,-d/2-.012);
      box(detail,w,.09,.05,light,0,-h/2+.08,d/2+.03);
    }
  }
  return g;
}

function createSight(island, id, x, z) {
  const i = island.index;
  const g = island.group;

  let model = id === 0 ? island.shop : eraProp(g,i,id,x,z);
  if(id !== 0) island.blocks.push({x,z,w:2.1,d:2.1});

  const signX = id === 0 ? x - 2.6 : x;
  const signZ = id === 0 ? z + 3.5 : z + 2;

  const sign = makeSign(g, signX, signZ);

  island.sights.push({
    id,
    name: eras[i].sights[id][0],
    text: eras[i].sights[id][1],
    x: signX,
    z: signZ,
    model,
    sign
  });
}

// ==================================================
// 14. 發光傳送門與答題點
// ==================================================

function makePortal(island, x, z, direction) {
  const g = group(island.group, x, 0, z);
  const color = direction < 0 ? 0xff777e : 0x66cfff;

  cylinder(g, 1.4, 1.55, 0.22,
    0xe8dfc9, 0, 0.11, 0, 24);

  const base = mesh(
    g,
    new THREE.CylinderGeometry(1.15, 1.15, 0.08, 32),
    color, 0, 0.26, 0,
    { emissive: color, emissiveIntensity: 1.5 }
  );

  const ring = mesh(
    g,
    new THREE.TorusGeometry(1.24, 0.085, 8, 48),
    color, 0, 0.31, 0,
    { emissive: color, emissiveIntensity: 2.2 }
  );

  ring.rotation.x = Math.PI / 2;

  const beam = mesh(
    g,
    new THREE.CylinderGeometry(1.05, 1.05, 3.5, 24, 1, true),
    color, 0, 1.9, 0,
    {
      transparent: true,
      opacity: 0.14,
      emissive: color,
      emissiveIntensity: 1,
      depthWrite: false,
      side: THREE.DoubleSide
    }
  );

  // 傳送門內圈及符文刻度，不變更互動半徑。
  for(const r of [.79,1.04]){const detail=mesh(g,new THREE.TorusGeometry(r,.018,6,48),color,0,.32,0,{emissive:color,emissiveIntensity:1.2});detail.rotation.x=Math.PI/2;}
  for(let j=0;j<12;j++){const a=j*TAU/12;const tick=box(g,.035,.018,.12,0xfff4dd,Math.cos(a)*1.36,.235,Math.sin(a)*1.36);tick.rotation.y=-a+Math.PI/2;}

  const particles = [];

  for (let i = 0; i < 14; i++) {
    particles.push(mesh(
      g, new THREE.SphereGeometry(0.055, 6, 5),
      color, 0, 0, 0,
      { emissive: color, emissiveIntensity: 2 }
    ));
  }

  island.portals.push({
    x, z, direction, g,
    ring, base, beam, particles
  });
}

// 建立醒目的答題區：抬高底座、發光圓環及浮動水晶。
function makeQuizPoint(island, x, z) {
  // 尋找不與建築碰撞的答題位置。
  if (!canWalk(island, x, z)) {
    const pos = randomPoint(island);
    x = pos.x; z = pos.z;
  }
  const g = group(island.group, x, 0.38, z);
  // 底座高於地面，避免被地形遮住。
  cylinder(g, 1.35, 1.45, 0.22, 0xe8d9ae, 0, 0.12, 0, 32);
  // 使用自發光材質繪製金色圓環。
  const ring = mesh(g, new THREE.TorusGeometry(1.15, 0.10, 8, 48),
    0xffd16e, 0, 0.28, 0, { emissive: 0xffb52e, emissiveIntensity: 1.5 });
  ring.rotation.x = -Math.PI / 2;
  // 水晶浮在底座上方，作為答題區的辨識標記。
  const gem = mesh(g, new THREE.OctahedronGeometry(0.7),
    0xffd16e, 0, 1.1, 0, { emissive: 0xffc15c, emissiveIntensity: 1.1 });
  // 水晶底座的細金環與刻度。
  for(let j=0;j<8;j++){const a=j*TAU/8;const tick=box(g,.08,.035,.17,0xc8a35d,Math.cos(a)*1.26,.25,Math.sin(a)*1.26);tick.rotation.y=-a+Math.PI/2;}

  // 保留原本的互動座標與動畫資料。
  island.quiz = { x, z, g, gem, ring };
}

// ==================================================
// 15. 昆蟲、螢火蟲及雲朵
// ==================================================

function makeInsects(island) {
  for (let i = 0; i < 6; i++) {
    const g = group(island.group);
    const wings = [];

    for (const side of [-1, 1]) {
      const pivot = group(g);
      ball(pivot, 0.17,
        i % 2 ? 0xf1b9cc : 0xffd77f,
        side * 0.14, 0, 0,
        1, 0.14, 0.7);
      wings.push(pivot);
    }

    // 蝴蝶身體及翅膀色斑跟隨原翅膀動畫。
    capsule(g,.025,.19,0x806b55,0,0,0).rotation.x=Math.PI/2;
    wings.forEach((w,k)=>ball(w,.065,0xfff2ce,(k?1:-1)*.18,.023,0,1,.18,.7));

    island.insects.push({
      g, wings, night: false,
      x: random(-11, 11),
      z: random(-11, 11),
      phase: random(0, TAU)
    });
  }

  for (let i = 0; i < 10; i++) {
    const g = mesh(
      island.group,
      new THREE.SphereGeometry(0.07, 6, 5),
      0xffe79b, 0, 0, 0,
      {
        emissive: 0xffdf70,
        emissiveIntensity: 2
      }
    );

    island.insects.push({
      g, night: true,
      x: random(-13, 13),
      z: random(-13, 13),
      phase: random(0, TAU)
    });
  }
}

const clouds = [];

for (let i = 0; i < 18; i++) {
  const g = group(scene,
    random(-150, 150),
    random(48, 65),
    random(-150, 150)
  );

  for (let j = 0; j < 5; j++) {
    const m = ball(
      g, random(1.8, 3.4),
      0xfffcf2,
      j * 2.1, random(-0.4, 0.4), 0,
      1.4, 0.5, 0.8
    );

    m.castShadow = false;
    m.material.transparent = true;
    m.material.opacity = 0.72;
  }

  clouds.push(g);
}

// ==================================================
// 16. 碰撞及隨機位置
// ==================================================

// 檢查島嶼邊界及障礙物。
function canWalk(island, x, z) {
  if (!insideIsland(x, z, island.index, 0.8)) {
    return false;
  }

  for (const b of island.blocks) {
    if (
      Math.abs(x - b.x) < b.w + 0.32 &&
      Math.abs(z - b.z) < b.d + 0.32
    ) {
      return false;
    }
  }

  return true;
}

// 尋找可行走的隨機位置。
function randomPoint(island) {
  for (let i = 0; i < 100; i++) {
    const x = random(-14, 14);
    const z = random(-14, 14);

    if (canWalk(island, x, z)) {
      return new THREE.Vector3(x, 0, z);
    }
  }

  return new THREE.Vector3(0, 0, 0);
}

// 依碰撞結果更新物件位置。
function moveLocal(object, island, dx, dz) {
  let moved = false;

  if (
    Math.abs(dx) > 0.0001 &&
    canWalk(island,
      object.position.x + dx,
      object.position.z)
  ) {
    object.position.x += dx;
    moved = true;
  }

  if (
    Math.abs(dz) > 0.0001 &&
    canWalk(island,
      object.position.x,
      object.position.z + dz)
  ) {
    object.position.z += dz;
    moved = true;
  }

  return moved;
}

function distLocal(a, x, z) {
  return Math.hypot(
    a.position.x - x,
    a.position.z - z
  );
}

// ==================================================
// 17. 建立七座島嶼
// ==================================================

// 依時代資料組合完整島嶼。
// 步驟一：依時代建立街區景觀，所有大型物件登記碰撞範圍。
function enrichEra(island) {
  const i = island.index, g = island.group;
  // 步驟二：只使用街道兩側的空地，保留答題、傳送與商店入口。
  const lots = [[-7,-12],[7,-12],[-16,-3],[16,-3],[-14,7],[14,7],[-7,1],[7,-2]];
  const colors = [0xb68e55,0xc69b78,0xc5ad78,0xb99b7b,0xc6bca9,0xaaa69a,0xaebfc2];
  // 步驟三：以薄平面鋪設各時代的道路，不阻擋玩家。
  box(g,2.8,.035,23,colors[i],0,.28,1);
  box(g,27,.035,2.5,colors[i],0,.28,-3);
  // 在原道路範圍內描繪路緣，保持原路寬與高度。
  for(const side of [-1,1]){
    box(g,.075,.018,23,new THREE.Color(colors[i]).multiplyScalar(.83),side*1.34,.309,1);
    box(g,27,.018,.075,new THREE.Color(colors[i]).multiplyScalar(.83),0,.309,-3+side*1.19);
  }
  if(i>=4) for(let z=-9;z<13;z+=2) box(g,.12,.025,.85,0xf5e6b8,0,.31,z);
  // 步驟四：建立各時代不同的建築群與細部道具。
  for(let k=0;k<lots.length;k++){
    const [x,z]=lots[k];
    if(!insideIsland(x,z,i,3)||!canWalk(island,x,z))continue;
    if(island.blocks.some(b=>Math.abs(x-b.x)<b.w+1.8&&Math.abs(z-b.z)<b.d+1.8))continue;
    if(Math.hypot(x-island.quiz.x,z-island.quiz.z)<4)continue;
    const p=group(g,x,0,z);
    const B=(w,h,d,c,a=0,y=h/2,b=0)=>box(p,w,h,d,c,a,y,b);
    // 史前：家屋、木樁、陶器、石器與作物。
    if(i===0){
      if(k%2===0){hut(p,0,0);for(let j=0;j<5;j++)B(.13,.9,.13,0x805633,-1.6+j*.65,.45,2);}
      else {field(p,0,0,0xc9a447);for(let j=0;j<4;j++)ball(p,.27,0xb46a40,-1.2+j*.7,.35,1.5,1,1.3,1);}
    // 荷西：磚造倉庫、木箱、桶與堡壘。
    }else if(i===1){
      house(p,0,0,{w:3.1,d:2.6,h:2.5,wall:0xb65e45,roof:0x934d3c});
      for(let j=0;j<3;j++){B(.65,.55,.65,0xb88b55,-1+j, .3,1.8);cylinder(p,.24,.28,.6,0x805a39,-1+j,.3,-1.7);}
    // 明鄭：屯田、書院、紅柱與木製農具。
    }else if(i===2){
      if(k%2===0){house(p,0,0,{w:3.2,d:2.5,h:2.1,wall:0xe4c58c,roof:0x8c5540});for(const a of [-1,1])B(.17,2.2,.17,0xa84132,a*1.3,1.1,1.6);}
      else {field(p,0,0,0x8eb74b);B(.3,.1,3,0x69b8c8,1.6,.12,0);}
    // 清領：街屋、茶攤、紅燈籠與茶籃。
    }else if(i===3){
      house(p,0,0,{w:3.1,d:2.5,h:2.8,wall:0xc8895b,roof:0x69534b});
      for(const a of [-1,1]){ball(p,.25,0xc93432,a*1.15,2.1,1.7,1,1.3,1);cylinder(p,.28,.35,.45,0x997445,a*1.1,.23,1.8);}
      B(2.5,.15,.65,0x9a5539,0,1.8,1.65);
    // 日治：木造宿舍、格窗、郵筒與庭園。
    }else if(i===4){
      house(p,0,0,{w:3.3,d:2.6,h:2.1,wall:0xdac6a3,roof:0x4e6564});
      for(let j=0;j<5;j++)B(.07,.9,.12,0x785c42,-1+j*.5,1.35,1.39);
      B(.42,.85,.42,0xb73c35,1.6,.43,1.6);B(.55,.12,.55,0x91342e,1.6,.9,1.6);
    // 戰後：眷村低樓、鐵皮雨棚、電線桿及貨物。
    }else if(i===5){
      house(p,0,0,{w:3.2,d:2.5,h:1.9,wall:0xe2c9a3,roof:0x638780});
      B(3.4,.12,.9,0x8faaa4,0,1.65,1.65);for(let j=0;j<3;j++)B(.5,.45,.5,0xc28c54,-1+j,.23,1.7);
      B(.12,3.2,.12,0x77756b,1.8,1.6,-1.5);B(1,.12,.12,0x77756b,1.8,2.9,-1.5);
    // 現代：玻璃商辦、店面、屋頂太陽能板。
    }else{
      const h=3.3+(k%3)*1.2;B(3,h,2.6,0x91b8c6,0,h/2,0);
      for(let y=.7;y<h;y+=.65)for(let a=-1;a<=1;a++)B(.65,.42,.07,0x42788e,a,y,1.34);
      B(3.15,.2,2.75,0xe2e9df,0,h+.1,0);B(2,.08,1.5,0x395c83,0,h+.25,0);
    }
    // 步驟五：登記街區碰撞，避免穿越新增建築。
    island.blocks.push({x,z,w:1.85,d:1.85});
  }
}

function buildIsland(index) {
  const pos = islandPositions[index];

  const island = {
    index,
    group: group(scene, pos[0]*1.25, pos[1], pos[2]*1.25),
    blocks: [],
    portals: [],
    sights: [],
    cats: [],
    insects: [],
    waterfalls: [],
    lamps: []
  };

  islands.push(island);
  makeTerrain(island);

  const shopX = index % 2 ? -2 : 1;
  const shopZ = -11;

  island.shop = shopBuilding(island, shopX, shopZ);

  island.spawn = new THREE.Vector3(
    shopX, 0, shopZ + 6
  );

  // 不規則的特色景物分布
  const locations = [
    [shopX, shopZ],
    [-12, -8],
    [12, -9],
    [-12, 1],
    [12, 1],
    [-8, 11],
    [8, 11]
  ];

  for (let i = 0; i < 7; i++) {
    createSight(
      island, i,
      locations[i][0], locations[i][1]
    );
  }

  // 首尾沒有對應時代就不建立傳送門
  if (index > 0) {
    makePortal(island, -3, 15, -1);
  }

  if (index < eras.length - 1) {
    makePortal(island, 3, 15, 1);
  }

  makeQuizPoint(
    island,
    index % 2 ? 4 : -4,
    4 + index % 3
  );

  // 只有較適合的時代使用步道
  if (true) {
    steppingPath(island.group, [
      [shopX, -4.5],
      [0, -1],
      [2, 3],
      [island.quiz.x, island.quiz.z]
    ]);
  }

  // 新增各時代街區，保留原有景點與互動。
  enrichEra(island);

  // 樹木、花草、石頭
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + index * 0.3;
    const r = random(18.0, 19.0);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    if (canWalk(island, x, z)) {
      makeTree(
        island.group, x, z,
        index === 4 && i % 3 === 0 ? 2 : i % 4 === 0 ? 1 : 0
      );

      island.blocks.push({
        x, z, w: 0.45, d: 0.45
      });
    }
  }

  for (let i = 0; i < 70; i++) {
    const p = randomPoint(island);

    flower(
      island.group, p.x, p.z,
      [0xffe18c, 0xfff4dc, 0xf3b4ca, 0xb8b5e8][i % 4]
    );
  }

  for (let i = 0; i < 12; i++) {
    const p = randomPoint(island);

    ball(island.group, random(0.2, 0.5),
      0xadb5a6, p.x, 0.1, p.z,
      1.3, 0.7, 1);
  }

  // 近現代才配置公園長椅。
  if(index >= 4){bench(island.group, 4, -1);bench(island.group, -6, 3, Math.PI / 2);}

  // 近現代使用路燈，早期改為火把或燈籠。
  if(index >= 4){island.lamps.push(lamp(island.group, 3, -4));island.lamps.push(lamp(island.group, -5, 8));}
  else for(const [x,z] of [[3,-4],[-5,8]]){cylinder(island.group,.08,.12,1.6,0x805a39,x,.8,z);ball(island.group,.23,index===3?0xd43d32:0xffad42,x,1.7,z,1,1.3,1);}

  // 外圍景觀帶，不侵入主要通道
  for(let k=0;k<12;k++){
    const a=k*TAU/12+index*.21, x=Math.cos(a)*17,z=Math.sin(a)*17;
    if(!canWalk(island,x,z))continue;
    for(let j=0;j<5;j++)cone(island.group,.12,.35, [0x559b49,0x77b957,0x9cc66a][j%3],x+Math.sin(j*2)*.55,.18,z+Math.cos(j*2)*.55,4);
  }
  if(index===0||index===2||index===4||index===6){
    const g=group(island.group,0,0,-17);
    ball(g,2.5,0x54b9ce,0,.04,0,1.5,.025,.65);
    for(let j=-4;j<=4;j++)box(g,.48,.13,1.6,0xb88b59,j*.48,.12,0);
    for(const z of [-.8,.8]){box(g,4.4,.1,.1,0x94623e,0,.65,z);box(g,4.3,.055,.055,0xb98a57,0,.39,z);for(const x of [-2,0,2]){box(g,.12,.65,.12,0x94623e,x,.35,z);box(g,.17,.07,.17,0xc79c69,x,.70,z);}}
    for(const x of [-1.5,0,1.5])box(g,.16,.13,1.5,0x906743,x,.055,0);
  }
  // NPC
  island.npc = makeChibi({
    hair: ["tied", "short", "bun", "short", "short", "medium", "short"][index],
    bottom: "shorts",
    clothes: [
      0xc6a77a, 0x9db8c6, 0xc7bfa3,
      0x91b38d, 0x7d9ab4, 0xe0ba95, 0xb7a7d6
    ][index],
    bag: null
  });

  const n=island.npc;
  if(index===0){cylinder(n,.45,.45,.09,0xb8794e,0,1.56,0);box(n,.24,.48,.07,0xa77d4e,0,.83,.23);}
  if(index===1){cylinder(n,.58,.58,.07,0x76523c,0,1.7,0);cylinder(n,.30,.38,.25,0x76523c,0,1.84,0);}
  if(index===2){cylinder(n,.25,.31,.23,0x46554f,0,1.79,0);box(n,.35,.45,.10,0xd7b88c,.28,.75,.24);}
  if(index===3){cylinder(n,.34,.42,.17,0x4d514b,0,1.76,0);box(n,.3,.33,.12,0x9c774e,.3,.75,.25);}
  if(index===4){cylinder(n,.37,.44,.16,0x435b73,0,1.76,0);box(n,.55,.06,.27,0x435b73,0,1.69,.3);box(n,.12,.12,.04,0xe6c65d,0,1.76,.4);}
  if(index===5){box(n,.37,.48,.07,0x9c7654,0,.8,.24);}
  if(index===6){box(n,.15,.25,.06,0x475d6d,.31,.72,.22);}
  island.group.add(island.npc);
  island.npc.position.copy(randomPoint(island));
  island.npcTarget = randomPoint(island);
  island.npcWait = 0;

  makeInsects(island);
  createWildCats(island);

  return island;
}

// 建立尚未收集的野生貓咪。
function createWildCats(island) {
  for (const cat of island.cats) dispose(cat.g);
  island.cats = [];

  const colors = [
    0xe9b47d,
    0xf5e8d1,
    0x8d929b,
    0xbca28b,
    0xd7c6a7,
    0x77716c
  ];

  for (let i = 0; i < 3; i++) {
    const id = island.index * 3 + i;

    if (captured.has(id)) continue;

    const g = makeCat(colors[id % colors.length]);
    island.group.add(g);
    g.position.copy(randomPoint(island));

    island.cats.push({
      id, g,
      target: randomPoint(island),
      wait: random(0, 3)
    });
  }
}

for (let i = 0; i < eras.length; i++) {
  buildIsland(i);
}

// ==================================================
// 18. 玩家及寵物
// ==================================================

// 依目前外觀重建角色。
function rebuildPlayer() {
  const island = islands[currentIsland];

  const pos = player
    ? player.position.clone()
    : island.spawn.clone();

  const rotation = player ? player.rotation.y : 0;

  dispose(player);
  player = makeChibi(profile);

  island.group.add(player);
  player.position.copy(pos);
  player.rotation.y = rotation;

  dispose(pet);
  pet = null;

  if (profile.pet !== null) {
    pet = makeCat(profile.pet, true);
    island.group.add(pet);
    pet.position.copy(pos);
    pet.position.x += 1;
  }
}

rebuildPlayer();

// 收集貓咪並更新點數。
function captureCat(cat) {
  if (captured.has(cat.id)) return;

  captured.add(cat.id);
  points++;

  const island = islands[currentIsland];

  island.cats = island.cats.filter(c => c !== cat);
  dispose(cat.g);

  toast("🐾 捕捉到貓咪！＋1點");
  sound(720, 0.13);
  updateHUD();
  saveGame();
}

// ==================================================
// 19. 攝影機
// ==================================================

function playerWorldPosition() {
  return player.getWorldPosition(new THREE.Vector3());
}

// 計算攝影機位置與觀看方向。
function updateCamera(dt) {
  const worldPos = playerWorldPosition();

  let focus = worldPos.clone();
  focus.y += 0.8;

  let size = viewSize;
  let yaw = cameraYaw;
  let angle = cameraAngle;

  if (overview) {
    focus.set(4, -1, -12);
    size = Math.max(viewSize, 205);
    angle = 55;
  }

  if (transition && transition.switched) {
    const t = transition.elapsed - 0.35;
    const a = t < 0.35
      ? 1
      : t < 2.6
      ? 1
      : 1 - smooth((t - 2.6) / 1.3);

    size = lerp(viewSize, currentIsland === 6 ? 19 : 13, a);
    angle = lerp(cameraAngle, 12, a);
    yaw = lerp(cameraYaw, 0, a);
    focus.y = lerp(focus.y, currentIsland === 6 ? 3.5 : 2.0, a);
    focus.z -= 2.5 * a;
  }

  cameraFocus.lerp(focus, Math.min(1, dt * 5));

  const a = rad(angle);
  const y = rad(yaw);

  camera.position.set(
    cameraFocus.x + Math.sin(y) * Math.cos(a) * size,
    cameraFocus.y + Math.sin(a) * size,
    cameraFocus.z + Math.cos(y) * Math.cos(a) * size
  );

  camera.lookAt(cameraFocus);

  // 陰影跟隨玩家所在島
  sun.target.position.copy(worldPos);
  sun.position.copy(worldPos).add(
    new THREE.Vector3(30, 50, 25)
  );
}

// ==================================================
// 20. 鍵盤及滑鼠
// ==================================================

const canvas = renderer.domElement;

window.addEventListener("keydown", e => {
  if (
    e.target.tagName === "INPUT" ||
    e.target.tagName === "SELECT"
  ) return;

  const key = e.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    e.preventDefault();
  }

  keys.add(key);

  if (key === "e" && !e.repeat) {
    if (started && !activeModal && !transition && social.hidden) {
      const peer = nearestSocialPlayer();
      if(peer) showSocialProfile(peer); else nearAction?.action();
    }
  }

  if (key === "escape" && activeModal) {
    closeModal(activeModal);
  }
});

window.addEventListener("keyup", e => {
  keys.delete(e.key.toLowerCase());
});

window.addEventListener("blur", () => keys.clear());

let dragging = false;
let dragged = false;
let lastX = 0;
let lastY = 0;
let downX = 0;
let downY = 0;

canvas.addEventListener("pointerdown", e => {
  if (e.button !== 0) return;

  dragging = true;
  dragged = false;
  lastX = downX = e.clientX;
  lastY = downY = e.clientY;

  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", e => {
  if (!started || activeModal || transition || !social.hidden) return;

  if (!overview) {
    const desired = lerp(
      50, 20, clamp(e.clientY / innerHeight, 0, 1)
    );

    cameraAngle = lerp(cameraAngle, desired, 0.18);
  }

  if (dragging) {
    const dx = e.clientX - lastX;

    if (
      Math.hypot(e.clientX - downX, e.clientY - downY) > 5
    ) dragged = true;

    cameraYaw -= dx * 0.30;

    lastX = e.clientX;
    lastY = e.clientY;
  }
});

canvas.addEventListener("pointerup", e => {
  if (dragging && !dragged) {
    clickWorld(e.clientX, e.clientY);
  }

  dragging = false;
});

canvas.addEventListener("pointercancel", () => {
  dragging = false;
});

canvas.addEventListener("wheel", e => {
  e.preventDefault();

  if (!started || activeModal || transition || !social.hidden) return;

  if (overview) {
    viewSize = clamp(viewSize + e.deltaY * 0.08, 205, 310);
  } else {
    viewSize = clamp(viewSize + e.deltaY * 0.025, 12, 105);
  }
}, { passive: false });

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// 將滑鼠座標投影至場景並判斷互動。
function clickWorld(x, y) {
  if (!started || activeModal || transition || overview || !social.hidden) return;

  mouse.set(
    x / innerWidth * 2 - 1,
    -(y / innerHeight) * 2 + 1
  );

  raycaster.setFromCamera(mouse, camera);

  const island = islands[currentIsland];

  // 優先檢查點擊其他玩家。
  for(const [id,peer] of remoteModels){if(raycaster.intersectObject(peer.model,true).length){return;}}
  // 點擊貓咪
  for (const cat of island.cats) {
    if (raycaster.intersectObject(cat.g, true).length) {
      if (distLocal(player, cat.g.position.x, cat.g.position.z) < 2.3) {
        captureCat(cat);
      } else {
        target = cat.g.position.clone();
      }
      return;
    }
  }

  // 點擊NPC
  if (raycaster.intersectObject(island.npc, true).length) {
    if (distLocal(player, island.npc.position.x, island.npc.position.z) < 3) {
      openNPC();
    } else {
      target = island.npc.position.clone();
    }
    return;
  }

  // 點擊商店
  if (raycaster.intersectObject(island.shop, true).length) {
    if (distLocal(player, island.spawn.x, island.spawn.z) < 3.5) {
      openWardrobe("shop");
    } else {
      target = island.spawn.clone();
    }
    return;
  }

  for (const sight of island.sights) {
    if (raycaster.intersectObject(sight.sign, true).length) {
      if (distLocal(player, sight.x, sight.z) < 3) {
        openSight(sight);
      } else {
        target = new THREE.Vector3(sight.x, 0, sight.z);
      }
      return;
    }
  }

  const plane = new THREE.Plane(
    new THREE.Vector3(0, 1, 0), 0
  );

  const hit = new THREE.Vector3();

  if (raycaster.ray.intersectPlane(plane, hit)) {
    island.group.worldToLocal(hit);

    if (canWalk(island, hit.x, hit.z)) {
      target = hit;
    }
  }
}

// ==================================================
// 21. 玩家移動及互動
// ==================================================

// 處理玩家移動與動畫。
function updatePlayer(dt, t) {
  if (!started || activeModal || transition || overview || !social.hidden) {
    walkAnimation(player, t, false);
    return;
  }

  const island = islands[currentIsland];

  let x = 0;
  let z = 0;

  if (keys.has("w") || keys.has("arrowup")) z -= 1;
  if (keys.has("s") || keys.has("arrowdown")) z += 1;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;

  let dx = 0;
  let dz = 0;

  if (x || z) {
    target = null;

    const yaw = rad(cameraYaw);

    dx = x * Math.cos(yaw) + z * Math.sin(yaw);
    dz = -x * Math.sin(yaw) + z * Math.cos(yaw);

  } else if (target) {
    dx = target.x - player.position.x;
    dz = target.z - player.position.z;

    if (Math.hypot(dx, dz) < 0.2) {
      target = null;
      dx = dz = 0;
    }
  }

  const length = Math.hypot(dx, dz);
  let moving = false;

  if (length > 0.001) {
    dx /= length;
    dz /= length;

    moving = moveLocal(
      player, island,
      dx * SPEED * dt,
      dz * SPEED * dt
    );

    player.rotation.y = Math.atan2(dx, dz);

    if (!moving) target = null;
  }

  walkAnimation(player, t, moving);

  if (pet) {
    const d = pet.position.distanceTo(player.position);

    if (d > 8) {
      pet.position.copy(player.position);
      pet.position.x += 1;
    } else if (d > 1.4) {
      const v = player.position.clone()
        .sub(pet.position).normalize();

      moveLocal(pet, island,
        v.x * dt * 4.8,
        v.z * dt * 4.8);

      pet.rotation.y = Math.atan2(v.x, v.z);
    }

    animateCat(pet, t, d > 1.4);
  }

  portalCooldown = Math.max(0, portalCooldown - dt);

  // 自動傳送
  if (portalCooldown <= 0) {
    for (const portal of island.portals) {
      if (distLocal(player, portal.x, portal.z) < 1.22) {
        beginTransition(currentIsland + portal.direction);
        return;
      }
    }
  }

  // 進入答題區自動開啟
  const q = island.quiz;
  const inside = distLocal(player, q.x, q.z) < 1.15;

  if (inside && !quizInside) {
    quizInside = true;
    openQuiz(currentIsland);
  }

  if (!inside) quizInside = false;

  updateNearby();
}

// 搜尋附近可互動的物件。
function updateNearby() {
  const island = islands[currentIsland];
  nearAction = null;

  const candidates = [];

  function add(distance, text, action, range = 2.5) {
    if (distance < range) {
      candidates.push({ distance, text, action });
    }
  }

  for (const cat of island.cats) {
    add(
      distLocal(player, cat.g.position.x, cat.g.position.z),
      "🐈 按 E 捕捉貓咪",
      () => captureCat(cat), 2.3
    );
  }

  add(
    distLocal(player, island.npc.position.x, island.npc.position.z),
    "💬 按 E 與 " + eras[currentIsland].npc + " 交談",
    openNPC, 3
  );

  add(
    distLocal(player, island.spawn.x, island.spawn.z),
    "🛍 按 E 進入" + eras[currentIsland].shop,
    () => openWardrobe("shop"), 3.2
  );

  for (const sight of island.sights) {
    add(
      distLocal(player, sight.x, sight.z),
      "📖 按 E 認識" + sight.name,
      () => openSight(sight), 2.7
    );
  }

  add(
    distLocal(player, island.quiz.x, island.quiz.z),
    "✨ 按 E 回答歷史題目",
    () => openQuiz(currentIsland), 2.2
  );

  // 靠近玩家時可按 E 開啟私聊。
  for(const [id,peer] of remoteModels){if(remoteRows.some(r=>r.id===id&&!isSelf(r)))add(distLocal(player,peer.model.position.x,peer.model.position.z),"💬 按 E 與 "+peer.name+" 互動",()=>showSocialProfile(id),3);}
  candidates.sort((a, b) => a.distance - b.distance);
  const nearbyPeer=nearestSocialPlayer();
  if(nearbyPeer){const r=remoteRows.find(r=>r.id===nearbyPeer);candidates.unshift({text:"📖 按 E 查看 "+r.name+" 的旅行書",action:()=>showSocialProfile(nearbyPeer)});}

  nearAction = candidates[0] || null;

  $("nearby").style.display = nearAction ? "block" : "none";
  $("nearby").textContent = nearAction?.text || "";
}

// ==================================================
// 22. NPC及野生貓咪漫遊
// ==================================================

function wander(object, island, destination, speed, dt) {
  const v = destination.clone().sub(object.position);
  v.y = 0;

  if (v.length() < 0.35) return false;

  v.normalize();

  object.rotation.y = Math.atan2(v.x, v.z);

  return moveLocal(
    object, island,
    v.x * speed * dt,
    v.z * speed * dt
  );
}

// 更新 NPC、貓咪與寵物。
function updateCreatures(dt, t) {
  const island = islands[currentIsland];

  island.npcWait -= dt;

  let npcMoving = false;

  if (
    island.npcWait <= 0 &&
    distLocal(
      player,
      island.npc.position.x,
      island.npc.position.z
    ) > 2.2
  ) {
    npcMoving = wander(
      island.npc, island,
      island.npcTarget, 1.5, dt
    );

    if (!npcMoving) {
      island.npcTarget = randomPoint(island);
      island.npcWait = random(1, 3);
    }
  }

  walkAnimation(island.npc, t, npcMoving);

  for (const cat of island.cats) {
    cat.wait -= dt;
    let moving = false;

    if (cat.wait <= 0) {
      moving = wander(cat.g, island, cat.target, 1.2, dt);

      if (!moving) {
        cat.target = randomPoint(island);
        cat.wait = random(1, 4);
      }
    }

    animateCat(cat.g, t, moving);
  }
}

// ==================================================
// 23. 黎明、白天、黃昏、夜晚
// ==================================================

const timeKeys = [
  [0,    0x34466e, 0x365f85, 0xa5bce8, 0.35, 0.85],
  [270,  0x34466e, 0x365f85, 0xa5bce8, 0.35, 0.85],
  [360,  0xf4c3b0, 0xa9c8d8, 0xffc99b, 1.5, 1.6],
  [480,  0xa9ddeb, 0x48b9d0, 0xffe2b0, 2.3, 1.5],
  [960,  0xa9ddeb, 0x48b9d0, 0xffe2b0, 2.3, 1.5],
  [1080, 0xf2b6a0, 0x9baecf, 0xffad73, 1.6, 1.5],
  [1200, 0x58618c, 0x4b779d, 0xc3b7ed, 0.5, 1.0],
  [1320, 0x34466e, 0x365f85, 0xa5bce8, 0.35, 0.85],
  [1440, 0x34466e, 0x365f85, 0xa5bce8, 0.35, 0.85]
];

function phaseName() {
  if (gameTime >= 270 && gameTime < 420) return "🌅 黎明";
  if (gameTime >= 420 && gameTime < 990) return "☀ 白天";
  if (gameTime >= 990 && gameTime < 1200) return "🌇 黃昏";
  return "☾ 夜晚";
}

// 依遊戲時間更新光影與介面。
function updateTime(dt, t) {
  if (started && automaticTime) {
    gameTime = (gameTime + dt * 1440 / DAY_SECONDS) % 1440;
  }

  let a = timeKeys[0];
  let b = timeKeys[1];

  for (let i = 0; i < timeKeys.length - 1; i++) {
    if (
      gameTime >= timeKeys[i][0] &&
      gameTime < timeKeys[i + 1][0]
    ) {
      a = timeKeys[i];
      b = timeKeys[i + 1];
      break;
    }
  }

  const f = smooth(
    (gameTime - a[0]) / (b[0] - a[0])
  );

  scene.background.set(a[1]).lerp(new THREE.Color(b[1]), f);
  scene.fog.color.copy(scene.background);

  waterMaterial.color.set(a[2])
    .lerp(new THREE.Color(b[2]), f);

  sun.color.set(a[3]).lerp(new THREE.Color(b[3]), f);
  sun.intensity = lerp(a[4], b[4], f);
  hemi.intensity = lerp(a[5], b[5], f);

  const night = gameTime < 330 || gameTime >= 1140;

  for (const island of islands) {
    for (const l of island.lamps) {
      l.material.emissiveIntensity = night ? 1.8 : 0.15;
    }

    for (const insect of island.insects) {
      insect.g.visible = insect.night === night;

      if (!insect.g.visible) continue;

      const p = insect.phase + t * 0.65;

      insect.g.position.set(
        insect.x + Math.sin(p) * 1.2,
        0.9 + Math.sin(p * 2) * 0.35,
        insect.z + Math.cos(p) * 1.2
      );

      if (insect.wings) {
        insect.wings.forEach((w, i) => {
          w.rotation.z =
            Math.sin(t * 17) * 0.7 * (i ? 1 : -1);
        });
      }
    }
  }

  const h = String(Math.floor(gameTime / 60)).padStart(2, "0");
  const m = String(Math.floor(gameTime % 60)).padStart(2, "0");

  $("clockTime").textContent = h + ":" + m + " ▾";

  $("clockPhase").textContent =
    phaseName() + (automaticTime ? "・自動" : "・手動");

  $("timeSlider").value = Math.floor(gameTime);
}

// ==================================================
// 24. 傳送動畫
// ==================================================

// 開始相鄰島嶼的轉場。
function beginTransition(next) {
  if (
    next < 0 ||
    next >= eras.length ||
    transition
  ) return;

  target = null;
  overview = false;
  keys.clear();

  transition = {
    next,
    elapsed: 0,
    switched: false
  };

  $("nearby").style.display = "none";
  sound(880, 0.25);
}

// 更新轉場進度與攝影機。
function updateTransition(dt) {
  if (!transition) return;

  transition.elapsed += dt;
  const t = transition.elapsed;

  if (t < 0.35 && !transition.opening) {
    $("flash").style.opacity = t / 0.35;
  }

  if (t >= 0.35 && !transition.switched) {
    transition.switched = true;

    currentIsland = transition.next;

    islands[currentIsland].group.add(player);

    player.position.copy(islands[currentIsland].spawn);
    player.rotation.y = 0;

    if (pet) {
      islands[currentIsland].group.add(pet);
      pet.position.copy(player.position);
      pet.position.x += 1;
    }

    cameraFocus.copy(playerWorldPosition());
    cameraFocus.y += 0.8;

    visited.add(currentIsland);
    portalCooldown = 2;
    quizInside = false;

    updateHUD();
    saveGame();
  }

  if (t >= 0.35 && !transition.opening) {
    $("flash").style.opacity =
      Math.max(0, 1 - (t - 0.35) / 0.45);
  }

  if (t > 4.35) {
    transition = null;
    $("flash").style.opacity = 0;
  }
}

// ==================================================
// 25. 視窗及提示
// ==================================================

// 顯示指定視窗並停止移動。
function openModal(id) {
  if (activeModal) {
    $(activeModal).style.display = "none";
  }

  activeModal = id;
  $(id).style.display = "flex";
  // 書本開啟時只翻動紙張，保留固定的書脊與內容。
  if (id === "wardrobeModal") animatePaper($(id).querySelector(".book-spread"), true);
  if (id === "recordModal" || id === "timelineModal") animatePaper($(id).querySelector(".panel"), true);

  keys.clear();
  target = null;
  $("nearby").style.display = "none";
}

// 關閉視窗並清理答題狀態。
function closeModal(id) {
  $(id).style.display = "none";

  if (activeModal === id) {
    activeModal = null;
  }

  if (id === "quizModal") quizToken++;
}

function toast(text) {
  clearTimeout(toastTimer);

  $("toast").textContent = text;
  $("toast").style.opacity = 1;

  toastTimer = setTimeout(() => {
    $("toast").style.opacity = 0;
  }, 2200);
}

document.querySelectorAll("[data-close]").forEach(b => {
  b.onclick = () => closeModal(b.dataset.close);
});

function openNPC() {
  $("npcTitle").textContent = eras[currentIsland].npc;
  $("npcText").textContent = eras[currentIsland].hint;
  openModal("npcModal");
}

function openSight(sight) {
  discovered.add(currentIsland + ":" + sight.id);

  $("sightTitle").textContent = sight.name;
  $("sightText").textContent = sight.text;

  openModal("sightModal");
  updateHUD();
  saveGame();
}

// ==================================================
// 26. 答題、收藏題目、錯題本
// ==================================================

// 依時代資料建立題目介面。
// 步驟一：Fisher–Yates 洗牌，避免重複抽題及固定答案位置。
function shuffleQuestions(items) {
  const result = [...items];
  for (let i=result.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [result[i],result[j]]=[result[j],result[i]]; }
  return result;
}
let quizRound = null; // 保存本輪題目、題序及答對數。
function openQuiz(index, practiceId=null) {
  const pool=QUESTION_BANK[index];
  const questions=practiceId ? pool.filter(q=>q.id===practiceId) : shuffleQuestions(pool).slice(0,5);
  if (!questions.length) return;
  quizRound={index,questions,step:0,score:0,practice:!!practiceId};
  openModal("quizModal");
  renderQuizQuestion();
}
// 步驟二：顯示目前題目，並打亂四個選項。
function renderQuizQuestion() {
  const r=quizRound, q=r.questions[r.step], token=++quizToken;
  const options=shuffleQuestions(q.options.map((text,i)=>({text,correct:i===q.answer})));
  $("quizContent").innerHTML=`<small>${eras[r.index].name}・第 ${r.step+1}／${r.questions.length} 題</small><h3>${q.question}</h3><div id="answerList"></div><p id="quizResult"></p><div id="explanation"></div><button id="favoriteQuestion">${savedQuestions.has(q.id)?"取消收藏":"☆ 收藏題目"}</button>`;
  options.forEach((o,i)=>{const button=document.createElement("button");button.className="answer";button.textContent=`${i+1}. ${o.text}`;button.onclick=()=>answerQuiz(r,q,options,i,token);$("answerList").appendChild(button);});
  $("favoriteQuestion").onclick=()=>{if(savedQuestions.has(q.id))savedQuestions.delete(q.id);else savedQuestions.add(q.id);$("favoriteQuestion").textContent=savedQuestions.has(q.id)?"取消收藏":"☆ 收藏題目";saveGame();};
}
// 步驟三：判分、首次答對獎勵、震動及彩帶。
function answerQuiz(r,q,options,choice,token) {
  const correct=options[choice].correct;
  $("answerList").querySelectorAll("button").forEach((b,i)=>{b.disabled=true;if(options[i].correct)b.classList.add("correct");if(i===choice&&!correct)b.classList.add("wrong");});
  if(correct){r.score++;const fresh=!earnedQuestions.has(q.id);if(fresh){earnedQuestions.add(q.id);points++;}$("quizResult").textContent=fresh?"答對了！獲得1個貓咪點數":"答對了！本題已領取點數";launchConfetti();sound(880,.15);}
  else {wrongQuestions.add(q.id);$("quizResult").textContent="答錯了，正確答案是："+q.options[q.answer];$("quizModal").classList.remove("shake");void $("quizModal").offsetWidth;$("quizModal").classList.add("shake");setTimeout(()=>$("quizModal").classList.remove("shake"),650);sound(180,.22);}
  // 步驟四：最後一題完成後記錄島嶼進度；排行榜仍採七島制。
  if(!r.practice&&r.step===r.questions.length-1){quizStatus[r.index]=`${r.score}／5 題答對`;if(r.score===5){rewarded.add(r.index);}}
  updateHUD();saveGame();
  const explain=()=>{if(quizToken!==token||activeModal!=="quizModal")return;$("explanation").innerHTML=`<div class="note">${q.explanation}</div><button id="nextQuestion">${r.step+1<r.questions.length?"下一題":"查看結果"}</button>`;$("nextQuestion").onclick=()=>{r.step++;if(r.step<r.questions.length)renderQuizQuestion();else {$("quizContent").innerHTML=`<h3>本輪完成：${r.score}／${r.questions.length}</h3><p>每道新答對題目獲得1點。</p><button id="retryQuiz">再抽五題</button>`;$("retryQuiz").onclick=()=>openQuiz(r.index);}};};
  // 答題後立即顯示解析與下一題按鈕，彩帶動畫獨立播放。
  explain();
}

// ==================================================
// 27. 360度角色預覽
// ==================================================

// 建立獨立的角色預覽場景。
function createPreview(id) {
  const host = $(id);

  const s = new THREE.Scene();
  s.background = new THREE.Color(0xe8efd9);

  const c = new THREE.PerspectiveCamera(35, 1, 0.1, 50);

  c.position.set(2.5, 1.9, 4.3);
  c.lookAt(0, 0.9, 0);

  const r = new THREE.WebGLRenderer({ antialias: true });

  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  host.appendChild(r.domElement);

  s.add(new THREE.HemisphereLight(
    0xfff9e8, 0xa6bda4, 2.8
  ));

  const light = new THREE.DirectionalLight(0xffe8ca, 2);
  light.position.set(3, 6, 4);
  s.add(light);

  cylinder(s, 0.95, 1.02, 0.16,
    0xc4dba3, 0, -0.1, 0, 32);

  let model;
  let previewPet;
  let drag = false;
  let previousX = 0;
  let angle = 0;

  r.domElement.addEventListener("pointerdown", e => {
    drag = true;
    previousX = e.clientX;
    r.domElement.setPointerCapture(e.pointerId);
  });

  r.domElement.addEventListener("pointermove", e => {
    if (drag) {
      angle += (e.clientX - previousX) * 0.015;
      previousX = e.clientX;
    }
  });

  r.domElement.addEventListener("pointerup", () => {
    drag = false;
  });

  r.domElement.addEventListener("pointercancel", () => {
    drag = false;
  });

  return {
    set(data) {
      dispose(model);
      dispose(previewPet);

      model = makeChibi(data);
      s.add(model);

      if (data.pet !== null) {
        previewPet = makeCat(data.pet, true);
        s.add(previewPet);
        previewPet.position.set(0.65, 0, 0.25);
      }
    },

    render(dt) {
      if (!host.offsetWidth || !host.offsetHeight) return;

      const w = host.clientWidth;
      const h = host.clientHeight;

      const size = r.getSize(new THREE.Vector2());

      if (size.x !== w || size.y !== h) {
        r.setSize(w, h);
        c.aspect = w / h;
        c.updateProjectionMatrix();
      }

      if (!drag) angle += dt * 0.28;
      if (model) model.rotation.y = angle;

      r.render(s, c);
    }
  };
}

const startPreview = createPreview("startPreview");
const wardrobePreview = createPreview("wardrobePreview");

startPreview.set(profile);
wardrobePreview.set(profile);

function updateStartPreview() {
  profile.hair = $("hairInput").value;
  profile.bottom = $("bottomInput").value;
  startPreview.set(profile);
}

$("hairInput").onchange = updateStartPreview;
$("bottomInput").onchange = updateStartPreview;

// ==================================================
// 28. 魔法書開場
// ==================================================

$("openBook").onclick = () => {
  $("cover").classList.add("open");
  sound(440, 0.18);
};

// 播放魔法書動畫並進入遊戲。
function travelOpening(continuing = false) {
  // 先確認伺服器接受原暱稱，再播放原有開場動畫。
  requestAdmission(continuing);
}
function enterAfterAdmission(continuing = false) {
  if ($("book").classList.contains("travel")) return;
  $("startBtn").disabled = true;
  $("continueBtn").disabled = true;

  $("book").classList.add("travel");

  sound(523, 0.2);
  setTimeout(() => sound(659, 0.2), 100);
  setTimeout(() => sound(784, 0.2), 200);

  // 魔法光從書脊向外擴散，先出現金色光環與星塵，再覆蓋畫面。
  const light = document.createElement("div");
  light.className = "openingFlash magicOpening";
  light.setAttribute("aria-hidden", "true");
  const rect = $("book").getBoundingClientRect();
  light.style.setProperty("--origin-x", `${rect.left + rect.width / 2}px`);
  light.style.setProperty("--origin-y", `${rect.top + rect.height / 2}px`);
  light.innerHTML = '<div class="magicAura"></div><div class="magicRing"></div><div class="magicRing second"></div><div class="magicCore"></div><div class="magicVeil"></div>';
  // 星塵從書本中心向四周飛散，每顆星有不同方向與距離。
  for (let i = 0; i < 32; i++) {
    const star = document.createElement("i");
    star.className = "magicStar";
    const angle = i * Math.PI * 2 / 32;
    const distance = 90 + (i % 7) * 42;
    star.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    star.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    star.style.setProperty("--delay", `${(i % 5) * 24}ms`);
    light.append(star);
  }
  document.body.append(light);
  // 等待光芒擴散至全畫面，再切換至島嶼。
  const fadeIn = light.querySelector(".magicVeil").animate([{opacity:0,offset:0},{opacity:0,offset:.52},{opacity:1,offset:1}], {duration:620,easing:"linear",fill:"forwards"});
  fadeIn.finished.then(() => {
    $("opening").style.display = "none";

    started = true;
    rebuildPlayer();

    player.position.copy(islands[currentIsland].spawn);

    cameraFocus.copy(playerWorldPosition());
    cameraFocus.y += 0.8;

    visited.add(currentIsland);
    updateHUD();

    beginTransition(currentIsland);
    // 白光完全覆蓋時切換場景；獨立淡出避免重複閃爍。
    if(transition){ transition.elapsed=0.35; transition.opening=true; }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const fadeOut=light.animate([{opacity:1},{opacity:0}],{duration:380,easing:"ease-out",fill:"forwards"});
      fadeOut.finished.then(()=>light.remove());
    }));

    saveGame();

    if (!continuing) {
      setTimeout(() => {
        if (!activeModal) openModal("helpModal");
      }, 3400);
    }
  });
}

$("startBtn").onclick = () => {
  const name = $("nameInput").value.trim();

  if (!name) {
    toast("請先在書上寫下你的名字");
    return;
  }

  if (localStorage.getItem(SAVE_KEY)) {
    if (!confirm("開始新旅程將覆蓋目前存檔，確定嗎？")) {
      return;
    }
  }

  profile = {
    name,
    hair: $("hairInput").value,
    bottom: $("bottomInput").value,
    clothes: COLORS.white,
    bag: null,
    pet: null
  };

  currentIsland = 0;
  points = 0;
  gameTime = 480;

  owned.clear();
  captured.clear();
  rewarded.clear();
  earnedQuestions.clear();
  visited.clear();
  discovered.clear();
  savedQuestions.clear();
  wrongQuestions.clear();

  quizStatus = Array(7).fill("未作答");

  islands.forEach(createWildCats);

  travelOpening(false);
};

// ==================================================
// 29. 商店與背包
// ==================================================

// 建立免費的初始造型。
function basicItems(type) {
  const data = {
    hair: [
      ["基本短髮", "short"],
      ["基本長髮", "long"]
    ],
    clothes: [
      ["基本白色上衣", COLORS.white]
    ],
    bag: [
      ["不使用背包", null]
    ],
    pet: [
      ["不攜帶寵物", null]
    ]
  };

  return data[type].map((a, i) => ({
    id: "basic-" + type + i,
    name: a[0],
    type,
    value: a[1],
    basic: true
  }));
}

// 初始化商店或背包介面。
function openWardrobe(mode) {
  wardrobeMode = mode;
  selectedCategory = "hair";
  selectedItem = null;

  $("wardrobeTitle").textContent =
    mode === "shop"
      ? eras[currentIsland].shop
      : "旅行者背包";

  wardrobePreview.set(profile);
  $("selectedName").textContent = "選擇左側的造型";
  $("equipBtn").disabled = true;
  $("equipBtn").textContent = "請選擇商品";

  renderItems();
  openModal("wardrobeModal");
}

// 依分類及擁有狀態產生商品清單。
function renderItems() {
  // 同步側邊書籤的選取狀態。
  document.querySelectorAll("#wardrobeModal [data-tab]").forEach(b => {
    b.classList.toggle("active-tab", b.dataset.tab === selectedCategory);
  });
  $("wardrobePoints").textContent =
    "🐾 可用點數：" + points;

  $("itemList").innerHTML = "";

  let list;

  if (wardrobeMode === "shop") {
    list = products.filter(p =>
      p.island === currentIsland &&
      p.type === selectedCategory
    );
  } else {
    list = [
      ...basicItems(selectedCategory),
      ...products.filter(p =>
        owned.has(p.id) &&
        p.type === selectedCategory
      )
    ];
  }

  if (!list.length) {
    $("itemList").textContent = "這裡目前沒有此類商品。";
  }

  for (const item of list) {
    const button = document.createElement("button");
    button.className = "item";

    button.textContent = item.name +
      (item.basic || owned.has(item.id)
        ? "・已擁有"
        : `・${item.price}點`);

    button.dataset.itemId = item.id;
    button.onclick = () => selectItem(item);
    $("itemList").appendChild(button);
  }

  if (wardrobeMode === "bag" && selectedCategory === "clothes") {
    const button = document.createElement("button");

    button.textContent = profile.bottom === "skirt"
      ? "更換為短褲" : "更換為裙子";

    button.onclick = () => {
      profile.bottom =
        profile.bottom === "skirt" ? "shorts" : "skirt";

      rebuildPlayer();
      wardrobePreview.set(profile);
      renderItems();
      saveGame();
    };

    $("itemList").appendChild(button);
  }
}

// 試穿商品並更新兌換按鈕。
function selectItem(item) {
  // 標記目前試穿的商品，方便辨識。
  document.querySelectorAll("#itemList [data-item-id]").forEach(b => {
    b.classList.toggle("selected-item", b.dataset.itemId === String(item.id));
  });
  selectedItem = item;

  const previewData = {
    ...profile,
    [item.type]: item.value
  };

  wardrobePreview.set(previewData);

  $("selectedName").textContent = item.name;

  $("equipBtn").disabled = false;

  $("equipBtn").textContent =
    item.basic || owned.has(item.id)
      ? "穿戴"
      : `兌換並穿戴（${item.price}點）`;
}

$("equipBtn").onclick = () => {
  if (!selectedItem) return;

  const item = selectedItem;

  if (!item.basic && !owned.has(item.id)) {
    if (points < item.price) {
      toast("貓咪點數不足");
      return;
    }

    points -= item.price;
    owned.add(item.id);
    toast("成功兌換 " + item.name);
  }

  profile[item.type] = item.value;

  rebuildPlayer();
  wardrobePreview.set(profile);

  renderItems();
  selectItem(item);
  updateHUD();
  saveGame();
};

document.querySelectorAll("[data-tab]").forEach(b => {
  b.onclick = () => {
    // 切換書籤時重新播放翻頁動畫。
    animatePaper(document.querySelector(".book-spread"));
    $("selectedName").textContent = "選擇左側的造型";
    selectedCategory = b.dataset.tab;
    selectedItem = null;
    $("equipBtn").disabled = true;
  $("equipBtn").textContent = "請選擇商品";
    wardrobePreview.set(profile);
    renderItems();
  };
});

// ==================================================
// 30. 集點卡及歷史圖鑑
// ==================================================

function openRecord(title, html) {
  $("recordTitle").textContent = title;
  $("recordContent").innerHTML = html;
  openModal("recordModal");
  // 開書動畫由 openModal 統一處理，避免重複播放。
}

function showStampCard() {
  let html = `
    <p>累計收集：${captured.size + earnedQuestions.size}／161</p>
    <p>目前點數：${points}　已兌換：${owned.size}／21</p>
  `;

  eras.forEach((era, index) => {
    html += `<div class="stampRow">
      <strong style="width:150px">${era.name}</strong>`;

    for (let i = 0; i < 3; i++) {
      html += `<span class="stamp ${
        captured.has(index * 3 + i) ? "active" : ""
      }">🐾</span>`;
    }

    html += `<span>答對題庫 ${QUESTION_BANK[index].filter(q=>earnedQuestions.has(q.id)).length}／20</span>`;

    html += "</div>";
  });

  openRecord("🐾 貓咪集點卡", html);
}

function showNotes() {
  let html = `<p>歷史圖鑑：${discovered.size}／49</p>`;

  eras.forEach((era, index) => {
    html += `<h3>${era.name}</h3>`;

    era.sights.forEach((sight, i) => {
      html += discovered.has(index + ":" + i)
        ? `<div class="note">
            <strong>${sight[0]}</strong><br>${sight[1]}
           </div>`
        : `<p><small>🔒 尚未探索的景物</small></p>`;
    });
  });

  openRecord("歷史圖鑑", html);
}

function showQuestionRecord(set, title) {
  let html = "";

  for (const id of set) {
    const index=Number(String(id).split(":")[0]);
    const era=eras[index];
    const q=QUESTION_BANK[index]?.find(q=>q.id===id);
    if(!q)continue;

    html += `
      <div class="note">
        <small>${era.name}</small>
        <h3>${q.question}</h3>
        ${q.options.map((o, i) =>
          `<div>${i + 1}. ${o}</div>`
        ).join("")}
        <p>正確答案：${q.options[q.answer]}</p>
        <p>${q.explanation}</p>
        <button data-practice="${id}">重新練習</button>
        <button data-remove-question="${id}">移除此紀錄</button>
      </div>
    `;
  }

  openRecord(title, html || "<p>目前還沒有紀錄。</p>");

  document.querySelectorAll("[data-practice]").forEach(b => {
    b.onclick = () => openQuiz(Number(b.dataset.practice.split(":")[0]),b.dataset.practice);
  });

  document.querySelectorAll("[data-remove-question]").forEach(b => {
    b.onclick = () => {
      set.delete(b.dataset.removeQuestion);
      saveGame();
      showQuestionRecord(set, title);
    };
  });
}

function showTimeline() {
  $("timelineContent").innerHTML = eras.map((era, i) => `
    <div class="timelineEntry ${i === currentIsland ? "current" : ""}">
      <strong>${i + 1}. ${era.name}</strong>
      <p style="margin:4px 0">${era.year}</p>
      <small>
        ${i === currentIsland
          ? "目前所在時代"
          : visited.has(i) ? "已到訪" : "尚未到訪"}
        ・${quizStatus[i]}
      </small>
    </div>
  `).join("");

  openModal("timelineModal");
}

// ==================================================
// 31. HUD與按鈕
// ==================================================

// 更新玩家資訊與學習進度。
function updateHUD() {
  $("playerInfo").textContent =
    "旅行者：" + (profile.name || "尚未命名");

  const era = eras[currentIsland];

  const catCount = [0, 1, 2].filter(i =>
    captured.has(currentIsland * 3 + i)
  ).length;

  $("progressInfo").innerHTML = `
    <strong>${era.name}</strong><br>
    ${era.year}<br>
    🐾 貓咪點數：${points}<br>
    島上貓咪：${catCount}／3<br>
    歷史考驗：${quizStatus[currentIsland]}<br>
    歷史圖鑑：${discovered.size}／49<br>
    探索島嶼：${visited.size}／7
  `;
}

$("bagBtn").onclick = () => openWardrobe("bag");
$("timelineBtn").onclick = showTimeline;
$("helpBtn").onclick = () => openModal("helpModal");

$("stampBtn").onclick = showStampCard;
$("notesBtn").onclick = showNotes;

$("questionsBtn").onclick = () => {
  showQuestionRecord(savedQuestions, "收藏題目");
};

$("wrongBtn").onclick = () => {
  showQuestionRecord(wrongQuestions, "錯題本");
};

$("overviewBtn").onclick = () => {
  overview = !overview;
  viewSize = overview ? 205 : 35;
  $("overviewBtn").textContent =
    overview ? "返回島嶼" : "群島視野";
};

$("resetCamera").onclick = () => {
  overview = false;
  viewSize = 35;
  cameraAngle = 35;
  cameraYaw = 42;
  $("overviewBtn").textContent = "群島視野";
};

$("clockTime").onclick = () => {
  const el = $("clockDetail");
  el.style.display =
    el.style.display === "block" ? "none" : "block";
};

$("timeSlider").oninput = e => {
  automaticTime = false;
  gameTime = Number(e.target.value);
};

document.querySelectorAll("[data-time]").forEach(b => {
  b.onclick = () => {
    automaticTime = false;
    gameTime = Number(b.dataset.time);
  };
});

$("autoTime").onclick = () => {
  automaticTime = true;
};

// ==================================================
// 32. 本機儲存及讀取
// ==================================================

// 將遊戲狀態序列化至本機儲存。
function saveGame() {
  if (!started) return;

  const data = {
    profile,
    currentIsland,
    points,
    owned: [...owned],
    captured: [...captured],
    rewarded: [...rewarded],
    earnedQuestions: [...earnedQuestions],
    visited: [...visited],
    discovered: [...discovered],
    savedQuestions: [...savedQuestions],
    wrongQuestions: [...wrongQuestions],
    quizStatus,
    gameTime,
    automaticTime
  };

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("無法儲存進度", error);
    toast("瀏覽器無法儲存進度");
  }
}

// 讀取本機存檔並還原狀態。
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;

    const d = JSON.parse(raw);

    if (!d.profile?.name) return false;

    profile = {
      ...profile,
      ...d.profile
    };

    currentIsland = clamp(d.currentIsland || 0, 0, 6);
    points = Math.max(0, d.points || 0);

    owned = new Set(d.owned || []);
    captured = new Set(d.captured || []);
    rewarded = new Set(d.rewarded || []);
    earnedQuestions = new Set(d.earnedQuestions || []);
    if(!d.earnedQuestions){ // 舊版每島3點，保留舊點數並抵扣三題獎勵。
      for(const i of rewarded)for(const q of QUESTION_BANK[i].slice(0,3))earnedQuestions.add(q.id);
    }
    visited = new Set(d.visited || []);
    discovered = new Set(d.discovered || []);
    savedQuestions = new Set((d.savedQuestions || []).filter(x=>typeof x==="string"));
    wrongQuestions = new Set((d.wrongQuestions || []).filter(x=>typeof x==="string"));

    quizStatus = d.quizStatus || Array(7).fill("未作答");

    gameTime = d.gameTime ?? 480;
    automaticTime = d.automaticTime ?? true;

    islands.forEach(createWildCats);

    return true;

  } catch (error) {
    console.warn(error);
    return false;
  }
}

try {
  if (localStorage.getItem(SAVE_KEY)) {
    $("continueBtn").style.display = "inline-block";
  }
} catch (error) {
  console.warn(error);
}

$("continueBtn").onclick = () => {
  if (loadGame()) {
    travelOpening(true);
  } else {
    toast("無法讀取存檔");
  }
};

$("saveBtn").onclick = () => {
  saveGame();
  toast("已執行進度儲存");
};

window.addEventListener("beforeunload", saveGame);

setInterval(() => {
  if (started) saveGame();
}, 15000);

// ==================================================
// 33. 簡易音效
// 不需要外部音訊檔案
// ==================================================

let audioContext;

function sound(frequency, duration) {
  // 步驟六：關閉音效時略過音效播放。
  if (!soundSettings.effects) return;
  try {
    const AudioClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioClass) return;

    audioContext ||= new AudioClass();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(
      0.055 * soundSettings.effects / 100, audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001 * soundSettings.effects / 100,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);

  } catch (error) {
    console.warn(error);
  }
}

// ==================================================
// 34. p5.js 彩帶與畫面標籤
// ==================================================

function launchConfetti() {
  confetti = [];

  for (let i = 0; i < 160; i++) {
    confetti.push({
      x: random(0, innerWidth),
      y: random(-innerHeight, -20),
      vx: random(-40, 40),
      vy: random(200, 500),
      r: random(0, TAU),
      color: [
        "#F2AFC1",
        "#F8D57D",
        "#9DCB8A",
        "#A8CFEA",
        "#C5B2E7"
      ][i % 5],
      life: 3
    });
  }
}

function project(position) {
  const v = position.clone().project(camera);

  return {
    x: (v.x + 1) / 2 * innerWidth,
    y: (-v.y + 1) / 2 * innerHeight,
    visible:
      v.z > -1 && v.z < 1 &&
      Math.abs(v.x) < 1.2 &&
      Math.abs(v.y) < 1.2
  };
}

function label(p, position, text, color = "#615647") {
  const s = project(position);

  if (!s.visible) return;

  p.push();
  p.textSize(13);
  p.textAlign(p.CENTER, p.CENTER);

  const w = p.textWidth(text) + 20;

  p.noStroke();
  p.fill(255, 250, 235, 235);
  p.rect(s.x - w / 2, s.y - 13, w, 26, 9);

  p.fill(color);
  p.text(text, s.x, s.y);
  p.pop();
}

function localToWorld(island, x, y, z) {
  return island.group.localToWorld(
    new THREE.Vector3(x, y, z)
  );
}

// 繪製場景中的文字標籤。
function drawLabels(p) {
  if (!started || transition) return;

  // 群島視野只顯示時代名稱
  if (overview || viewSize > 65) {
    for (const island of islands) {
      label(
        p,
        localToWorld(island, 0, 5, 0),
        eras[island.index].name
      );
    }
    return;
  }

  const island = islands[currentIsland];

  // 顯示同島遠端角色名稱。
  for (const [id,peer] of remoteModels) {
    if (peer.model.parent === island.group) {label(p, localToWorld(island, peer.model.position.x, 2.35, peer.model.position.z), peer.name, "#376e9b"); if((typingPeers.get(id)||0)>Date.now())label(p,localToWorld(island,peer.model.position.x,3.65,peer.model.position.z),"● ● ●","#376e9b");}
  }

  if(localTypingUntil>Date.now()&&player)label(p,localToWorld(island,player.position.x,3.65,player.position.z),"● ● ●","#376e9b");
  // 中距離只顯示重要地點
  for (const portal of island.portals) {
    label(
      p,
      localToWorld(island, portal.x, 3.5, portal.z),
      portal.direction < 0 ? "PAST・過去" : "FUTURE・未來",
      portal.direction < 0 ? "#d66d76" : "#438ebc"
    );
  }

  label(
    p,
    localToWorld(island, island.quiz.x, 2.8, island.quiz.z),
    rewarded.has(currentIsland) ? "✓ 已完成" : "歷史考驗"
  );

  label(
    p,
    localToWorld(island,
      island.shop.position.x, 4.7,
      island.shop.position.z),
    eras[currentIsland].shop
  );

  // 靠近時才顯示小標籤
  if (viewSize < 43) {
    for (const sight of island.sights) {
      if (distLocal(player, sight.x, sight.z) < 5) {
        label(
          p,
          localToWorld(island, sight.x, 1.5, sight.z),
          "📖 " + sight.name
        );
      }
    }

    for (const cat of island.cats) {
      if (distLocal(player, cat.g.position.x, cat.g.position.z) < 4) {
        label(
          p,
          localToWorld(island,
            cat.g.position.x, 1.1, cat.g.position.z),
          "🐾"
        );
      }
    }

    if (distLocal(player, island.npc.position.x, island.npc.position.z) < 6) {
      label(
        p,
        localToWorld(island,
          island.npc.position.x, 2.1,
          island.npc.position.z),
        eras[currentIsland].npc
      );
    }
  }
}

// 繪製時代轉場標題。
function drawTransition(p) {
  if (!transition?.switched) return;
  const t = transition.elapsed - 0.35;
  const alpha = Math.min(1,t/0.45) * (1-smooth((t-2.4)/0.9));
  if(alpha<=0)return;
  const x=p.width/2,y=p.height*0.19;
  p.push(); p.textAlign(p.CENTER,p.CENTER); p.noStroke();
  p.fill(255,249,232,alpha*235); p.rect(x-Math.min(330,p.width*.46),y-68,Math.min(660,p.width*.92),136,12);
  p.fill(145,111,69,alpha*255); p.textSize(13); p.text('—  CHAPTER '+String(currentIsland+1).padStart(2,'0')+'  —',x,y-43);
  p.fill(73,60,44,alpha*255); p.textSize(Math.min(48,p.width/13)); p.text(eras[currentIsland].name,x,y);
  p.textSize(17); p.text(eras[currentIsland].year,x,y+43); p.pop();
}

// 更新並繪製答對彩帶。
function drawConfetti(p, dt) {
  confetti = confetti.filter(c => c.life > 0);

  for (const c of confetti) {
    c.life -= dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.r += dt * 4;

    p.push();
    p.translate(c.x, c.y);
    p.rotate(c.r);
    p.noStroke();
    p.fill(c.color);
    p.rect(-4, -6, 8, 12, 2);
    p.pop();
  }
}

// ==================================================
// 35. 場景動畫
// ==================================================

// 更新場景動態效果。
function updateScenery(dt, t) {
  for (const island of islands) {
    for (const portal of island.portals) {
      portal.ring.rotation.z += dt * 0.6;

      portal.base.material.emissiveIntensity =
        1.4 + Math.sin(t * 3) * 0.35;

      portal.beam.material.opacity =
        0.13 + Math.sin(t * 2) * 0.035;

      portal.particles.forEach((particle, i) => {
        const a = t + i / 14 * TAU;

        particle.position.set(
          Math.cos(a) * 0.95,
          (t * 0.9 + i * 0.25) % 3.5,
          Math.sin(a) * 0.95
        );
      });
    }

    const gem = island.quiz.gem;

    gem.rotation.y += dt * 0.8;
    gem.position.y = 1.1 + Math.sin(t * 2) * 0.15;

    gem.material.color.set(
      rewarded.has(island.index) ? 0x9dd88b : 0xffd16e
    );

    for (const d of island.waterfalls) {
      d.position.y -= dt * 3.5;
      if (d.position.y < -11) d.position.y = 0;
    }
  }

  for (const cloud of clouds) {
    cloud.position.x += dt * 0.25;

    if (cloud.position.x > 170) {
      cloud.position.x = -170;
    }
  }
}

// ==================================================
// 36. p5.js 主程式
// ==================================================

new p5(p => {
  let elapsed = 0;

  p.setup = () => {
    const c = p.createCanvas(innerWidth, innerHeight);
    c.parent("hud");

    p.pixelDensity(1);
    p.frameRate(60);

    cameraFocus.copy(playerWorldPosition());
    updateHUD();
  };

  p.draw = () => {
    const dt = Math.min(p.deltaTime / 1000, 0.05);

    elapsed += dt;

    // 步驟一：更新時間與日夜光影。
    updateTime(dt, elapsed);
    updateTransition(dt);

    if (started) {
      updatePlayer(dt, elapsed);

      if (!activeModal) {
        updateCreatures(dt, elapsed);
      }
    }

    // 步驟二：更新景物與攝影機。
    updateScenery(dt, elapsed);
    updateCamera(dt);

    // 多人角色在每一幀更新，不依賴收到封包的瞬間。
    updateRemotePlayers(dt, elapsed);

    // 步驟三：使用 Three.js 繪製 3D 場景。
    renderer.render(scene, camera);

    // 步驟四：清除上一幀的 p5.js 透明介面。
    p.clear();

    // 步驟五：繪製標籤、章節標題與彩帶。
    drawLabels(p);
    drawTransition(p);
    drawConfetti(p, dt);

    if (!started) {
      startPreview.render(dt);
    }

    if (activeModal === "wardrobeModal") {
      wardrobePreview.render(dt);
    }
  };

  p.windowResized = () => {
    p.resizeCanvas(innerWidth, innerHeight);

    renderer.setSize(innerWidth, innerHeight);

    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
});


// 步驟二：取得左側資訊面板、內容區與收合按鈕。
const infoPanel = $("info");
const infoBody = $("infoBody");
const infoToggle = $("infoToggle");
// 步驟三：點擊按鈕時切換面板狀態，不影響遊戲進度。
infoToggle.addEventListener("click", () => {
  const collapsed = infoPanel.classList.toggle("infoCollapsed"); // 切換收合樣式。
  infoBody.hidden = collapsed; // 隱藏或顯示原本的內容。
  infoToggle.textContent = collapsed ? "›" : "‹"; // 更新箭頭方向。
  infoToggle.setAttribute("aria-expanded", String(!collapsed)); // 更新無障礙狀態。
  const hint = collapsed ? "展開個人資訊" : "收合個人資訊"; // 設定操作提示。
  infoToggle.setAttribute("aria-label", hint); // 更新按鈕名稱。
  infoToggle.title = hint; // 更新滑鼠提示。
});


// ==================================================
// 37. 老師共用伺服器：連線、玩家同步及群聊
// ==================================================
const SERVER_URL = 'https://cfchen58.synology.me:3443'; // 保持老師指定網址。
const ROOM = 'sakura950421-cat-time-island-v1'; // 本作品固定識別碼。
const peerStates = new Map(); // 儲存本作品額外的島嶼與造型資料。
const remoteModels = new Map(); // 遠端角色及其目標位置。
let remoteRows = []; // 最近一次完整玩家名單。
let connectRequested = false; // 避免重複建立連線。
// 步驟一：建立可收合的交流面板，不改原有介面。
const netPanel = document.createElement('details');
netPanel.className = 'networkPanel';
netPanel.innerHTML = '<summary>多人交流</summary><div class="networkBody"><div id="netStatus">等待連線</div><div id="netRoster"></div><div id="netChat" aria-live="polite"></div><div class="networkInput"><input id="netText" maxlength="120" placeholder="群聊"><button id="netSend">傳送</button></div><small>使用專屬房間參數；隔離效果仍須實際測試。</small></div>';
document.body.append(netPanel);
const netStatus = $('netStatus');
// 步驟二：依照老師範例解析 players 陣列與額外狀態。
// 將老師模組傳回的識別碼統一為字串，兼容物件形式。
function senderId(from){return String(from?.id ?? from?.socketId ?? from ?? '');}
function normalizePeer(r) {
  const extra = peerStates.get(String(r.id)); // 讀取自訂島嶼資料。
  return {id:String(r.id),name:String(r.name??'玩家'),me:r.me===true,x:r.x,z:r.z,facing:r.r??0,character:Number.isInteger(r.look)?r.look:0,island:extra?.island??0,look:extra?.look,petPosition:extra?.petPosition}; // 未收到島別時只在第一島顯示。
}
function normalizedName(v){return String(v??'').trim().normalize('NFKC').toLowerCase();} // 統一名稱格式。
function isSelf(r){return r.me||r.id===String(MP?.me);} // 依老師模組辨識自己。
function nameTaken(name){return remoteRows.some(r=>!isSelf(r)&&normalizedName(r.name)===normalizedName(name));} // 檢查已知名稱。
// 加入前等待老師模組的玩家名單，不能在尚未連線時用空名單判斷。
let admission = null;
let rejectedName = false;
function admissionNotice(text){$('joinNotice').textContent=text;}
function unlockAdmission(){ $('startBtn').disabled=false; $('continueBtn').disabled=false; }
function rejectAdmission(text,duplicate=false){
  if(!admission)return;
  clearTimeout(admission.timer); admission=null; rejectedName=duplicate;
  admissionNotice(text); unlockAdmission();
  // 若原版模組提供離線方法，釋放暫時加入的名稱；不修改模組。
  if(typeof MP?.disconnect==='function'){try{MP.disconnect();}catch(error){console.warn(error);}}
  if(duplicate){$('nameInput').value='';$('nameInput').focus();}
}
function requestAdmission(continuing){
  if(admission||started)return;
  const name=String(profile.name??'').trim();
  if(!name||[...name].length>12){admissionNotice('暱稱必須為 1 至 12 個字。');return;}
  if(!MP){admissionNotice('多人模組未載入，請重新整理後再試。');return;}
  if(nameTaken(name)){admissionNotice('此暱稱已被使用，請更換名稱。');rejectedName=true;return;}
  $('startBtn').disabled=true; $('continueBtn').disabled=true;
  admissionNotice('正在確認暱稱及多人連線…');
  remoteRows=[];
  admission={name,continuing,timer:setTimeout(()=>rejectAdmission('無法確認暱稱，請重新整理或稍後重試。'),12000)};
  const look=(profile.hair==='long'?1:0)+(profile.bottom==='skirt'?2:0);
  try{MP.connect(SERVER_URL,{name,look,room:ROOM});}catch(error){rejectAdmission('連線失敗，請稍後重試。');console.warn(error);}
}
function checkAdmission(){
  if(!admission)return;
  const self=remoteRows.find(isSelf);
  if(!self)return;
  // 伺服器若自動加上數字改名，也不允許進入地圖。
  if(normalizedName(self.name)!==normalizedName(admission.name)||nameTaken(admission.name)){
    rejectAdmission('此暱稱已被使用，請更換名稱。',true);return;
  }
  if(!MP.joined)return;
  const continuing=admission.continuing;clearTimeout(admission.timer);admission=null;connectRequested=true;rejectedName=false;
  admissionNotice('');enterAfterAdmission(continuing);
}
// 繼續存檔遇到名稱衝突時，允許改名而不清除原有進度。
const previousContinue=$('continueBtn').onclick;
$('continueBtn').onclick=()=>{
  if(!rejectedName){previousContinue();return;}
  const name=$('nameInput').value.trim();
  if(!name||[...name].length>12){admissionNotice('請輸入新的暱稱，再按繼續上次旅程。');return;}
  if(loadGame()){profile.name=name;travelOpening(true);}else admissionNotice('無法讀取存檔。');
};
// 步驟五：每幀更新遠端角色，依島嶼資料決定是否顯示。
function updateRemotePlayers(dt,t){
  const visible=new Set();
  if(started&&MP?.joined){for(const r of remoteRows){
    if(isSelf(r)||!Number.isFinite(r.x)||!Number.isFinite(r.z)||r.island!==currentIsland)continue;
    // 老師若只廣播 x、z，採目前島嶼的局部座標顯示；不宣稱已同步真實島別。
    if(!insideIsland(r.x,r.z,currentIsland,0))continue;
    visible.add(r.id);
    let peer=remoteModels.get(r.id);
    const look={hair:r.character%2?'long':'short',bottom:r.character>=2?'skirt':'shorts',clothes:0x91b9d1,bag:null,pet:null,...(r.look&&typeof r.look==='object'?r.look:{})};
    const sig=JSON.stringify(look);
    if(!peer||peer.sig!==sig){if(peer){dispose(peer.model);dispose(peer.pet);}const model=makeChibi(look);model.position.set(r.x,terrainHeight(r.x,r.z),r.z);peer={model,sig,name:r.name,pet:look.pet!=null?makeCat(look.pet,true):null};remoteModels.set(r.id,peer);}
    const m=peer.model;peer.name=r.name;
    if(m.parent!==islands[currentIsland].group){islands[currentIsland].group.add(m);m.position.set(r.x,terrainHeight(r.x,r.z),r.z);}
    const moving=Math.hypot(m.position.x-r.x,m.position.z-r.z)>.035;
    const a=1-Math.exp(-dt*15);m.position.x=lerp(m.position.x,r.x,a);m.position.z=lerp(m.position.z,r.z,a);m.position.y=terrainHeight(m.position.x,m.position.z);
    if(Number.isFinite(r.facing))m.rotation.y=r.facing;
    walkAnimation(m,t,moving);
    // 寵物跟隨遠端角色，優先使用同步座標。
    if(peer.pet){const q=r.petPosition;const px=Number.isFinite(q?.x)?q.x:m.position.x+1;const pz=Number.isFinite(q?.z)?q.z:m.position.z;if(peer.pet.parent!==islands[currentIsland].group){islands[currentIsland].group.add(peer.pet);peer.pet.position.set(px,terrainHeight(px,pz),pz);}peer.pet.position.x=lerp(peer.pet.position.x,px,a);peer.pet.position.z=lerp(peer.pet.position.z,pz,a);peer.pet.position.y=terrainHeight(peer.pet.position.x,peer.pet.position.z);peer.pet.rotation.y=m.rotation.y;}
  }}
  for(const [id,peer] of remoteModels)if(!visible.has(id)){dispose(peer.model);dispose(peer.pet);remoteModels.delete(id);}
}
// 步驟六：保留已驗證可用的純文字群聊。
function chatText(v,depth=0){if(v==null||depth>5)return '';if(typeof v==='string'){if(/^[{\[]/.test(v)){try{return chatText(JSON.parse(v),depth+1)||v;}catch{}}return v;}return typeof v==='object'?chatText(v.text??v.message??v.msg??v.content??v.data,depth+1):'';}
function addNetworkChat(d,message){const text=chatText(message??d);if(!text)return;const sender=message!==undefined&&typeof d==='string'?d:d?.nickname??d?.name??d?.nick??d?.from??d?.sender??'玩家';const line=document.createElement('div');line.textContent=String(sender)+'：'+text;$('netChat').append(line);while($('netChat').children.length>50)$('netChat').firstChild.remove();$('netChat').scrollTop=$('netChat').scrollHeight;}
$('netSend').onclick=()=>{const text=$('netText').value.trim();if(!text)return;if(!MP?.joined){toast('尚未加入伺服器，請稍後再試');return;}MP.chat(text);$('netText').value='';};
for(const event of ['keydown','keyup'])$('netText').addEventListener(event,e=>{e.stopPropagation();if(event==='keydown'&&e.key==='Enter')$('netSend').click();});
// 步驟七：完全依照老師範例註冊事件，再呼叫 connect。
if(MP){
  MP.on('status',(state,text)=>{netStatus.textContent=text||state;if(state!=='online'){remoteRows=[];peerStates.clear();}}); // 更新連線狀態。
  MP.on('players',rows=>{ // 接收老師模組提供的玩家陣列。
    if(!Array.isArray(rows))return; // 不接受錯誤格式。
    remoteRows=rows.filter(r=>r&&r.id!==undefined).map(normalizePeer); // 使用老師的 id、me、look、r 欄位。
    const ids=new Set(remoteRows.map(r=>r.id)); // 建立在線名單。
    // 名單與自訂事件可能交錯抵達，保留短期快取，避免提前刪除。
    for(const [id,state] of peerStates)if(!ids.has(id)&&Date.now()-(state.receivedAt||0)>15000)peerStates.delete(id); // 清除離線資料。
    $('netRoster').textContent='房間玩家：'+remoteRows.map(r=>r.name+(isSelf(r)?'（你）':'')).join('、');
    checkAdmission(); // 顯示名單。
  });
  MP.on('chat',addNetworkChat); // 老師範例使用 chat 事件接收文字。
  MP.onMessage('cat_time_island_state_v1',(data,from)=>{
    from=senderId(from);
    if(data?.request===true&&data.room===ROOM&&String(data.to)===String(MP.me)){publishPeerState();return;}
    if(!from)return; // 使用老師範例的自訂事件介面。
    if(!data||data.room!==ROOM||from===undefined||String(from)===String(MP.me)||!Number.isInteger(data.island)||data.island<0||data.island>6)return; // 驗證島嶼資料。
    const look=data.look||{}; // 讀取角色外觀。
    peerStates.set(String(from),{receivedAt:Date.now(),island:data.island,look:{hair:typeof look.hair==='string'?look.hair:'short',bottom:look.bottom==='skirt'?'skirt':'shorts',clothes:Number.isInteger(look.clothes)?look.clothes:0x91b9d1,bag:look.bag??null,pet:look.pet??null},petPosition:data.petPosition,progress:data.progress,socialKey:typeof data.socialKey==='string'?data.socialKey:null});
    if(data.typing===true)typingPeers.set(String(from),Date.now()+2500);else typingPeers.delete(String(from)); // 保存額外狀態。
    const row=remoteRows.find(r=>r.id===String(from)); // 找到對應角色。
    if(row){Object.assign(row,peerStates.get(String(from)));}
    if(openProfileId===String(from))refreshProfileBook();
    if(pendingProfileInvites.has(String(from))&&peerKey(from)){pendingProfileInvites.delete(String(from));inviteProfile(from);} // 即時更新島嶼與造型。
  });
  let lastExtra=0; // 限制額外訊息頻率。
  setInterval(()=>{ // 每0.1秒同步位置。
    if(admission)checkAdmission(); // 等待名單與加入狀態。
    if(!started||!player)return; // 等待遊戲開始。
    if(!connectRequested){ // 首次進入時才加入房間。
      connectRequested=true; // 避免重複連線。
      const name=[...profile.name.trim()].slice(0,12).join('')||'小旅人'; // 設定暱稱。
      const look=(profile.hair==='long'?1:0)+(profile.bottom==='skirt'?2:0); // 設定數字角色編號。
      MP.connect(SERVER_URL,{name,look,room:ROOM}); // 使用老師原版的三個加入欄位。
    }
    if(!MP.joined)return; // 等待模組確認加入。
    MP.move(player.position.x,player.position.z,player.rotation.y); // 使用老師範例的三個位置參數，而非物件。
    if(Date.now()-lastExtra>=1000){ // 每秒傳送一次額外狀態。
      lastExtra=Date.now(); // 更新傳送時間。
      publishPeerState(); // 定時傳送公開旅行統計。
    }
  },100);
}else netStatus.textContent='老師的 mp.js 未載入，仍可單人遊玩'; // 顯示載入失敗提示。

// 統一公開狀態傳送入口，供定時同步及主動查詢使用。
function publishPeerState(){
  if(!started||!MP?.joined)return;
  try{saveSocial(); MP.send('cat_time_island_state_v1',{room:ROOM,island:currentIsland,look:{hair:profile.hair,bottom:profile.bottom,clothes:profile.clothes,bag:profile.bag,pet:profile.pet},petPosition:pet?{x:pet.position.x,z:pet.position.z}:null,socialKey:localSocialKey(),typing:localTypingUntil>Date.now(),progress:{cats:captured.size,questions:earnedQuestions.size,notes:discovered.size,islands:visited.size,clothes:products.filter(p=>p.type==='clothes'&&owned.has(p.id)).length,points:points}});}catch(error){console.warn('旅行紀錄同步失敗',error);}
}
function requestPeerState(id){if(MP?.joined)try{MP.send('cat_time_island_state_v1',{room:ROOM,request:true,to:String(id)});}catch(error){console.warn(error);}}

// ==================================================
// 38. 玩家社交：使用老師原版 MP 自訂訊息，不修改伺服器。
// ==================================================
// 步驟一：以本機持久識別碼保存好友、聊天與待傳訊息；不以暱稱當身分。
const typingPeers=new Map();
let localTypingUntil=0, socialTarget=null;
const socialStoreKey=()=> 'catSocialV2:'+normalizedName(profile.name);
let socialData=null, socialOwner='';
function getSocial(){const k=socialStoreKey();if(k!==socialOwner){socialOwner=k;try{socialData=JSON.parse(localStorage.getItem(k)||'null');}catch{}if(!socialData)socialData={key:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36),friends:{},invites:{},sent:{},logs:{},outbox:[],seen:[]};}return socialData;}
function localSocialKey(){return getSocial().key;}
function saveSocial(){try{localStorage.setItem(socialStoreKey(),JSON.stringify(getSocial()));}catch(e){console.warn(e);}}
const social=document.createElement('section');social.id='socialPanel';social.hidden=true;
social.innerHTML='<header><strong id="socialTitle">玩家交流</strong><button id="socialClose">×</button></header><div id="socialContent"></div>';document.body.append(social);
// 步驟二：群聊與私聊使用同一面板的側邊書籤。
const socialButton=document.createElement('button'); // 不再將好友按鈕放在群聊。
const plus=document.createElement('button');plus.textContent='＋';plus.title='分享歷史題目';$('netText').before(plus);plus.onclick=()=>showTopicPicker(null);
const soundPanel=$('gameSoundSettings');document.body.append(soundPanel);soundPanel.classList.add('inGameSound');soundPanel.hidden=true;setInterval(()=>{soundPanel.hidden=!started;},250);
function socialPeer(id){return remoteRows.find(r=>r.id===String(id)&&!isSelf(r)&&peerStates.has(r.id));}
function peerKey(id){return peerStates.get(String(id))?.socialKey;}
function onlineFriend(key){return remoteRows.find(r=>!isSelf(r)&&peerKey(r.id)===key);}
function socialSend(kind,to,payload={}){if(!MP?.joined)return false;try{MP.send('cat_time_social_v1',{room:ROOM,kind,to:to==null?null:String(to),senderKey:localSocialKey(),...payload});return true;}catch(e){console.warn(e);return false;}}
function socialOpen(title,book=false){openProfileId=null;social.hidden=false;target=null;social.classList.toggle('profileBook',book);$('socialTitle').textContent=title;$('socialContent').replaceChildren();keys.clear();return $('socialContent');}
function socialBtn(parent,text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b);return b;}
function socialLine(parent,text){const d=document.createElement('div');d.textContent=text;parent.append(d);return d;}
function stopTyping(){localTypingUntil=0;}
function closeSocialBook(){openProfileId=null;stopTyping();social.hidden=true;keys.clear();}
$('socialClose').onclick=closeSocialBook;
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!social.hidden)closeSocialBook();});
// 步驟二：好友名單僅列出已接受的好友；陌生人只能在地圖上靠近後邀請。
function showFriends(){stopTyping();socialTarget=null;const c=socialOpen('好友與邀請');const d=getSocial();for(const [key,name] of Object.entries(d.invites)){socialLine(c,name+' 想加你為好友');socialBtn(c,'接受',()=>{d.friends[key]=name;delete d.invites[key];queuePacket(key,'accept',{});saveSocial();showFriends();});socialBtn(c,'拒絕',()=>{delete d.invites[key];queuePacket(key,'decline',{});saveSocial();showFriends();});}for(const [key,name] of Object.entries(d.friends))socialBtn(c,name+(onlineFriend(key)?' ・在線':' ・離線'),()=>openSocialChat(key));if(!c.children.length)socialLine(c,'靠近其他玩家按 E，即可邀請好友。');}
function nearestSocialPlayer(){if(!started||!player||overview)return null;let best=null,range=3;for(const [id,peer] of remoteModels){const d=distLocal(player,peer.model.position.x,peer.model.position.z);if(d<=range){range=d;best=id;}}return best;}
// 旅行書與好友邀請分開處理，收到資料時只更新內容，不重新播放翻頁。
let openProfileId=null;
const pendingProfileInvites=new Set();
function inviteProfile(id){
  const r=remoteRows.find(r=>r.id===id&&!isSelf(r));if(!r)return;
  const key=peerKey(id),d=getSocial();
  if(!key){pendingProfileInvites.add(id);requestPeerState(id);refreshProfileBook();return;}
  if(!d.sent[key]&&!d.friends[key]){d.sent[key]=r.name;queuePacket(key,'invite',{});saveSocial();}
  refreshProfileBook();
}
function refreshProfileBook(){
  if(social.hidden||!openProfileId)return;
  const id=openProfileId,r=remoteRows.find(r=>r.id===id&&!isSelf(r));if(!r)return;
  const left=$('friendProfileLeft'),right=$('friendProfileRight');if(!left||!right)return;
  const key=peerKey(id),v=peerStates.get(id)?.progress,d=getSocial();
  left.replaceChildren();right.replaceChildren();
  socialLine(left,'旅行者：'+r.name);socialLine(left,'所在時代：'+(eras[r.island]?.name||'未知'));
  if(key&&d.friends[key])socialBtn(left,'私人聊天',()=>openSocialChat(key));
  else if(key&&d.invites[key])socialBtn(left,'接受好友邀請',()=>{d.friends[key]=r.name;delete d.invites[key];queuePacket(key,'accept',{});saveSocial();refreshProfileBook();});
  else {const waiting=pendingProfileInvites.has(id),sent=key&&d.sent[key];const btn=socialBtn(left,sent?'已排入邀請傳送':waiting?'等待同步，尚未送出':'＋ 加好友',()=>inviteProfile(id));btn.disabled=!!(sent||waiting);}
  for(const [label,k,max] of [['貓咪收集','cats',21],['答對題數','questions',140],['歷史圖鑑','notes',49],['探索島嶼','islands',7],['服裝收集','clothes',products.filter(p=>p.type==='clothes').length],['可用點數','points',null]]){const n=v?.[k];socialLine(right,label+'：'+(Number.isInteger(n)&&n>=0&&(max===null||n<=max)?n+(max===null?'':'／'+max):'尚未收到'));}
  if(!v){socialLine(right,'正在等待對方的公開紀錄。');socialBtn(right,'重新取得紀錄',()=>requestPeerState(id));}
}
function showSocialProfile(id){
  id=String(id);const r=remoteRows.find(r=>r.id===id&&!isSelf(r));if(!r)return;
  const model=remoteModels.get(id)?.model;if(!model||distLocal(player,model.position.x,model.position.z)>3){toast('請先靠近這位玩家');return;}
  stopTyping();socialTarget=null;const c=socialOpen(r.name+' 的旅行紀錄書',true);openProfileId=id;
  const pages=document.createElement('div');pages.className='friendBookPages';c.append(pages);
  const left=document.createElement('div'),right=document.createElement('div');left.id='friendProfileLeft';right.id='friendProfileRight';pages.append(left,right);
  refreshProfileBook();animatePaper(pages,true);requestPeerState(id);
}
// 步驟三：離線訊息留在本機待傳佇列，收到對方確認才移除。
function queuePacket(key,kind,payload){const d=getSocial();const mid=globalThis.crypto?.randomUUID?.()||Date.now()+':'+Math.random();d.outbox.push({key,kind,payload,mid});saveSocial();flushSocial();return mid;}
const lastPackets=new Map();
function flushSocial(){if(!started||!MP?.joined)return;for(const m of getSocial().outbox){const r=onlineFriend(m.key);if(!r||Date.now()-(lastPackets.get(m.mid)||0)<3000)continue;lastPackets.set(m.mid,Date.now());socialSend(m.kind,r.id,{...m.payload,mid:m.mid,toKey:m.key});}}
setInterval(flushSocial,1000);
function appendPrivate(key,text){const d=getSocial();const arr=d.logs[key]||(d.logs[key]=[]);arr.push(text);if(arr.length>200)arr.shift();saveSocial();if(socialTarget===key&&$('privateLog')){socialLine($('privateLog'),text);$('privateLog').scrollTop=$('privateLog').scrollHeight;}}
// 步驟三：私聊固定在聊天室內，好友離線時仍可選擇。
const groupNodes=Array.from(netPanel.querySelector('.networkBody').children).filter(n=>n.id==='netChat'||n.classList.contains('networkInput'));
const chatTabs=document.createElement('nav');chatTabs.className='chatTabs';netPanel.append(chatTabs);
const privatePane=document.createElement('div');privatePane.id='privatePane';privatePane.hidden=true;netPanel.querySelector('.networkBody').append(privatePane);
const groupTab=socialBtn(chatTabs,'群聊',()=>switchChat(false));const privateTab=socialBtn(chatTabs,'私聊',()=>switchChat(true));
function switchChat(isPrivate){stopTyping();groupNodes.forEach(n=>n.hidden=isPrivate);privatePane.hidden=!isPrivate;groupTab.classList.toggle('selected',!isPrivate);privateTab.classList.toggle('selected',isPrivate);if(isPrivate)renderPrivatePane(socialTarget);else socialTarget=null;}
function renderPrivatePane(key){const d=getSocial();privatePane.replaceChildren();const select=document.createElement('select');select.setAttribute('aria-label','選擇好友');const empty=document.createElement('option');empty.value='';empty.textContent='選擇好友';select.append(empty);for(const [k,name] of Object.entries(d.friends)){const o=document.createElement('option');o.value=k;o.textContent=name+(onlineFriend(k)?'（在線）':'（離線）');select.append(o);}privatePane.append(select);select.value=d.friends[key]?key:'';select.onchange=()=>renderPrivatePane(select.value);socialTarget=select.value||null;
for(const [k,name] of Object.entries(d.invites)){const row=document.createElement('div');row.className='inviteRow';socialLine(row,name+' 的好友邀請');socialBtn(row,'接受',()=>{d.friends[k]=name;delete d.invites[k];queuePacket(k,'accept',{});saveSocial();renderPrivatePane(k);});socialBtn(row,'拒絕',()=>{delete d.invites[k];queuePacket(k,'decline',{});saveSocial();renderPrivatePane(key);});privatePane.append(row);}
if(!socialTarget){socialLine(privatePane,'靠近玩家按 E，從旅行書加好友。');return;}key=socialTarget;const log=document.createElement('div');log.id='privateLog';privatePane.append(log);for(const text of d.logs[key]||[])socialLine(log,text);log.scrollTop=log.scrollHeight;const row=document.createElement('div');row.className='networkInput';privatePane.append(row);socialBtn(row,'＋',()=>showTopicPicker(key));const input=document.createElement('input');input.maxLength=120;input.placeholder='私人訊息';row.append(input);const send=()=>{const text=input.value.trim();if(!text)return;queuePacket(key,'private',{text});appendPrivate(key,'你：'+text);input.value='';stopTyping();};socialBtn(row,'傳送',send);input.addEventListener('input',()=>{localTypingUntil=Date.now()+2500;});input.addEventListener('blur',stopTyping);input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing)send();});input.addEventListener('keyup',e=>e.stopPropagation());}
function openSocialChat(key){if(!getSocial().friends[key])return;closeSocialBook();netPanel.open=true;socialTarget=key;switchChat(true);}
switchChat(false);
function topicText(q){return q.question+'\n'+q.options.map((v,i)=>String.fromCharCode(65+i)+'. '+v).join('　');}
function showTopicPicker(key){if(key&&!getSocial().friends[key])return;stopTyping();socialTarget=null;const c=socialOpen('選擇歷史題目');const select=document.createElement('select');eras.forEach((era,i)=>{const o=document.createElement('option');o.value=i;o.textContent=era.name;select.append(o);});select.value=currentIsland;c.append(select);const list=document.createElement('div');list.className='topicList';c.append(list);const render=()=>{list.replaceChildren();for(const q of QUESTION_BANK[Number(select.value)])socialBtn(list,q.question,()=>{if(key){queuePacket(key,'topic',{qid:q.id});appendPrivate(key,'你分享：'+topicText(q));openSocialChat(key);}else if(socialSend('topic',null,{qid:q.id})){addNetworkChat('你',topicText(q));social.hidden=true;netPanel.open=true;}});};select.onchange=render;render();}
// 步驟四：驗證好友關係、收件者及訊息識別碼，避免重複收件。
if(MP){MP.onMessage('cat_time_social_v1',(m,from)=>{const id=senderId(from),r=socialPeer(id),key=peerKey(id);if(!r||!key||!m||m.room!==ROOM||m.senderKey!==key||(m.to!==null&&String(m.to)!==String(MP.me)))return;const d=getSocial();if(m.toKey&&m.toKey!==d.key)return;if(m.kind==='ack'){d.outbox=d.outbox.filter(x=>!(x.mid===m.mid&&x.key===key));saveSocial();return;}if(m.mid&&d.seen.includes(m.mid)){socialSend('ack',id,{mid:m.mid,toKey:key});return;}if(m.kind==='invite'){d.invites[key]=r.name;toast(r.name+' 發送好友邀請');}else if(m.kind==='accept'&&d.sent[key]){d.friends[key]=r.name;delete d.sent[key];toast(r.name+' 接受好友邀請');}else if(m.kind==='decline'){delete d.sent[key];}else if(m.kind==='private'&&d.friends[key]&&typeof m.text==='string'&&m.text.length<=120){appendPrivate(key,r.name+'：'+m.text);if(socialTarget!==key)toast(r.name+' 傳來私人訊息');}else if(m.kind==='topic'&&(m.to===null||d.friends[key])){const q=QUESTION_BANK.flat().find(q=>q.id===m.qid);if(q){if(m.to===null)addNetworkChat(r.name,topicText(q));else appendPrivate(key,r.name+' 分享：'+topicText(q));}}else return;if(m.mid){d.seen.push(m.mid);if(d.seen.length>2000)d.seen.shift();socialSend('ack',id,{mid:m.mid,toKey:key});}saveSocial();if(openProfileId===id)refreshProfileBook();privateTab.textContent='私聊'+(Object.keys(d.invites).length?'（'+Object.keys(d.invites).length+'）':'');if(!privatePane.hidden&&['invite','accept','decline'].includes(m.kind))renderPrivatePane(socialTarget);});}
$('netText').addEventListener('input',()=>{localTypingUntil=Date.now()+2500;});$('netText').addEventListener('blur',stopTyping);$('netSend').addEventListener('click',stopTyping);

// 步驟四：只翻動獨立紙張，不扭曲文字、按鈕或角色模型。
function animatePaper(container, opening=false){
  if(!container || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // 移除舊動畫，避免快速切換書籤時疊出多張紙。
  container.querySelector(':scope > .turningLeaf')?.remove();
  const leaf=document.createElement('span');
  leaf.className='turningLeaf naturalLeaf'+(opening?' openingLeaf':'');
  leaf.setAttribute('aria-hidden','true');
  // 正反兩面各自繪製，翻到背面不會出現鏡像文字。
  for(const side of ['front','back']){const face=document.createElement('span');face.className='leafFace '+side;leaf.append(face);}
  container.append(leaf);
  leaf.addEventListener('animationend',()=>leaf.remove(),{once:true});
  setTimeout(()=>leaf.remove(),850);
}

