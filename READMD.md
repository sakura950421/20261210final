---
title: 第十三周提示文字與筆記.md
tags: [115程式設計與實習_上學期]

---

---
title: 第十三周提示文字與筆記
tags: [115程式設計與實習_上學期]

---

# 多人連線

---


五島四季・日式小鎮漫遊

https://sinrou0503.github.io/20261129/

淡水一日遊
https://715740295.github.io/20261125/
五座城市島；和 Gemini 設計心理測驗，題目轉成 Excel 上傳給 Copilot 做成觸發題目；加背景音樂

https://nicolejiang1224.github.io/20251125/
迪士尼樂園；尋找隱藏米奇的集章任務，完成後放煙火

https://xsu2535-su.github.io/20261126/

非洲大探索：馬達加斯加、金字塔、非洲大草原、維多利亞瀑布；狐猴會跳到玩家頭上


https://emmilytenggg.github.io/2026-11-28/

---

https://088775-cfchen.github.io/202511224_3/

https://088775-cfchen.github.io/20261124_1/

https://088775-cfchen.github.io/20261202/public/

https://088775-cfchen.github.io/20261202_2/

## 詢問AI_1

:::success
```tex!
請用 Node.js 寫一個多人遊戲伺服器 server.js，只用 express 和 socket.io，不要資料庫：
1. express 提供 public 資料夾裡的網頁，埠號用環境變數 PORT，預設 3000
2. 玩家送 join（暱稱、角色編號）加入，送 move（x、z、面向）更新位置
3. 每 0.1 秒把所有玩家的位置送給大家
4. 玩家送 progress（答對題數、第一次就答對題數），
   六題全對時用「伺服器的時間」記下完成順序與用時
5. 排行榜只存在記憶體，有變化就廣播 rank
6. 老師送 reset 並附上密碼（環境變數 TEACHER_KEY）才能清空開新一局
7. 玩家送來的資料都要檢查範圍，暱稱最多 12 個字
8. 可用環境變數 ALLOW_ORIGIN 允許 GitHub Pages 的網址跨網域連線
每一行都加上繁體中文註解，並附上 package.json。

請幫我直接執行多人連線的程式碼

```
:::


