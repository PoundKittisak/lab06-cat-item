const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const portalTarget = document.querySelector('#portal-target');
const catMotion = document.querySelector('#cat-motion');
const catWarp = document.querySelector('#cat-warp');
const catEntity = document.querySelector('#cat-entity');
const powerRing = document.querySelector('#power-ring');
const catPortalAura = document.querySelector('#cat-portal-aura');
const portalCatWrap = document.querySelector('#portal-cat-wrap');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const portalStatus = document.querySelector('#portal-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
// เก็บสถานะการ์ดทั้ง 3 ใบแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, portalSeen: false };
let powered = false;
let warping = false;
let currentClip = 'tail_wag';

function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

function shouldWarpCat() {
  return state.catSeen && state.portalSeen;
}

function setCatClip(clipName) {
  if (currentClip === clipName) return;
  currentClip = clipName;
  catEntity.setAttribute('animation-mixer', { clip: clipName, loop: 'repeat' });
}

function render() {
  const nextPowered = demoMode ? state.catSeen && state.itemSeen : shouldPowerCat();
  const nextWarping = shouldWarpCat();

  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  portalStatus.textContent = state.portalSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  // เอฟเฟกต์การ์ดใบที่ 2 (ปลา): วงแหวนสีฟ้า + แมวลอยขึ้นลง
  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);

    if (powered) {
      catMotion.setAttribute('animation__power', {
        property: 'position', from: '0 0 0', to: '0 0.14 0',
        dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catMotion.removeAttribute('animation__power');
      catMotion.setAttribute('position', '0 0 0');
    }
  }

  // เอฟเฟกต์การ์ดใบที่ 3 (ประตูมิติวาร์ป): ดูดวันนะแมวเข้าประตูฝั่งการ์ด 1 แล้ววาร์ปโผล่ออกมาที่การ์ด 3 สลับไปมา!
  if (nextWarping !== warping) {
    warping = nextWarping;
    catPortalAura.setAttribute('visible', warping);
    portalCatWrap.setAttribute('visible', warping);

    if (warping) {
      // การ์ด 1: วันนะแมวหมุนควงสว่านและย่อตัวถูกดูดเข้าประตูมิติแล้วกลับออกมา
      catWarp.setAttribute('animation__warpscale', {
        property: 'scale', from: '1 1 1', to: '0.02 0.02 0.02',
        dur: 1200, dir: 'alternate', loop: true, easing: 'easeInOutCubic'
      });
      catWarp.setAttribute('animation__warpspin', {
        property: 'rotation', from: '0 0 0', to: '0 720 0',
        dur: 1200, dir: 'alternate', loop: true, easing: 'easeInOutCubic'
      });
      catWarp.setAttribute('animation__warpz', {
        property: 'position', from: '0 0 0', to: '0 0 -0.14',
        dur: 1200, dir: 'alternate', loop: true, easing: 'easeInOutCubic'
      });

      // การ์ด 3: ร่างวาร์ปของวันนะแมวพุ่งออกมาจากประตูมิติสลับจังหวะกับการ์ด 1
      portalCatWrap.setAttribute('animation__emerge_scale', {
        property: 'scale', from: '0.02 0.02 0.02', to: '1 1 1',
        dur: 1200, dir: 'alternate', loop: true, easing: 'easeInOutCubic'
      });
      portalCatWrap.setAttribute('animation__emerge_spin', {
        property: 'rotation', from: '0 -720 0', to: '0 0 0',
        dur: 1200, dir: 'alternate', loop: true, easing: 'easeInOutCubic'
      });
      portalCatWrap.setAttribute('animation__emerge_z', {
        property: 'position', from: '0 0 -0.1', to: '0 0 0.15',
        dur: 1200, dir: 'alternate', loop: true, easing: 'easeInOutCubic'
      });
    } else {
      catWarp.removeAttribute('animation__warpscale');
      catWarp.removeAttribute('animation__warpspin');
      catWarp.removeAttribute('animation__warpz');
      catWarp.setAttribute('scale', '1 1 1');
      catWarp.setAttribute('rotation', '0 0 0');
      catWarp.setAttribute('position', '0 0 0');

      portalCatWrap.removeAttribute('animation__emerge_scale');
      portalCatWrap.removeAttribute('animation__emerge_spin');
      portalCatWrap.removeAttribute('animation__emerge_z');
      portalCatWrap.setAttribute('scale', '0.02 0.02 0.02');
      portalCatWrap.setAttribute('rotation', '0 0 0');
      portalCatWrap.setAttribute('position', '0 0 0.05');
    }
  }

  // เลือกท่าอนิเมชันจริงของวันนะแมว
  if (powered || warping) {
    setCatClip('jump');
  } else {
    setCatClip('tail_wag');
  }

  // อัปเดตสีและข้อความบนแถบสถานะ
  message.classList.remove('powered', 'warp', 'mega');
  if (powered && warping) {
    message.classList.add('mega');
    message.textContent = 'วันนะแมววาร์ปข้ามมิติ + พลังปลาสุดยอด! 🌀🐟✨';
  } else if (warping) {
    message.classList.add('warp');
    message.textContent = 'เปิดประตูมิติ! วันนะแมวกำลังวาร์ปข้ามการ์ด! 🌀⚡';
  } else if (powered) {
    message.classList.add('powered');
    message.textContent = 'วันนะแมวได้พลังปลาแล้ว! 🐟✨';
  } else if (state.catSeen) {
    message.textContent = 'วันนะแมวรอการ์ด · ขยับการ์ดปลาหรือประตูมิติเข้ากล้อง';
  } else if (state.itemSeen && state.portalSeen) {
    message.textContent = 'พบปลาและประตูมิติ · ขยับการ์ดแมวเข้ากล้องเพื่อวาร์ป!';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็มปลา · ขยับการ์ดแมวเข้ากล้อง';
  } else if (state.portalSeen) {
    message.textContent = 'เปิดประตูมิติรอแล้ว · ขยับการ์ดแมวเข้ากล้องเพื่อวาร์ป!';
  } else {
    message.textContent = 'ส่องการ์ดแมว การ์ดปลา หรือการ์ดประตูมิติ';
  }
}

function watchTarget(target, key) {
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(portalTarget, 'portalSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
