const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const starTarget = document.querySelector('#star-target');
const catMotion = document.querySelector('#cat-motion');
const catSpin = document.querySelector('#cat-spin');
const catEntity = document.querySelector('#cat-entity');
const powerRing = document.querySelector('#power-ring');
const starAura = document.querySelector('#star-aura');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const starStatus = document.querySelector('#star-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
// เก็บสถานะการ์ดทั้ง 3 ใบแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, starSeen: false };
let powered = false;
let magic = false;
let currentClip = 'tail_wag';

function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

function shouldMagicCat() {
  return state.catSeen && state.starSeen;
}

function setCatClip(clipName) {
  if (currentClip === clipName) return;
  currentClip = clipName;
  catEntity.setAttribute('animation-mixer', { clip: clipName, loop: 'repeat' });
}

function render() {
  const nextPowered = demoMode ? state.catSeen && state.itemSeen : shouldPowerCat();
  const nextMagic = shouldMagicCat();

  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  starStatus.textContent = state.starSeen ? 'พบแล้ว' : 'ยังไม่พบ';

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

  // เอฟเฟกต์การ์ดใบที่ 3 (ดาวเวทมนตร์): ออร่าดาวหมุน + แมวขยายตัวและหมุนโชว์ 360 องศา
  if (nextMagic !== magic) {
    magic = nextMagic;
    starAura.setAttribute('visible', magic);

    if (magic) {
      catSpin.setAttribute('animation__spin', {
        property: 'rotation', from: '0 0 0', to: '0 360 0',
        dur: 2000, loop: true, easing: 'linear'
      });
      catSpin.setAttribute('animation__grow', {
        property: 'scale', from: '1 1 1', to: '1.3 1.3 1.3',
        dur: 450, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catSpin.removeAttribute('animation__spin');
      catSpin.removeAttribute('animation__grow');
      catSpin.setAttribute('rotation', '0 0 0');
      catSpin.setAttribute('scale', '1 1 1');
    }
  }

  // เลือกท่าอนิเมชันจริงของวันนะแมวตามพลังที่ได้
  if (powered) {
    setCatClip('jump');
  } else if (magic) {
    setCatClip('walk');
  } else {
    setCatClip('tail_wag');
  }

  // อัปเดตสีและข้อความบนแถบสถานะ
  message.classList.remove('powered', 'magic', 'mega');
  if (powered && magic) {
    message.classList.add('mega');
    message.textContent = 'วันนะแมวร่างสุดยอด! พลังปลา + ดาวเวทมนตร์! 🌟🐟✨';
  } else if (powered) {
    message.classList.add('powered');
    message.textContent = 'วันนะแมวได้พลังปลาแล้ว! 🐟✨';
  } else if (magic) {
    message.classList.add('magic');
    message.textContent = 'วันนะแมวได้พลังดาวเวทมนตร์ หมุนตัวขยายร่าง! 🌟';
  } else if (state.catSeen) {
    message.textContent = 'วันนะแมวรอไอเท็ม · ขยับการ์ดปลาหรือการ์ดดาวเข้ากล้อง';
  } else if (state.itemSeen && state.starSeen) {
    message.textContent = 'พบปลาและดาว · ขยับการ์ดแมวเข้ากล้องเพื่อรวมพลัง!';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็มปลา · ขยับการ์ดแมวเข้ากล้อง';
  } else if (state.starSeen) {
    message.textContent = 'พบดาวเวทมนตร์ · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว การ์ดปลา หรือการ์ดดาวเวทมนตร์';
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
watchTarget(starTarget, 'starSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