## 詢問後_程式碼_1
:::spoiler 按下顯示_程式碼_server.js
:::info
```javascript=
// 一、載入需要使用的套件
const express = require("express"); // 載入 Express 網頁伺服器
const http = require("http"); // 載入 Node.js 內建的 HTTP 模組
const { Server } = require("socket.io"); // 載入多人即時連線套件

// 二、建立伺服器
const app = express(); // 建立 Express 應用程式
const server = http.createServer(app); // 建立 HTTP 伺服器
const PORT = process.env.PORT || 3000; // 設定伺服器埠號
const TEACHER_KEY = process.env.TEACHER_KEY; // 取得老師的重設密碼
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN; // 取得允許跨網域連線的網址

// 三、設定多人連線
const io = new Server(server, { // 建立 Socket.IO 伺服器
    cors: { // 設定跨網域連線
        origin: ALLOW_ORIGIN || false, // 允許指定的外部網站連線
        methods: ["GET", "POST"] // 設定允許的請求方式
    } // 結束跨網域設定
}); // 完成多人連線設定

app.use(express.static("public")); // 提供 public 資料夾內的網頁

// 四、建立遊戲資料
const players = new Map(); // 儲存目前在線的玩家
let rankings = []; // 儲存排行榜資料
let gameStartTime = Date.now(); // 記錄遊戲開始時間
const TOTAL_QUESTIONS = 6; // 設定題目總數

// 五、建立資料檢查函式
function validNumber(value, min, max) { // 檢查數值是否符合範圍
    return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max; // 回傳檢查結果
} // 結束數值檢查函式

function validInteger(value, min, max) { // 檢查整數是否符合範圍
    return Number.isInteger(value) && value >= min && value <= max; // 回傳整數檢查結果
} // 結束整數檢查函式

// 六、建立排行榜廣播函式
function broadcastRank() { // 將排行榜傳送給所有玩家
    io.emit("rank", rankings); // 廣播目前排行榜
} // 結束排行榜廣播函式

// 七、處理玩家連線
io.on("connection", (socket) => { // 當玩家連線時執行

    console.log("玩家連線：" + socket.id); // 顯示玩家連線資訊

    // 八、處理玩家加入遊戲
    socket.on("join", (data) => { // 接收玩家加入資料

        if (!data || typeof data.name !== "string") return; // 檢查暱稱資料

        const name = data.name.trim(); // 移除暱稱前後空白

        if (name.length === 0 || Array.from(name).length > 12) { // 檢查暱稱長度
            socket.emit("joinError", "暱稱必須為1至12個字"); // 傳送錯誤提示
            return; // 停止加入遊戲
        } // 結束暱稱長度檢查

        if (players.has(socket.id)) return; // 避免同一連線重複加入

        if (!validInteger(data.role, 0, 20)) return; // 檢查角色編號

        players.set(socket.id, { // 建立玩家資料
            id: socket.id, // 記錄玩家識別碼
            name: name, // 記錄玩家暱稱
            role: data.role, // 記錄角色編號
            x: 0, // 設定初始 X 座標
            z: 0, // 設定初始 Z 座標
            facing: 0, // 設定初始面向
            correct: 0, // 記錄答對題數
            firstCorrect: 0, // 記錄第一次答對題數
            finished: false // 記錄是否完成遊戲
        }); // 完成玩家資料建立

        socket.emit("joined", players.get(socket.id)); // 通知玩家成功加入
        socket.emit("rank", rankings); // 傳送目前排行榜
        console.log(name + " 加入遊戲"); // 顯示加入訊息

    }); // 結束加入事件

    // 九、處理玩家移動
    socket.on("move", (data) => { // 接收玩家移動資料

        const player = players.get(socket.id); // 取得目前玩家資料

        if (!player || !data) return; // 檢查玩家及移動資料

        if (!validNumber(data.x, -10000, 10000)) return; // 檢查 X 座標
        if (!validNumber(data.z, -10000, 10000)) return; // 檢查 Z 座標
        if (!validNumber(data.facing, -Math.PI * 2, Math.PI * 2)) return; // 檢查面向角度

        player.x = data.x; // 更新玩家 X 座標
        player.z = data.z; // 更新玩家 Z 座標
        player.facing = data.facing; // 更新玩家面向

    }); // 結束移動事件

    // 十、處理答題進度
    socket.on("progress", (data) => { // 接收玩家答題進度

        const player = players.get(socket.id); // 取得玩家資料

        if (!player || !data || player.finished) return; // 檢查玩家是否可以更新進度

        if (!validInteger(data.correct, 0, TOTAL_QUESTIONS)) return; // 檢查答對題數
        if (!validInteger(data.firstCorrect, 0, TOTAL_QUESTIONS)) return; // 檢查第一次答對題數
        if (data.firstCorrect > data.correct) return; // 避免第一次答對題數超過總答對題數
        if (data.correct < player.correct) return; // 避免答對題數倒退
        if (data.firstCorrect < player.firstCorrect) return; // 避免第一次答對題數倒退

        player.correct = data.correct; // 更新答對題數
        player.firstCorrect = data.firstCorrect; // 更新第一次答對題數

        if (player.correct === TOTAL_QUESTIONS) { // 判斷是否完成全部題目

            player.finished = true; // 標記玩家已完成遊戲

            const finishTime = Date.now(); // 使用伺服器時間記錄完成時間
            const elapsedTime = (finishTime - gameStartTime) / 1000; // 計算本局經過秒數

            rankings.push({ // 將玩家加入排行榜
                rank: rankings.length + 1, // 記錄完成順序
                name: player.name, // 記錄玩家暱稱
                correct: player.correct, // 記錄答對題數
                firstCorrect: player.firstCorrect, // 記錄第一次答對題數
                time: elapsedTime // 記錄完成所需秒數
            }); // 完成排行榜資料新增

            broadcastRank(); // 廣播更新後的排行榜

        } // 結束完成判斷

    }); // 結束答題進度事件

    // 十一、處理老師重設遊戲
    socket.on("reset", (data) => { // 接收老師的重設要求

        if (!TEACHER_KEY || !data || data.key !== TEACHER_KEY) { // 驗證老師密碼
            socket.emit("resetError", "密碼錯誤或尚未設定"); // 傳送錯誤訊息
            return; // 停止重設
        } // 結束密碼驗證

        rankings = []; // 清空排行榜
        gameStartTime = Date.now(); // 重新記錄遊戲開始時間

        players.forEach((player) => { // 逐一重設玩家資料
            player.correct = 0; // 清空答對題數
            player.firstCorrect = 0; // 清空第一次答對題數
            player.finished = false; // 重設完成狀態
            player.x = 0; // 重設 X 座標
            player.z = 0; // 重設 Z 座標
            player.facing = 0; // 重設面向
        }); // 完成玩家資料重設

        io.emit("reset"); // 通知所有玩家重新開始
        broadcastRank(); // 廣播清空後的排行榜

    }); // 結束重設事件

    // 十二、處理玩家離線
    socket.on("disconnect", () => { // 當玩家離線時執行
        players.delete(socket.id); // 移除離線玩家資料
        console.log("玩家離線：" + socket.id); // 顯示離線訊息
    }); // 結束離線事件

}); // 結束多人連線事件

// 十三、定時同步所有玩家
setInterval(() => { // 建立定時執行功能
    io.emit("players", Array.from(players.values())); // 將所有玩家資料廣播給大家
}, 100); // 每 100 毫秒同步一次

// 十四、啟動伺服器
server.listen(PORT, () => { // 啟動指定埠號的伺服器
    console.log(`島嶼小鎮多人測驗已啟動：http://localhost:${PORT}`); // 顯示啟動成功訊息
}); // 完成伺服器啟動
```
:::
## 詢問後_程式碼_package.json
:::spoiler 按下顯示_程式碼_1
:::info
```javascript=
{
    "name": "cat-time-island",
    "version": "1.0.0",
    "description": "貓咪時光島多人連線遊戲",
    "main": "server.js",
    "scripts": {
        "start": "node server.js"
    },
    "dependencies": {
        "express": "^4.21.2",
        "socket.io": "^4.8.1"
    }
}
```
:::

## 詢問後_程式碼_終端機執行指令
:::spoiler 按下顯示_程式碼_1
:::info
```javascript=
node -v
npm install
node server.js
```
:::






---

## 先在自己電腦測試


1. 到 [nodejs.org](https://nodejs.org) 下載 LTS 版安裝，一路按「下一步」。
2. 把 zip 解壓縮到例如 `D:\island-quiz`，用 VS Code「開啟資料夾」。
3. 選「終端機 → 新增終端機」，依序輸入：

```bash
node -v          # 看到 v20 或 v22 代表裝好了
npm install      # 依 package.json 安裝 express 與 socket.io（會多出 node_modules 資料夾）
node server.js   # 啟動伺服器
```

4. 看到「島嶼小鎮多人測驗已啟動：http://localhost:3000」就成功了。
5. 用 Chrome 開 `http://localhost:3000`，再用「無痕式視窗」開同一個網址，兩邊各輸入不同暱稱加入，應該會看到對方在島上走動。
6. 同一個教室的同學也能連：用 `http://你的電腦IP:3000`（IP 用 `ipconfig` 查）；Windows 跳出防火牆視窗時要按「允許」。
7. 要關掉伺服器，在終端機按 `Ctrl + C`。

