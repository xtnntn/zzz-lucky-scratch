/* ==========================================================================
   ZZZ Lucky Scratch Card - Vector Artwork & Optional assets/ Drop-in Loader
   Works identically over file:// and http(s):// without CORS issues.
   ========================================================================== */

(function (global) {
  'use strict';

  const ZZZ = (global.ZZZScratch = global.ZZZScratch || {});

  const SVG = {
    wordmark: `
      <svg viewBox="0 0 250 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Slanted bold geometric LUCKY wordmark matching ZZZ ticket -->
        <g transform="skewX(-12) translate(8, 0)" fill="#161714">
          <!-- L -->
          <path d="M4 6H19V37H42V50H4V6Z"/>
          <!-- U -->
          <path d="M51 6H66V35C66 37.5 67.5 39 70 39H78C80.5 39 82 37.5 82 35V6H97V38C97 45.5 91.2 50 83 50H65C56.8 50 51 45.5 51 38V6Z"/>
          <!-- C -->
          <path d="M120 6H150V19H124C121.5 19 120 20.5 120 23V33C120 35.5 121.5 37 124 37H150V50H120C110.5 50 105 44.5 105 35.5V20.5C105 11.5 110.5 6 120 6Z"/>
          <!-- K -->
          <path d="M159 6H174V22L190 6H208L188 26L209 50H190L174 31V50H159V6Z"/>
          <!-- Y (distinct ZZZ wide stepped Y) -->
          <path d="M206 6H221V21H232V6H247V34H232V50H217V34H214C208.5 34 206 30.5 206 25V6Z"/>
        </g>
      </svg>
    `,

    stamp: `
      <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <path id="stampArcTop" d="M 14,44 A 30,30 0 1,1 74,44" />
          <path id="stampArcBot" d="M 74,44 A 30,30 0 1,1 14,44" />
        </defs>
        <text fill="#161714" font-family="Arial Black, sans-serif" font-size="8.2" font-weight="900" letter-spacing="0.4">
          <textPath href="#stampArcTop" startOffset="50%" text-anchor="middle">Lucky dog, Lucky day!</textPath>
        </text>
        <circle cx="44" cy="46" r="21" stroke="#161714" stroke-width="5"/>
        <circle cx="44" cy="46" r="14.5" stroke="#161714" stroke-width="1.6"/>
        <polygon points="44,33 55.5,53.5 32.5,53.5" fill="none" stroke="#161714" stroke-width="3.4" stroke-linejoin="round"/>
        <circle cx="44" cy="47.5" r="2.2" fill="#161714"/>
      </svg>
    `,

    denny: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="dennyRim" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="48%" stop-color="#D7DCEB"/>
            <stop offset="100%" stop-color="#8A96B8"/>
          </linearGradient>
          <linearGradient id="dennyCore" x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#6F7BE6"/>
            <stop offset="100%" stop-color="#3743A6"/>
          </linearGradient>
        </defs>
        <!-- Coin depth edge -->
        <circle cx="33" cy="34" r="27" fill="#181C2E"/>
        <circle cx="31" cy="31" r="27" fill="url(#dennyRim)" stroke="#181C2E" stroke-width="3.2"/>
        <!-- Milled rim notches -->
        <circle cx="31" cy="31" r="22.5" stroke="#5360B8" stroke-width="2.2" stroke-dasharray="4 3.5"/>
        <!-- Inner cobalt core -->
        <circle cx="31" cy="31" r="18.5" fill="url(#dennyCore)" stroke="#181C2E" stroke-width="2.4"/>
        <!-- ZZZ four-point stylized star -->
        <path d="M31 15.5L35.4 25.8L46.5 27.2L37.8 34.4L40.4 45.2L31 39.2L21.6 45.2L24.2 34.4L15.5 27.2L26.6 25.8L31 15.5Z" fill="#EFF3FF" stroke="#181C2E" stroke-width="2" stroke-linejoin="round"/>
        <path d="M31 22L33.5 28L39.5 29L34.8 33L36.2 39L31 35.8L25.8 39L27.2 33L22.5 29L28.5 28L31 22Z" fill="#7D8BF2"/>
      </svg>
    `,

    poly: `
      <svg viewBox="0 0 68 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="polyBody" x1="6" y1="8" x2="58" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F6F7FB"/>
            <stop offset="55%" stop-color="#C9CFDF"/>
            <stop offset="100%" stop-color="#8992AA"/>
          </linearGradient>
        </defs>
        <!-- Filmstrip curved metallic shell -->
        <g transform="rotate(-7 34 32)">
          <path d="M12 10H54C58 10 61 13 60 17L55 50C54.3 54 51 56 47 56H11C7 56 4.5 53 5.2 49L10 16C10.5 12.5 11 10 12 10Z" fill="#171923" transform="translate(2 3)"/>
          <path d="M12 10H54C58 10 61 13 60 17L55 50C54.3 54 51 56 47 56H11C7 56 4.5 53 5.2 49L10 16C10.5 12.5 11 10 12 10Z" fill="url(#polyBody)" stroke="#171923" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- Film sprocket holes top & bottom -->
          <g fill="#171923">
            <rect x="16" y="13.5" width="5" height="3.5" rx="1"/>
            <rect x="25" y="13.5" width="5" height="3.5" rx="1"/>
            <rect x="34" y="13.5" width="5" height="3.5" rx="1"/>
            <rect x="43" y="13.5" width="5" height="3.5" rx="1"/>
            <rect x="13" y="48.5" width="5" height="3.5" rx="1"/>
            <rect x="22" y="48.5" width="5" height="3.5" rx="1"/>
            <rect x="31" y="48.5" width="5" height="3.5" rx="1"/>
            <rect x="40" y="48.5" width="5" height="3.5" rx="1"/>
          </g>
          <!-- Vibrant cyan / magenta / yellow polychrome film window -->
          <clipPath id="polyFrame">
            <rect x="13" y="20" width="38" height="25" rx="3"/>
          </clipPath>
          <g clip-path="url(#polyFrame)">
            <rect x="13" y="20" width="38" height="25" fill="#46D6FF"/>
            <path d="M29 19L41 29L30 35L42 46H53V19H29Z" fill="#FF5CA8"/>
            <path d="M40 31L52 29V46H34L40 31Z" fill="#FFE74C"/>
            <path d="M13 33L26 27L21 36L31 45H13V33Z" fill="#6395FF"/>
          </g>
          <rect x="13" y="20" width="38" height="25" rx="3" stroke="#171923" stroke-width="2.6"/>
        </g>
      </svg>
    `,

    /* 5 Authentic ZZZ Scratch-Reveal Patterns */
    prizes: {
      bones: `
        <svg viewBox="0 0 380 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <g id="zzBone">
              <path d="M-28,-10 C-36,-17 -46,-11 -43,-2 C-42,1 -39,3 -36,4 C-42,7 -43,16 -36,20 C-29,24 -22,19 -20,12 L20,12 C22,19 29,24 36,20 C43,16 42,7 36,4 C39,3 42,1 43,-2 C46,-11 36,-17 28,-10 C24,-6 21,-5 17,-5 L-17,-5 C-21,-5 -24,-6 -28,-10 Z"
                    fill="#B9BDC4" stroke="#62666E" stroke-width="5.5" stroke-linejoin="round"/>
              <path d="M-21,0 L21,0" stroke="#E4E6EB" stroke-width="3.2" stroke-linecap="round"/>
            </g>
          </defs>
          <g transform="translate(108,60) rotate(-56) scale(0.92)"><use href="#zzBone"/></g>
          <g transform="translate(190,60) rotate(-56) scale(0.92)"><use href="#zzBone"/></g>
          <g transform="translate(272,60) rotate(-56) scale(0.92)"><use href="#zzBone"/></g>
        </svg>
      `,

      bowls: `
        <svg viewBox="0 0 380 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <g id="zzBowl">
              <!-- Piled kibble cloud -->
              <path d="M-40,-6 C-42,-19 -28,-26 -18,-19 C-13,-31 5,-34 15,-23 C25,-28 40,-21 40,-6 Z"
                    fill="#CFD2D8" stroke="#6B6E75" stroke-width="4.5" stroke-linejoin="round"/>
              <!-- Tiny kibble texture curves -->
              <path d="M-20,-13 C-16,-16 -10,-15 -8,-12 M4,-16 C9,-19 15,-18 18,-14 M-4,-8 C1,-11 6,-10 9,-7"
                    stroke="#7D8088" stroke-width="2.5" stroke-linecap="round"/>
              <!-- Bowl rim -->
              <rect x="-47" y="-8" width="94" height="12" rx="6" fill="#C6C9D0" stroke="#63666D" stroke-width="4.5"/>
              <!-- Trapezoid bowl base -->
              <path d="M-42,4 L42,4 L50,36 C51,40 48,43 44,43 L-44,43 C-48,43 -51,40 -50,36 Z"
                    fill="#AEB2BA" stroke="#63666D" stroke-width="4.5" stroke-linejoin="round"/>
              <!-- WOOF label -->
              <text x="0" y="31" text-anchor="middle" fill="#63666D" font-family="Arial Black, Impact, sans-serif" font-size="19" font-weight="900" letter-spacing="0.5">WOOF</text>
            </g>
          </defs>
          <!-- Little accent rings -->
          <circle cx="54" cy="56" r="5" stroke="#7A7E86" stroke-width="3.2"/>
          <circle cx="328" cy="40" r="4.5" stroke="#7A7E86" stroke-width="3.2"/>
          <circle cx="340" cy="64" r="3" fill="#7A7E86"/>
          <!-- Three overlapping bowls -->
          <g transform="translate(116,64) scale(1.04)"><use href="#zzBowl"/></g>
          <g transform="translate(190,64) scale(1.06)"><use href="#zzBowl"/></g>
          <g transform="translate(264,64) scale(1.08)"><use href="#zzBowl"/></g>
        </svg>
      `,

      meat: `
        <svg viewBox="0 0 380 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <g id="zzMeat">
              <!-- Protruding bone end -->
              <path d="M16,-34 C23,-43 34,-39 33,-29 C41,-27 42,-16 32,-12 L18,-6 Z"
                    fill="#D8DBE0" stroke="#63666D" stroke-width="4.5" stroke-linejoin="round"/>
              <!-- Thick ham/meat cut -->
              <ellipse cx="-6" cy="8" rx="34" ry="27" transform="rotate(-18 -6 8)"
                       fill="#B7BBC2" stroke="#63666D" stroke-width="5"/>
              <!-- Inner meat cross-section -->
              <ellipse cx="-10" cy="11" rx="23" ry="18" transform="rotate(-18 -10 11)"
                       fill="#D3D6DC" stroke="#6E727A" stroke-width="3.6"/>
              <!-- Marrow bone ring -->
              <ellipse cx="-10" cy="11" rx="8.5" ry="6.8" transform="rotate(-18 -10 11)"
                       fill="#7A7E87" stroke="#5A5E66" stroke-width="2.6"/>
              <circle cx="-10" cy="11" r="2.6" fill="#E3E5EA"/>
            </g>
            <!-- 4-point sparkle -->
            <path id="zzSpark" d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="#6D717A"/>
          </defs>
          <g transform="translate(66,42) scale(0.95)"><use href="#zzSpark"/></g>
          <g transform="translate(314,82) scale(0.9)"><use href="#zzSpark"/></g>
          <g transform="translate(302,30) scale(0.55)"><use href="#zzSpark"/></g>

          <g transform="translate(120,62) scale(0.92)"><use href="#zzMeat"/></g>
          <g transform="translate(192,62) scale(0.92)"><use href="#zzMeat"/></g>
          <g transform="translate(264,62) scale(0.92)"><use href="#zzMeat"/></g>
        </svg>
      `,

      howl: `
        <svg viewBox="0 0 380 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <g id="zzHowl">
              <!-- Neck & collar -->
              <path d="M-24,46 L-18,22 L28,22 L38,46 Z" fill="#C4C7CE" stroke="#5E626A" stroke-width="4.5" stroke-linejoin="round"/>
              <path d="M-20,30 L29,30 L32,40 L-22,40 Z" fill="#9FA3AC" stroke="#5E626A" stroke-width="3.5"/>
              <!-- Ears -->
              <path d="M-4,-34 L12,-58 L24,-26 Z" fill="#696D75" stroke="#545860" stroke-width="4.2" stroke-linejoin="round"/>
              <path d="M10,-48 L19,-30 L6,-30 Z" fill="#D5D8DE"/>
              <path d="M18,-30 L40,-56 L42,-16 Z" fill="#696D75" stroke="#545860" stroke-width="4.2" stroke-linejoin="round"/>
              <path d="M35,-44 L36,-22 L24,-26 Z" fill="#D5D8DE"/>
              <!-- Head silhouette (pointing slightly left, joyful husky grin) -->
              <path d="M-48,-4 C-46,-18 -26,-34 4,-34 C30,-34 46,-16 44,10 C42,28 24,34 -2,32 C-24,30 -36,18 -46,8 C-50,4 -49,0 -48,-4 Z"
                    fill="#ECEDF0" stroke="#565A62" stroke-width="4.5" stroke-linejoin="round"/>
              <!-- Dark husky top mask -->
              <path d="M-26,-24 C-12,-35 20,-35 36,-20 C44,-10 46,6 40,22 C30,14 24,4 16,-4 C6,-12 -6,-14 -20,-10 Z"
                    fill="#6C7079"/>
              <!-- Happy squinted eye -->
              <path d="M-12,-8 L2,-14 L-6,-2" stroke="#4D5158" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
              <!-- Nose -->
              <ellipse cx="-44" cy="-5" rx="6.5" ry="5" fill="#4D5158"/>
              <!-- Wide happy grin & tongue -->
              <path d="M-38,8 C-24,14 -8,11 4,1" stroke="#4D5158" stroke-width="4.2" stroke-linecap="round"/>
              <path d="M-29,11 C-32,26 -16,32 -12,18 L-10,10 Z" fill="#B5B9C2" stroke="#4D5158" stroke-width="3.6" stroke-linejoin="round"/>
              <path d="M-22,12 L-20,22" stroke="#6E727B" stroke-width="2.4" stroke-linecap="round"/>
              <!-- Cheek fur spikes -->
              <path d="M16,18 L28,22 L19,28" fill="#ECEDF0" stroke="#565A62" stroke-width="3.5" stroke-linejoin="round"/>
            </g>
          </defs>
          <!-- Joyful motion dashes on left & right -->
          <g stroke="#5D6169" stroke-width="4.5" stroke-linecap="round">
            <line x1="34" y1="36" x2="54" y2="44"/>
            <line x1="28" y1="62" x2="48" y2="62"/>
            <line x1="34" y1="88" x2="54" y2="80"/>
            <line x1="326" y1="42" x2="346" y2="34"/>
            <line x1="332" y1="64" x2="352" y2="64"/>
          </g>
          <!-- Three overlapping grinning Howls -->
          <g transform="translate(122,72) scale(0.92)"><use href="#zzHowl"/></g>
          <g transform="translate(192,72) scale(0.92)"><use href="#zzHowl"/></g>
          <g transform="translate(262,72) scale(0.92)"><use href="#zzHowl"/></g>
        </svg>
      `,

      poop: `
        <svg viewBox="0 0 380 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="goldFill" x1="0" y1="-44" x2="0" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFF4AE"/>
              <stop offset="45%" stop-color="#E6BA3C"/>
              <stop offset="100%" stop-color="#B98216"/>
            </linearGradient>
            <g id="zzPoop">
              <!-- Bottom tier -->
              <path d="M-30,18 C-36,18 -40,26 -35,33 C-32,37 -24,38 0,38 C24,38 32,37 35,33 C40,26 36,18 30,18 Z"
                    fill="url(#goldFill)" stroke="#8B6110" stroke-width="5" stroke-linejoin="round"/>
              <!-- Middle tier -->
              <path d="M-23,-1 C-30,0 -33,10 -27,16 C-24,19 -16,20 0,20 C16,20 24,19 27,16 C33,10 30,0 23,-1 Z"
                    fill="url(#goldFill)" stroke="#8B6110" stroke-width="5" stroke-linejoin="round"/>
              <!-- Top swirl peak -->
              <path d="M-15,0 C-22,-1 -24,-12 -15,-16 C-8,-19 -2,-24 1,-36 C9,-27 18,-20 18,-10 C18,-3 13,0 7,0 Z"
                    fill="url(#goldFill)" stroke="#8B6110" stroke-width="5" stroke-linejoin="round"/>
              <!-- Specular gold highlights -->
              <path d="M-16,28 C-6,26 4,26 12,28" stroke="#FFF7C8" stroke-width="3.2" stroke-linecap="round" opacity="0.8"/>
              <path d="M-12,9 C-4,7 4,7 10,9" stroke="#FFF7C8" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>
              <path d="M-5,-12 C0,-15 4,-19 5,-24" stroke="#FFF7C8" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
            </g>
          </defs>
          <!-- Little golden paw/bubble sparkles -->
          <g fill="#FFF2A8" stroke="#8B6110" stroke-width="2.6">
            <circle cx="62" cy="74" r="5"/>
            <circle cx="54" cy="67" r="2.6"/>
            <circle cx="68" cy="66" r="2.6"/>
            <circle cx="318" cy="48" r="5"/>
            <circle cx="311" cy="40" r="2.6"/>
            <circle cx="325" cy="40" r="2.6"/>
            <circle cx="82" cy="50" r="3.4"/>
          </g>
          <!-- Three golden poops -->
          <g transform="translate(118,62) scale(1.12)"><use href="#zzPoop"/></g>
          <g transform="translate(190,62) scale(1.12)"><use href="#zzPoop"/></g>
          <g transform="translate(262,62) scale(1.12)"><use href="#zzPoop"/></g>
        </svg>
      `,
    },
  };

  /* Runtime custom image overrides from assets/ directory (shipped pre-extracted!) */
  const customImages = {
    bg: null,
    cardFrame: 'assets/card-frame.png',
    denny: 'assets/denny.png',
    poly: 'assets/polychrome.png',
    prizes: {
      bones: 'assets/prize-bones.png',
      bowls: 'assets/prize-bowls.png',
      meat: 'assets/prize-meat.png',
      howl: 'assets/prize-howl.png',
      poop: 'assets/prize-poop.png',
    },
  };

  function probeImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function probeCustomAssets(onUpdate) {
    const checks = [
      ['bg', ['assets/bg.jpg', 'assets/bg.png', 'assets/bg.webp']],
      ['cardFrame', ['assets/card-frame.png', 'assets/card-frame.webp']],
      ['denny', ['assets/denny.png', 'assets/denny.webp']],
      ['poly', ['assets/polychrome.png', 'assets/polychrome.webp']],
      ['prize:bones', ['assets/prize-bones.png', 'assets/prize-bones.webp']],
      ['prize:bowls', ['assets/prize-bowls.png', 'assets/prize-bowls.webp']],
      ['prize:meat', ['assets/prize-meat.png', 'assets/prize-meat.webp']],
      ['prize:howl', ['assets/prize-howl.png', 'assets/prize-howl.webp']],
      ['prize:poop', ['assets/prize-poop.png', 'assets/prize-poop.webp']],
    ];

    let changed = false;

    await Promise.all(
      checks.map(async ([key, candidates]) => {
        let found = null;
        for (const path of candidates) {
          const hit = await probeImage(path);
          if (hit) {
            found = hit;
            break;
          }
        }
        if (key.startsWith('prize:')) {
          const id = key.slice(6);
          if (customImages.prizes[id] !== found) {
            customImages.prizes[id] = found;
            changed = true;
          }
        } else if (customImages[key] !== found) {
          customImages[key] = found;
          changed = true;
        }
      })
    );

    if (changed && typeof onUpdate === 'function') {
      onUpdate();
    }
  }

  function renderCurrencyIcon(currency) {
    const custom = currency === 'poly' ? customImages.poly : customImages.denny;
    if (custom) {
      const label = currency === 'poly' ? '菲林' : '丁尼';
      return `<img src="${custom}" alt="${label}" width="48" height="48" />`;
    }
    return currency === 'poly' ? SVG.poly : SVG.denny;
  }

  function renderPrizeArt(patternId) {
    const custom = customImages.prizes[patternId];
    if (custom) {
      return `<img src="${custom}" alt="" width="380" height="120" />`;
    }
    return SVG.prizes[patternId] || SVG.prizes.bones;
  }

  ZZZ.assets = {
    SVG,
    customImages,
    probeCustomAssets,
    renderCurrencyIcon,
    renderPrizeArt,
  };
})(window);
