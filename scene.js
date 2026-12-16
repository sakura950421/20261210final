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