> Live Server 不能用在這個版本：Live Server 只會送網頁，不會執行 server.js，所以一定要用 `node server.js` 開。

---

## 詢問AI_2

:::success
```tex!

現在我要上傳到github上去，就無法直接在單機版上執行多人執行的環境，請幫我設定為連線到server為const SERVER_URL = 'https://cfchen58.synology.me:3443';，可以使用此主機當作多人連線的主機

這個專案要連到老師的全班共用伺服器。多人連線一律使用專案裡的 mp.js（MP.connect、MP.on('players')、MP.move、MP.chat、MP.progress、MP.send、MP.onMessage），不要自己寫 socket.io 的程式，不要寫 server.js，也不要修改 mp.js。SERVER_URL 維持 'https://cfchen58.synology.me:3443'。


```
:::


## 詢問AI_3

:::success
```tex!

我希望玩家不只是各自在島嶼上探索及答題，也可以透過多人連線認識其他玩家，因此想增加以下功能：

1. 玩家可以互相加好友，經過對方同意後才會成為好友。
2. 靠近其他玩家時，按下 E 鍵可以與對方互動。
3. 聊天室分為群聊及私聊，使用側邊標籤切換，私聊中可以選擇想要聊天的好友。
4. 即使好友不在線上，也可以留下訊息，等對方上線後再查看。
5. 當玩家正在輸入訊息時，角色頭上會出現「⋯」的對話框，讓其他玩家知道對方正在打字。
6. 玩家名稱不能重複，如果名稱已被使用，應跳出提醒並請玩家重新輸入。

希望透過這些功能，讓玩家在探索歷史島嶼的過程中也能建立友誼，增加遊戲中的互動性。


```
:::

## 詢問AI_4

:::success
```tex!
因為我的遊戲是以歷史學習為主題，所以我希望將多人互動與學習結合，而不只是單純的聊天功能。

1. 靠近其他玩家並按下 E 鍵，可以翻開對方的旅行紀錄書。
2. 書中可以看到對方的答對題數、貓咪收集數量、服裝收集數量、歷史圖鑑、探索島嶼數量及目前點數。
3. 為了保留個人的學習隱私，只顯示整體學習及收集進度，不顯示個別題目的作答紀錄。
4. 將加好友及私人聊天的功能融入對方的旅行紀錄書中。
5. 在聊天室增加「＋」按鈕，玩家可以選擇不同歷史時代的題目，將題目分享至聊天室，與其他玩家一起討論，但不直接顯示正確答案。

希望玩家除了自己學習歷史，也能透過觀察彼此的探索進度及共同討論題目，增加學習動機。


```
:::




## 詢問後_程式碼_1
:::spoiler 按下顯示_程式碼_1
:::info
```javascript=

// 步驟一：設定老師指定的多人連線伺服器
const SERVER_URL = 'https://cfchen58.synology.me:3443';

// 步驟二：設定遊戲專屬房間
const ROOM = 'sakura950421-cat-time-island-v1';

// 步驟三：使用老師提供的多人連線模組加入遊戲
MP.connect(SERVER_URL, {
    name,
    look,
    room: ROOM
});

// 步驟四：接收其他玩家的位置資料
MP.on('players', rows => {
    remoteRows = rows;
});

// 步驟五：同步玩家的位置與面向
MP.move(
    player.position.x,
    player.position.z,
    player.rotation.y
);

// 步驟六：傳送群組聊天訊息
MP.chat(text);

// 步驟七：接收其他玩家的聊天訊息
MP.on('chat', addNetworkChat);

// 步驟八：主動請求其他玩家的旅行紀錄
function requestPeerState(id) {
    if (MP?.joined) {
        try {
            MP.send('cat_time_island_state_v1', {
                room: ROOM,
                request: true,
                to: String(id)
            });
        } catch (error) {
            console.warn(error);
        }
    }
}



```
:::



![image](https://hackmd.io/_uploads/Skn4Chlb7g.png)



---

## index.html

:::spoiler


```javascript=
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <!-- 步驟一：設定編碼、畫面尺寸及網站標題 -->
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>貓咪時光島</title>
  <!-- 步驟二：載入 p5.js，負責二維標籤與動畫 -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.4/p5.min.js"></script>
  <!-- 步驟三：設定 Three.js 模組來源，負責三維場景 -->
  <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>
  <!-- 步驟四：載入介面樣式 -->
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- 步驟五：載入既有多人模組所需的傳輸函式庫。 -->
  <script src="https://cfchen58.synology.me:3443/mp.js"></script>
  <!-- 步驟六：載入遊戲主程式。 -->
  <script type="module" src="sketch.js"></script>
</body>
</html>
```
:::



---

## scene.js

:::spoiler
```javascript=

import * as THREE from "three"; // 載入三維繪圖函式庫。
// 步驟一：建立場景、攝影機、光源與水面。
export function createScene(waterColor) { // 接收遊戲水面顏色。
const scene = new THREE.Scene(); // 建立三維場景。
scene.background = new THREE.Color(0xa9ddeb); // 設定天空背景。
scene.fog = new THREE.FogExp2(0xa9ddeb, 0.0018); // 設定遠景霧氣。

const renderer = new THREE.WebGLRenderer({ // 建立 WebGL 繪圖器。
  antialias: true // 開啟抗鋸齒。
});

renderer.setSize(innerWidth, innerHeight); // 設定畫布尺寸。
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7)); // 限制像素密度。
renderer.shadowMap.enabled = true; // 啟用陰影。
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 設定柔和陰影。
renderer.outputColorSpace = THREE.SRGBColorSpace; // 設定色彩空間。
renderer.toneMapping = THREE.ACESFilmicToneMapping; // 設定色調映射。
renderer.toneMappingExposure = 1.0; // 設定曝光。

document.getElementById("world").appendChild(renderer.domElement); // 將畫布加入網頁。

const camera = new THREE.PerspectiveCamera( // 建立透視攝影機。
  42, innerWidth / innerHeight, 0.1, 600 // 設定視角、比例與裁切距離。
);

const cameraFocus = new THREE.Vector3(); // 建立攝影機追蹤目標。

const hemi = new THREE.HemisphereLight( // 建立半球環境光。
  0xfff5de, 0x8ba5bb, 1.5 // 設定天空光與地面光。
);
scene.add(hemi); // 加入環境光。

const sun = new THREE.DirectionalLight(0xffe7bd, 2.5); // 建立方向光。
sun.position.set(35, 65, 30); // 設定太陽位置。
sun.castShadow = true; // 啟用太陽陰影。
sun.shadow.mapSize.set(2048, 2048); // 設定陰影參數。
sun.shadow.camera.left = -30; // 設定陰影參數。
sun.shadow.camera.right = 30; // 設定陰影參數。
sun.shadow.camera.top = 30; // 設定陰影參數。
sun.shadow.camera.bottom = -30; // 設定陰影參數。
sun.shadow.camera.far = 180; // 設定陰影參數。
sun.shadow.bias = -0.0003; // 設定陰影參數。

scene.add(sun); // 加入光源及目標。
scene.add(sun.target); // 加入光源及目標。

const waterMaterial = new THREE.MeshStandardMaterial({ // 建立水面材質。
  color: waterColor, // 設定水色。
  roughness: 0.28, // 設定粗糙度。
  metalness: 0.15 // 設定金屬度。
});

const water = new THREE.Mesh( // 建立水面模型。
  new THREE.PlaneGeometry(1000, 1000), // 設定水面尺寸。
  waterMaterial // 套用水面材質。
);

water.rotation.x = -Math.PI / 2; // 將平面轉為水平。
water.position.y = -12; // 設定水面高度。
water.receiveShadow = true; // 接收陰影。
scene.add(water); // 將水面加入場景。


return {scene, renderer, camera, cameraFocus, hemi, sun, waterMaterial, water}; // 回傳場景元件供主程式使用。
} // 結束場景初始化。



```
:::

---

## sketch.js

:::spoiler
```javascript=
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
    if(transition){ transi

```
:::

