const canvas = document.querySelector("#streamers");
const ctx = canvas.getContext("2d");
const giftButton = document.querySelector("#giftButton");
const surprise = document.querySelector(".surprise");
const countdown = document.querySelector("#countdown");
const birthdayScene = document.querySelector("#birthdayScene");
const birthdayQuestion = document.querySelector("#birthdayQuestion");
const acceptButton = document.querySelector("#acceptButton");
const denyButton = document.querySelector("#denyButton");
const heartScene = document.querySelector("#heartScene");
const heartDetail = document.querySelector("#heartDetail");
const detailCard = document.querySelector(".detail-card");
const detailTitle = document.querySelector("#detailTitle");
const detailText = document.querySelector("#detailText");
const detailGallery = document.querySelector("#detailGallery");
const odunPage = document.querySelector("#odunPage");
const chalkLetterText = document.querySelector("#chalkLetterText");
const odunMotionGallery = document.querySelector("#odunMotionGallery");
const friendsPage = document.querySelector("#friendsPage");
const familyPage = document.querySelector("#familyPage");
const slideshowButton = document.querySelector("#slideshowButton");
const slideshowScene = document.querySelector("#slideshowScene");
const slideshowCloseButton = document.querySelector("#slideshowCloseButton");
const slideshowShell = document.querySelector("#slideshowShell");
const slideStage = document.querySelector("#slideStage");
const slideCaption = document.querySelector("#slideCaption");
const slideProgress = document.querySelector("#slideProgress");
const soundToggle = document.querySelector("#soundToggle");
const prevSlideButton = document.querySelector("#prevSlideButton");
const pauseSlideButton = document.querySelector("#pauseSlideButton");
const nextSlideButton = document.querySelector("#nextSlideButton");
const detailBackButton = document.querySelector("#detailBackButton");
const heartCards = document.querySelectorAll(".heart-card");
const siteMusicPlayer = document.querySelector("#siteMusicPlayer");
const musicBackButton = document.querySelector("#musicBackButton");
const musicPlayButton = document.querySelector("#musicPlayButton");
const musicForwardButton = document.querySelector("#musicForwardButton");
const musicTrackTitle = document.querySelector("#musicTrackTitle");
const musicSeek = document.querySelector("#musicSeek");

const palette = ["#ff2f89", "#ff5da5", "#f01877", "#c7085b", "#ff8fbe", "#ffffff"];
const strands = [];
const lowPowerMode = window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
const pointer = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  previousX: window.innerWidth / 2,
  previousY: window.innerHeight / 2,
  velocityX: 0,
  velocityY: 0,
  active: false,
  strength: 0,
};

let rafId = null;
let lastTime = 0;
let curtainProgress = 0;
let streamersActive = false;
let countdownStarted = false;
let finalSceneShown = false;
let curtainFrame = 0;
const warmedImages = new Set();

function setupImage(img, src, priority = "auto") {
  img.src = src;
  img.alt = "";
  img.draggable = false;
  img.decoding = "async";
  img.loading = priority === "high" ? "eager" : "lazy";

  if ("fetchPriority" in img) {
    img.fetchPriority = priority;
  }
}

function warmImage(src, priority = "auto") {
  if (!src || warmedImages.has(src)) {
    return;
  }

  warmedImages.add(src);
  const img = new Image();
  img.decoding = "async";

  if ("fetchPriority" in img) {
    img.fetchPriority = priority;
  }

  img.src = src;
}

function warmImagesInBatches(images, batchSize = 4) {
  let index = 0;
  const schedule = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 180));

  function runBatch() {
    images.slice(index, index + batchSize).forEach((src) => warmImage(src));
    index += batchSize;

    if (index < images.length) {
      schedule(runBatch);
    }
  }

  schedule(runBatch);
}

function warmNextExperienceImages() {
  warmImagesInBatches(
    [
      "images/birthdaypennant-transparent.png",
      "images/me_heart.svg",
      "images/odun_heart.svg",
      "images/friends_heart.svg",
      "images/family_heart.svg",
      "images/ribbon.svg",
      "images/optimized/EO2_.jpg",
      "images/optimized/EO1.jpg",
      "images/optimized/EO3.jpg",
      "images/optimized/EO6_.jpg",
      ...meGalleryImages.slice(0, 6),
      ...odunImages.slice(0, 8),
    ],
    lowPowerMode ? 3 : 5
  );
}

function warmDetailImages(title) {
  if (title === "me") {
    warmImagesInBatches(meGalleryImages, lowPowerMode ? 3 : 5);
    return;
  }

  if (title === "Odun & I") {
    warmImagesInBatches(odunImages, lowPowerMode ? 3 : 5);
    return;
  }

  if (title === "F.R.I.E.N.D.S") {
    warmImagesInBatches(friendLetters.map((friend) => friend.image).filter(Boolean), 3);
    return;
  }

  if (title === "Family") {
    warmImagesInBatches(familyLetters.map((member) => member.image), 3);
  }
}

function showMusicPlayer() {
  siteMusicPlayer.hidden = false;
  siteMusicPlayer.classList.add("is-visible");
}

function clampMusicPlayerPosition(x, y) {
  const rect = siteMusicPlayer.getBoundingClientRect();
  const padding = 10;
  const maxX = window.innerWidth - rect.width - padding;
  const maxY = window.innerHeight - rect.height - padding;

  return {
    x: Math.max(padding, Math.min(maxX, x)),
    y: Math.max(padding, Math.min(maxY, y)),
  };
}

function moveMusicPlayer(x, y) {
  const position = clampMusicPlayerPosition(x, y);
  siteMusicPlayer.style.left = `${position.x}px`;
  siteMusicPlayer.style.top = `${position.y}px`;
  siteMusicPlayer.style.right = "auto";
  siteMusicPlayer.style.bottom = "auto";
}

function startMusicDrag(event) {
  if (event.target.closest("button, input")) {
    return;
  }

  const rect = siteMusicPlayer.getBoundingClientRect();
  musicDrag = {
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
  };
  siteMusicPlayer.classList.add("is-dragging");
  siteMusicPlayer.setPointerCapture(event.pointerId);
}

function dragMusicPlayer(event) {
  if (!musicDrag) {
    return;
  }

  moveMusicPlayer(event.clientX - musicDrag.offsetX, event.clientY - musicDrag.offsetY);
}

function stopMusicDrag(event) {
  if (!musicDrag) {
    return;
  }

  musicDrag = null;
  siteMusicPlayer.classList.remove("is-dragging");

  if (siteMusicPlayer.hasPointerCapture(event.pointerId)) {
    siteMusicPlayer.releasePointerCapture(event.pointerId);
  }
}

function updateMusicButton() {
  const paused = musicAudio.paused;
  musicPlayButton.textContent = paused ? "▶" : "Ⅱ";
  musicPlayButton.setAttribute("aria-label", paused ? "Play music" : "Pause music");
  musicPlayButton.setAttribute("aria-pressed", String(!paused));
}

function playTrack(key, restart = false) {
  const track = musicTracks[key];

  if (!track) {
    return;
  }

  if (activeTrackKey !== key) {
    musicAudio.src = track.src;
    musicAudio.loop = Boolean(track.loop);
    activeTrackKey = key;
    musicTrackTitle.textContent = track.title;
    restart = true;
  }

  if (restart) {
    musicAudio.currentTime = 0;
  }

  showMusicPlayer();
  musicAudio.play().catch(() => {
    updateMusicButton();
  });
  updateMusicButton();
}

function startBoxSound() {
  if (boxSoundStopped || surprise.classList.contains("is-open") || !boxAudio.paused) {
    return;
  }

  boxAudio.currentTime = 0;
  boxAudio.play().catch(() => {});
}

function stopBoxSound() {
  boxSoundStopped = true;
  boxAudio.pause();
  boxAudio.currentTime = 0;
  boxAudio.removeAttribute("src");
  boxAudio.load();
}

function seekMusic(delta) {
  if (!Number.isFinite(musicAudio.duration)) {
    return;
  }

  musicAudio.currentTime = Math.max(0, Math.min(musicAudio.duration, musicAudio.currentTime + delta));
}

function updateMusicProgress() {
  if (seekingMusic || !Number.isFinite(musicAudio.duration) || musicAudio.duration <= 0) {
    return;
  }

  musicSeek.value = String((musicAudio.currentTime / musicAudio.duration) * 100);
}

function registerAssetCache() {
  if (!("serviceWorker" in navigator) || window.location.protocol === "file:") {
    return;
  }

  navigator.serviceWorker.register("sw.js").catch(() => {});
}

const heartPages = {
  me: "A tiny corner just for Emelda: soft, sparkly, dramatic in the best way, and fully deserving of this whole production.",
  "Odun & I": "A page for the kind of bond that deserves its own little ribbon, its own inside jokes, and its own birthday spotlight.",
  "F.R.I.E.N.D.S": "For the people who make ordinary days louder, sweeter, funnier, and easier to survive.",
  Family: "For the home team: the prayers, the care, the chaos, the love, and everyone cheering for you today.",
};

const meGalleryImages = [
  "images/optimized/emelda1.jpg",
  "images/optimized/emelda2.jpg",
  "images/optimized/emelda3.jpg",
  "images/optimized/emelda4.jpg",
  "images/optimized/emelda5.jpg",
  "images/optimized/emelda6.jpg",
  "images/optimized/emelda7.jpg",
  "images/optimized/emelda8.jpg",
  "images/optimized/emelda9.jpg",
  "images/optimized/emelda10.jpg",
  "images/optimized/emelda11.jpg",
];

const slideThemes = [
  { name: "23 looks suspiciously good on you", theme: "cream", layout: "feature", note: "Three years of knowing you and somehow you keep upgrading. It is giving premium subscription. It is giving unfair advantage. It is giving birthday girl, unfortunately." },
  { name: "President of showing up for people", theme: "champagne", layout: "diptych", note: "You defend people, feed people, encourage people, and still manage to look cute while doing it. Honestly, rest. The rest of us are underperforming." },
  { name: "Your patience needs its own award", theme: "lavender", layout: "feature", note: "You give people grace like it is on promo. Kind, calm, slow to anger. Very admirable. Very inconvenient for those of us who enjoy a dramatic eye-roll." },
  { name: "Tiny memories, major blackmail material", theme: "ivory", layout: "contact", note: "The TikToks, the dancing, the gist, the laughter, the food. And yes, because it is your birthday, I will temporarily ignore the singing. Temporarily." },
  { name: "CEO of doing the most, beautifully", theme: "peach", layout: "diptych", note: "The confidence, the business brain, the dress sense, the smile. Pick one talent? No. Of course not. Why be considerate when you can be Emelda?" },
  { name: "Annoyingly lovable. Deeply loved.", theme: "cocoa", layout: "finale", note: "I love being your friend. I am rooting for you loudly, seriously, and with only a small amount of sarcasm. May this year be soft, clear, blessed, and very, very good to you." },
];

const odunImages = [
  "images/optimized/EO1.jpg",
  "images/optimized/EO2_.jpg",
  "images/optimized/EO3.jpg",
  "images/optimized/EO4.jpg",
  "images/optimized/EO5.jpg",
  "images/optimized/EO6_.jpg",
  "images/optimized/EO7.jpg",
  "images/optimized/EO8.jpg",
  "images/optimized/EO9.jpg",
  "images/optimized/EO10.jpg",
  "images/optimized/EO11.jpg",
  "images/optimized/EO12.jpg",
  "images/optimized/EO13.jpg",
  "images/optimized/EO14.jpg",
  "images/optimized/EO15.jpg",
  "images/optimized/EO16.jpg",
  "images/optimized/EO17.jpg",
  "images/optimized/EO18.jpg",
  "images/optimized/EO19.jpg",
];

const odunLetter = `Happy Birthday, my beautiful friend

It is hard to believe that I have known you for three years now. Watching you grow into the woman you are today has been such a privilege, and I can boldly say that you are one of the most amazing people I have ever met.

You have such a beautiful heart. You are kind, patient, slow to anger, and full of grace. One of the things I admire most about you is how you never allow bitterness to take root in your heart. You choose understanding, compassion, and love, even when it would be easier not to. Being your friend has taught me so much, especially about giving people grace.

I love your entrepreneurial mindset, your confidence, your boldness, and the way you carry yourself with such strength and conviction. I love your smile, your dress sense, your laughter, and honestly, everything that makes you uniquely you. You are beautiful both inside and out.

Thank you for all the moments you have brightened my days without even realizing it. Thank you for being my voice when I struggled to find mine. Thank you for standing up for me and for so many others. You have always been the kind of person who shows up for people, fights for them, and makes them feel seen. You are truly a girl's girl, and that is one of the countless reasons I love and admire you.

Thank you for every memory we have shared: the TikToks, the dancing, the endless conversations, the laughter, and of course, your amazing food. These moments may seem small, but they have become some of my favorite memories, and I cherish every single one of them. And because it is your birthday, I will overlook the fact that your singing needs a lot of work.

I need you to know this: I love being your friend. I love knowing you. I love having you in my life. You are one of the few people I would choose over and over again, today, tomorrow, and always.

Life will not always be perfect, and there may be difficult seasons ahead, but I hope you never forget that you can always count on me. Just as you have been there for me, I will always be here for you. I am genuinely rooting for you in every area of your life, and whenever you need a helping hand, trust me to show up. By then, I would have perfected my act of service.

As you step into this new year, my prayer for you is that God grants you clarity, peace, and direction. May every area that feels uncertain become clear. May your business flourish beyond your expectations. May every dream God has placed in your heart find expression. May every confusing season give way to understanding, and may every closed door be replaced by one that God Himself has opened.

I know how deeply you trust God, and because I have seen His faithfulness in your life, I trust Him with your future too. The same God who has carried you this far will continue to guide you, provide for you, and exceed every expectation you have.

You are genuinely one of the best people I met in Covenant University, and I am grateful that our paths crossed. Knowing you has made my life richer, brighter, and better.

Thank you for being you. Thank you for your love, your friendship, your kindness, and your heart.

I love you deeply, and I pray that this year becomes one of the most beautiful chapters of your life.

Happy Birthday, my love. May this be your best year yet.`;

const friendLetters = [
  {
    name: "Dideoluwa",
    image: "images/optimized/emelda_dide.jpg",
    opener: "Best friend, judge, business partner",
    letter: `Happy Birthday, baby.

On your special day, I want to say thank you. I want to appreciate you for being the best friend that anyone could ask for. Thank you for always listening to me and judging me sometimes.

Thank you for the laughter and I pray that the world never takes that away from you. I pray that the Lord opens new doors for you.

I see you getting stronger and lovelier, more beautiful and gracious. I see your smile getting wider and buckets even more filled.

I love you. I am shy to tell you. I see every sacrifice you make for me and only the Lord can reward you.

My supportive friend, reading partner and business partner; the world is your oyster and I cannot wait to see you do great and big things.

Your friend like sister,
Dideoluwa`,
  },
  {
    name: "Oluwateniola",
    image: "images/optimized/emelda_teni.jpg",
    opener: "Choice sister, lifetime tenant",
    letter: `To My Choice Sister, Emelda,

Happy 23rd Birthday, Emelda.

Where do I even begin? As I sit here trying to write this, I realize words will never truly capture how much you mean to me or how grateful I am that God brought you into my life. You are genuinely one of the greatest blessings He has given me.

You have played such a significant role in shaping me into a better version of myself. You have called me out when I needed it, encouraged me when I doubted myself, celebrated me louder than I celebrated myself, and constantly reminded me of who I could become.

Before university, I honestly did not have the best perspective on friendships. I was not sure people really stayed. I was not sure sisterhood like this actually existed. But then there was you.

You taught me what genuine friendship looks like. Underneath all the sarcasm and your occasional "abeg, rest" attitude is one of the softest, kindest, most selfless hearts I have ever encountered.

You love people so intentionally. You serve so effortlessly. You give so freely. At the same time, I deeply admire that you know when to draw boundaries.

We have laughed, complained, gossiped, grown, prayed, stressed over school, and now we are about to graduate. Life is about to take us in different directions, but this is not goodbye. Distance does not change what we have built. You are stuck with me for life.

As you step into 23, I pray that this becomes the year where you never again question your potential. Keep pushing your business. Keep dreaming bigger. Keep taking up space. Keep believing in yourself.

I pray that happiness never departs from you. May joy become your daily companion. May peace fill every corner of your heart. May favour continually speak for you. May God bless the work of your hands beyond your expectations.

Do not ever settle for less. Never. You are deserving of so much more than manageable, almost, or good enough.

Thank you for choosing me too. Thank you for loving me. Thank you for helping me become better. Thank you for being my sister.

Happy 23rd Birthday, my Emelda.

Forever your sister,
Oluwateniola`,
  },
  {
    name: "Eri",
    image: "images/optimized/emelda_eri.jpg",
    opener: "First CU friend, permanent disturbance",
    letter: `Emeldaaaaaaaa

I really like screaming your name. It is fun to shout it.

Happy birthday!!!!! I pray that God grants your heart's desires and more.

You were my first friend in CU, and we grew to be best friends. I am happy I met you because you are to me, a sister and a friend in one.

Your bold confidence, even in small things, is truly remarkable and is a silent reminder that I can be the same. You started your business despite fears and worked hard to make it what it is now, and that encouraged me to do the same for mine.

So I am very grateful for you in my life. I bless God for the way we met and what we are now.

Even if time or distance takes us apart, I will always remember and be grateful for you. But mostly, you cannot really get rid of me. I will always come back to bite you.

Have a lovely day SS.

Eri`,
  },
  {
    name: "Annie",
    image: "images/optimized/emelda_annie.jpg",
    opener: "Roommate lore, business witness",
    letter: `Love Dearest Emelda,

I have come to realise our friendship is so unique, beautiful, and I am incredibly grateful.

Your bed was such a safe place for me, a perfect place to run to, snack, and importantly sleep. I did not realise how I loved you until every time I would effortlessly talk about my friend Emelda to people that are now in my life.

We may not text daily, but you have proved that you will always be a call away, amen.

I am always proud of the girl that explored different hustles, then said in 200 level that she would start a business, and she did.

That speaker act will always be dear in my heart. Cheers to many more gifts, girl. I will always be grateful for the joy you have brought into my life. Maybe you are my favourite second repeated roommate.

I recall how you encouraged me after my first heartbreak in CU. Thank you for that timely counsel and your support over the years.

I look forward to us having brunch, but for the first time, the bills are on you. Hehe.

Like play, I was called to DJ at your first birthday. Now it is your last one here and we are friends. It is bittersweet that I will not randomly see Emelda on Tuesday or any other day.

I pray that in your age, everything you have prayed for comes to pass. Your business gains more visibility, sells out at many more trade fairs, and most importantly your days are graced with favour, joy, and strength.

Happy Birthday to the girl I started talking to in the toilet and found out you were Igbo too.

Love from Ms Annie`,
  },
  {
    name: "Queen",
    image: "images/optimized/emelda_queen.jpg",
    opener: "Soft prayer, solid friend",
    letter: `Happy Birthday Emelda,

Today, I celebrate with you.

Thank you for being a good friend. Your listening ear, and the efforts you make towards helping your friends when you do. I appreciate the support you have given me.

You have a beautiful heart, and I pray you never lose that. May this new year of your life be filled with joy that lasts, peace that surpasses understanding, and countless reasons to smile.

May every dream God has placed in your heart begin to unfold in the most beautiful way. May He order your steps, grant you wisdom for every decision, and surround you with people who genuinely love, appreciate, and celebrate you.

I pray that you experience growth in every area of your life: spiritually, emotionally, academically, financially, and in your relationships.

As you grow older, may you also grow stronger, wiser, and more confident in the amazing woman you are becoming. May this new chapter bring fulfillment, purpose, and testimonies that leave you in awe of God's faithfulness.

With lots of love,
Queen.`,
  },
  {
    name: "Ini",
    image: "",
    opener: "No photo, still unforgettable",
    letter: `Happy birthday, EMELDAA!

Twenty-three looks good on you already. I have known you since our first year of uni, and even though we have not always been close through the years, you have always stood out to me.

You are such a light, resilient, funny, so real, ambitious, smart, and genuinely one of the best kinds of people to know.

I am so grateful I got to meet you. You are honestly not someone easily forgotten, and I mean that in the best way.

I hope the years ahead bring you closer to everything you have ever wanted to be, and I hope our paths keep crossing so I get to watch it happen.

May your light never dim. May this new age bring you nothing but the kind of joy, peace, and success you deserve.

Happy birthday, girl. Here is to you and your new chapter.

Ini`,
  },
  {
    name: "Princess",
    image: "images/optimized/emedla_princess.jpg",
    opener: "Flooded-room historian",
    letter: `To Emelda,

Sunshine of our flooded room. Happy birthdayyyyyyy. Congratulations.

I do not know what to write. It was nice having you as a roommate, even when your friends awakened me from my slumber.

You and Eri's gift to me was one of the most thoughtful gifts I have ever received and I will treasure it, but I shall never tell you.

I am glad you found such wonderful friends. Your madness complements each other so well.

Happy birthday again, Emelda. More life and ego.

Princess`,
  },
];

const familyLetters = [
  {
    name: "Sis Uche",
    image: "images/optimized/emelda2.jpg",
    style: "star-note",
    letter: `Oluchukwu!

I thank God for your life and your impact in the Njoku family. I am proud to have you as a sister.

I pray God's blessings and favor over you. I pray God grants you your heart desires and protects and preserves you.

Shine brighter than a star. Bask in the glory of God, and be protected in the power of the Holy Ghost.

You are loved. Have a blast this birthday.

Just show me the bill...

Love ya!
From Sis Uche`,
  },
  {
    name: "Cassie",
    image: "images/optimized/emelda5.jpg",
    style: "soft-letter",
    letter: `My Dearest Lulu,

Happy Birthday, my sweet sister and almighty plantain chopper.

Today, as you celebrate another year of your beautiful life, I want to tell you how grateful I am for you. Having you as my little sister has been one of life's greatest blessings. You bring so much warmth, strength, and light into the lives of everyone who knows you.

As I look back on your journey, I cannot help but admire the incredible person you have become. Life has not always been easy, and I know there have been moments filled with tears, disappointment, and challenges. Yet through it all, you have remained strong.

You have grown so beautifully, not just in age, but in character, wisdom, kindness, and grace. Your tears never defined you; they watered the beautiful person you are becoming.

Thank you for being yourself. Thank you for your love, your laughter, your caring heart, and for reminding me that strength does not always look loud. It often looks like choosing to keep going, even when life gets hard.

As you begin this new chapter, I pray that your days will be filled with joy, peace, good health, and countless opportunities. May God continue to guide your steps, strengthen your heart, and bless you beyond your expectations.

Never stop believing in yourself. The best is still ahead of you, and I have no doubt that you will continue to grow into an even more remarkable woman.

Happy Birthday once again, Lulu. I love you more than words can express, and I will always be proud of you.

With all my love,
Cassie`,
  },
  {
    name: "Chekube",
    image: "images/optimized/emelda7.jpg",
    style: "prayer-slip",
    letter: `Happy birthday, Oluchi.

I pray God continues to bless you, grants you more increase and favour, and that the hand of God never departs from your life.

You have been a great and wonderful sister to me. I cannot imagine you not being my sister.

Thanks for always being you and shining.

I love you so much, and have a wonderful birthday.

Love,
Chekube`,
  },
  {
    name: "Esther",
    image: "images/optimized/emelda9.jpg",
    style: "sunshine-card",
    letter: `Happy birthday, my Shaylaaa.

May this new age bring you so many beautiful moments, memories, happiness, and fulfillment.

Your energy radiates in every room you enter. You are smart, you are beautiful, and there is never a dull moment with you.

You are such a sunshine bottled up and an agbero at the same time.

I pray for grace in everything you do. I pray for favour that surpasses understanding.

I cannot wait for you to do great things. I am so, so proud of you, my graduate.

Happy birthday. I love you.

From Esther`,
  },
  {
    name: "Chioma",
    image: "images/optimized/emelda11.jpg",
    style: "big-sister",
    letter: `Happy Birthday, My Darling Lulu!

Watching you grow has been one of the greatest privileges of my life. From the little girl I practically helped raise, because you know you are my first child, to the incredible young woman you have become today, your journey has filled me with so much pride.

I love you, my Lulu, my best girl, action lady, prayer warrior, smart lady, business mogul. You are my angel on earth.

I have seen you face challenges with strength, pursue your dreams with determination, and build your brand with passion, consistency, and resilience. Every milestone you have reached is a testament to your hard work and the amazing person you are.

Beyond all your accomplishments, what I treasure most is the kind of sister you have been to me. Your love, support, loyalty, and the special bond we share mean more than words can express.

Thank you for always being there and for making my life brighter with your crazy self, loud laughter, warm smile, and the love you have shown me.

As you celebrate another year, I pray this new chapter brings you even greater opportunities, deeper joy, good health, and abundant blessings. May everything you have been working towards flourish beyond your expectations, and may you continue to inspire everyone around you.

Happy birthday once again, Lulu. Keep shining, keep believing in yourself, and keep being the phenomenal woman you are. I would literally take a bullet for you.

I love you always, and I will always be proud of you. Here is to many more beautiful years ahead.

Love from your sister,
Chioma`,
  },
];

const musicTracks = {
  box: { title: "Gift box shaking", src: "music/box_shaking.mp3", loop: true },
  birthday: { title: "Birthday countdown", src: "music/birthday.mp3", loop: true },
  me: { title: "Kante", src: "music/kante.mp3", loop: true },
  odun: { title: "Smile for Me", src: "music/smile_for_me.mp3", loop: true },
  friends: { title: "How Are My Friends", src: "music/how_are_my_friend.mp3", loop: true },
  family: { title: "Count on Me", src: "music/count_on_me.mp3", loop: true },
};

const musicAudio = new Audio();
musicAudio.preload = "auto";
musicAudio.volume = 0.74;

const boxAudio = new Audio(musicTracks.box.src);
boxAudio.preload = "auto";
boxAudio.loop = true;
boxAudio.volume = 0.42;

let slideIndex = 0;
let slideTimer = null;
let soundOn = false;
let slideshowPaused = false;
let chalkTimer = null;
let odunMotionTimer = null;
let odunMotionStep = 0;
let activeOdunSlide = 0;
let familyTypingTimers = [];
let familyObserver = null;
let friendTypingTimers = [];
let friendObserver = null;
let activeTrackKey = "";
let seekingMusic = false;
let musicDrag = null;
let boxSoundStopped = false;

function queueNextSlide() {
  clearInterval(slideTimer);
  slideTimer = null;

  if (slideshowPaused) {
    return;
  }

  slideTimer = window.setInterval(() => {
    slideIndex = (slideIndex + 1) % slideThemes.length;
    renderSlide();
  }, 20000);
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, lowPowerMode ? 1 : 1.35);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildStrands();
}

function buildStrands() {
  strands.length = 0;
  const count = Math.min(lowPowerMode ? 190 : 280, Math.ceil(window.innerWidth / (lowPowerMode ? 4.8 : 3.2)));

  for (let i = 0; i < count; i += 1) {
    const x = (i / count) * window.innerWidth;
    const isHighlight = Math.random() > 0.86;
    const depth = 0.65 + Math.random() * 0.7;

    strands.push({
      x,
      baseX: x,
      displacement: 0,
      velocity: 0,
      width: isHighlight ? 1 + Math.random() * 1.2 : 2.4 + Math.random() * 4.2,
      color: isHighlight ? "#ffffff" : palette[Math.floor(Math.random() * (palette.length - 1))],
      alpha: isHighlight ? 0.76 : 0.5 + Math.random() * 0.4,
      depth,
      length: window.innerHeight * (0.56 + Math.random() * 0.62),
      topLag: Math.random() * window.innerHeight * 0.48,
      rainOffset: Math.random() * window.innerHeight,
      rainSpeed: 0.75 + Math.random() * 2.4,
      segmentGap: window.innerHeight * (0.22 + Math.random() * 0.28),
      phase: Math.random() * Math.PI * 2,
      speed: 0.45 + Math.random() * 1.15,
      shimmer: Math.random() * (lowPowerMode ? 0.3 : 0.55),
    });
  }
}

function drawRoundedBackdrop() {
  const inset = Math.max(0, Math.min(window.innerWidth, window.innerHeight) * 0.01);
  const radius = Math.min(34, window.innerWidth * 0.06);

  ctx.save();
  ctx.globalAlpha = 0.18 * curtainProgress;
  ctx.fillStyle = "#ff9bc4";
  ctx.beginPath();
  ctx.roundRect(inset, inset, window.innerWidth - inset * 2, window.innerHeight - inset * 2, radius);
  ctx.fill();
  ctx.restore();
}

function drawCenterSplit() {
  const splitWidth = Math.max(8, window.innerWidth * 0.018);
  const x = window.innerWidth / 2 - splitWidth / 2;

  ctx.save();
  ctx.globalAlpha = 0.92 * curtainProgress;
  const gradient = ctx.createLinearGradient(x, 0, x + splitWidth, 0);
  gradient.addColorStop(0, "rgba(255,255,255,0)");
  gradient.addColorStop(0.48, "rgba(255,255,255,0.96)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(x, 0, splitWidth, window.innerHeight);
  ctx.restore();
}

function drawStrand(strand, now) {
  const progressHeight = window.innerHeight * curtainProgress;
  const wave = Math.sin(now * 0.0014 * strand.speed + strand.phase) * 4.2 * strand.depth;
  const revealTop = -strand.topLag * (1 - curtainProgress);
  const rain = streamersActive ? (strand.rainOffset + now * 0.045 * strand.rainSpeed) % strand.segmentGap : 0;
  const top = revealTop - strand.segmentGap + rain;
  const visibleLength = Math.min(strand.length + progressHeight * 0.34, window.innerHeight * 1.18);
  const bottom = top + visibleLength;
  const activeX = strand.baseX + strand.displacement;
  const shine = 0.65 + Math.sin(now * 0.005 + strand.phase) * strand.shimmer;

  ctx.save();
  ctx.globalAlpha = strand.alpha * curtainProgress;
  ctx.lineWidth = strand.width;
  ctx.lineCap = "round";
  ctx.strokeStyle = strand.color;
  ctx.beginPath();

  const segments = lowPowerMode ? 4 : 5;
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const y = top + (bottom - top) * t;
    const x =
      activeX +
      wave * Math.sin(t * Math.PI * 2 + strand.phase) +
      strand.displacement * 0.22 * Math.sin(t * Math.PI);

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.stroke();

  if (!lowPowerMode && shine > 0.82 && strand.width > 2.4) {
    ctx.globalAlpha = 0.28 * curtainProgress;
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(activeX + 0.6, top + 12);
    ctx.lineTo(activeX + 0.6, bottom - 10);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTexture(now) {
  const flecks = Math.floor((lowPowerMode ? 28 : 64) * curtainProgress);
  ctx.save();

  for (let i = 0; i < flecks; i += 1) {
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * window.innerHeight;
    const size = Math.random() * 1.9 + 0.4;
    ctx.globalAlpha = (0.18 + Math.random() * 0.34) * curtainProgress;
    ctx.fillStyle = Math.random() > 0.42 ? "#ffffff" : "#ffcae0";
    ctx.fillRect(x + Math.sin(now * 0.001 + i) * 2, y, size, size * 1.8);
  }

  ctx.restore();
}

function moveStrands(delta) {
  if (!streamersActive) {
    return;
  }

  strands.forEach((strand) => {
    if (pointer.active) {
      const distanceX = pointer.x - (strand.baseX + strand.displacement);
      const reach = 95 + strand.width * 18;
      const horizontalInfluence = Math.max(0, 1 - Math.abs(distanceX) / reach);
      const verticalDrift = 0.65 + Math.sin(pointer.y / window.innerHeight * Math.PI) * 0.35;

      if (horizontalInfluence > 0) {
        const direction = distanceX === 0 ? 1 : -Math.sign(distanceX);
        const handSweep = pointer.velocityX * 0.38;
        const push = direction * horizontalInfluence * 13 * verticalDrift + handSweep * horizontalInfluence;
        strand.velocity += push * strand.depth;
      }
    }

    strand.velocity += -strand.displacement * 0.035;
    strand.velocity *= 0.82;
    strand.displacement += strand.velocity * delta;
    strand.displacement = Math.max(-120, Math.min(120, strand.displacement));
  });
}

function drawCurtain(now) {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  drawRoundedBackdrop();

  strands.forEach((strand) => drawStrand(strand, now));
  drawCenterSplit();
  if (!lowPowerMode || curtainFrame % 3 === 0) {
    drawTexture(now);
  }
}

function animateCurtain(now) {
  const delta = Math.min((now - lastTime) / 16.67, 2);
  lastTime = now;
  curtainFrame += 1;

  if (streamersActive) {
    curtainProgress = Math.min(1, curtainProgress + 0.018 * delta);
  }

  pointer.strength *= 0.92;
  pointer.velocityX *= 0.72;
  pointer.velocityY *= 0.72;
  moveStrands(delta);
  drawCurtain(now);
  rafId = requestAnimationFrame(animateCurtain);
}

function startStreamers() {
  streamersActive = true;
  document.body.classList.add("streamers-active");
  lastTime = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(animateCurtain);
  window.setTimeout(startCountdown, 360);
}

function setCountdownValue(value) {
  countdown.hidden = false;
  countdown.textContent = value;
  countdown.classList.remove("is-popping");
  void countdown.offsetWidth;
  countdown.classList.add("is-popping");
}

function startCountdown() {
  if (!streamersActive || countdownStarted) {
    return;
  }

  countdownStarted = true;
  const values = ["3", "2", "1"];
  values.forEach((value, index) => {
    window.setTimeout(() => setCountdownValue(value), index * 850);
  });
  window.setTimeout(showBirthdayScene, values.length * 850 + 420);
}

function showBirthdayScene() {
  if (finalSceneShown) {
    return;
  }

  finalSceneShown = true;
  streamersActive = false;
  document.body.classList.remove("streamers-active");
  countdown.classList.remove("is-popping");
  countdown.hidden = true;

  window.setTimeout(() => {
    document.body.classList.add("final-scene");
    birthdayScene.hidden = false;
    birthdayScene.classList.add("is-visible");
    cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }, 120);
}

function openGift() {
  if (surprise.classList.contains("is-open")) {
    return;
  }

  stopBoxSound();
  playTrack("birthday", true);
  giftButton.setAttribute("aria-label", "Birthday present opened");
  giftButton.disabled = true;

  requestAnimationFrame(() => {
    surprise.classList.add("is-open");
    startStreamers();
    warmNextExperienceImages();
  });

  if ("vibrate" in navigator) {
    navigator.vibrate([35, 20, 45]);
  }
}

function showHeartScene() {
  birthdayScene.classList.remove("is-visible");
  document.body.classList.add("heart-scene-active");
  heartScene.hidden = false;
  warmNextExperienceImages();

  window.setTimeout(() => {
    birthdayScene.hidden = true;
    heartScene.classList.add("is-visible");
  }, 140);
}

function makeHeartBurst(x, y) {
  const burst = document.createElement("span");
  burst.className = "heart-burst";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  document.body.append(burst);

  for (let i = 0; i < 10; i += 1) {
    const particle = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.35;
    const distance = 56 + Math.random() * 110;

    particle.className = "heart-pop-particle";
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    document.body.append(particle);

    window.setTimeout(() => particle.remove(), 560);
  }

  window.setTimeout(() => burst.remove(), 520);
}

function stopOdunPage() {
  clearInterval(chalkTimer);
  clearInterval(odunMotionTimer);
  chalkTimer = null;
  odunMotionTimer = null;
  odunMotionGallery.replaceChildren();
  odunMotionGallery.className = "odun-motion-gallery";
  chalkLetterText.textContent = "";
}

function stopFriendsPage() {
  friendTypingTimers.forEach((timer) => clearInterval(timer));
  friendTypingTimers = [];
  if (friendObserver) {
    friendObserver.disconnect();
    friendObserver = null;
  }
}

function stopFamilyPage() {
  familyTypingTimers.forEach((timer) => clearInterval(timer));
  familyTypingTimers = [];
  if (familyObserver) {
    familyObserver.disconnect();
    familyObserver = null;
  }
}

function typeFriendLetter(target, text, speed, chunkSize) {
  let index = 0;
  target.textContent = "";

  const timer = window.setInterval(() => {
    target.textContent += text.slice(index, index + chunkSize);
    index += chunkSize;

    if (index >= text.length) {
      clearInterval(timer);
      friendTypingTimers = friendTypingTimers.filter((item) => item !== timer);
    }
  }, speed);

  friendTypingTimers.push(timer);
}

function startChalkLetter() {
  clearInterval(chalkTimer);
  chalkLetterText.textContent = "";
  let index = 0;

  chalkTimer = window.setInterval(() => {
    chalkLetterText.textContent += odunLetter.slice(index, index + 2);
    index += 2;

    if (index >= odunLetter.length) {
      clearInterval(chalkTimer);
      chalkTimer = null;
    }
  }, 70);
}

function renderOdunMotionFrames() {
  odunMotionGallery.replaceChildren();
  odunMotionGallery.className = `odun-motion-gallery odun-layout-${activeOdunSlide + 1}`;

  for (let i = 0; i < 3; i += 1) {
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    const imageIndex = activeOdunSlide * 3 + i;

    figure.className = `odun-frame lace-photo frame-style-${((activeOdunSlide + i) % 6) + 1} odun-frame-${i + 1}`;
    setupImage(img, odunImages[imageIndex], i === 0 ? "high" : "auto");
    figure.append(img);
    odunMotionGallery.append(figure);
  }

  const sticker = document.createElement("span");
  const doodleOne = document.createElement("span");
  const doodleTwo = document.createElement("span");

  sticker.className = "odun-sticker";
  sticker.textContent = ["bestie files", "soft chaos", "receipts", "cute evidence", "very unserious", "forever coded"][activeOdunSlide];
  doodleOne.className = "odun-doodle odun-doodle-one";
  doodleTwo.className = "odun-doodle odun-doodle-two";
  odunMotionGallery.append(sticker, doodleOne, doodleTwo);

  activeOdunSlide = (activeOdunSlide + 1) % 6;
  odunMotionStep = activeOdunSlide;
}

function startOdunMotionGallery() {
  clearInterval(odunMotionTimer);
  odunMotionStep = 0;
  activeOdunSlide = 0;
  renderOdunMotionFrames();
  odunMotionTimer = window.setInterval(renderOdunMotionFrames, 7200);
}

function renderFriendsPage() {
  stopFriendsPage();
  friendsPage.replaceChildren();
  const fragment = document.createDocumentFragment();

  if ("IntersectionObserver" in window) {
    friendObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.target.dataset.typed === "true") {
            return;
          }

          entry.target.dataset.typed = "true";
          typeFriendLetter(
            entry.target._friendCopy,
            entry.target._friendText,
            entry.target._friendSpeed,
            entry.target._friendChunk
          );

          if (friendObserver) {
            friendObserver.unobserve(entry.target);
          }
        });
      },
      { root: heartDetail, threshold: 0.18 }
    );
  }

  friendLetters.forEach((friend, index) => {
    const row = document.createElement("article");
    const photo = document.createElement("figure");
    const letter = document.createElement("section");
    const label = document.createElement("p");
    const title = document.createElement("h3");
    const body = document.createElement("p");

    row.className = `friend-letter-row ${index % 2 === 1 ? "is-reverse" : ""} friend-theme-${(index % 7) + 1}`;
    photo.className = `friend-photo-frame friend-frame-${(index % 7) + 1}`;
    letter.className = `friend-letter-card friend-paper-${(index % 7) + 1}`;
    label.className = "friend-label";
    body.className = "friend-copy";

    label.textContent = friend.opener;
    title.textContent = friend.name;
    body.textContent = "";

    if (friend.image) {
      const img = document.createElement("img");
      setupImage(img, friend.image);
      photo.append(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "friend-placeholder";
      placeholder.innerHTML = `<strong>${friend.name}</strong><span>A Lirru bit camera shy</span>`;
      photo.classList.add("is-placeholder");
      photo.append(placeholder);
    }

    letter.append(label, title, body);
    row.append(photo, letter);
    row._friendCopy = body;
    row._friendText = friend.letter;
    row._friendSpeed = 44 + index * 4;
    row._friendChunk = index > 1 ? 4 : 3;
    fragment.append(row);

    if (friendObserver) {
      friendObserver.observe(row);
    } else if (index === 0) {
      typeFriendLetter(body, friend.letter, 44, 3);
    }
  });

  friendsPage.append(fragment);
}

function typeFamilyLetter(target, text, speed, chunkSize) {
  let index = 0;
  target.textContent = "";

  const timer = window.setInterval(() => {
    target.textContent += text.slice(index, index + chunkSize);
    index += chunkSize;

    if (index >= text.length) {
      clearInterval(timer);
      familyTypingTimers = familyTypingTimers.filter((item) => item !== timer);
    }
  }, speed);

  familyTypingTimers.push(timer);
}

function renderFamilyPage() {
  stopFamilyPage();
  familyPage.replaceChildren();
  const fragment = document.createDocumentFragment();

  if ("IntersectionObserver" in window) {
    familyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.target.dataset.typed === "true") {
            return;
          }

          entry.target.dataset.typed = "true";
          typeFamilyLetter(
            entry.target._familyCopy,
            entry.target._familyText,
            entry.target._familySpeed,
            entry.target._familyChunk
          );
          if (familyObserver) {
            familyObserver.unobserve(entry.target);
          }
        });
      },
      { root: heartDetail, threshold: 0.18 }
    );
  }

  const intro = document.createElement("header");
  intro.className = "family-intro";
  intro.innerHTML = `
    <p>from the family</p>
    <h3>Home team speeches, but make them pretty</h3>
  `;
  fragment.append(intro);

  familyLetters.forEach((member, index) => {
    const row = document.createElement("article");
    const portrait = document.createElement("figure");
    const img = document.createElement("img");
    const note = document.createElement("section");
    const label = document.createElement("p");
    const title = document.createElement("h3");
    const copy = document.createElement("p");

    row.className = `family-letter-row family-style-${(index % 5) + 1} ${index % 2 === 1 ? "is-flipped" : ""}`;
    portrait.className = "family-portrait";
    note.className = `family-writing-note ${member.style}`;
    label.className = "family-label";
    copy.className = "family-copy";

    setupImage(img, member.image);
    label.textContent = "letter from";
    title.textContent = member.name;

    portrait.append(img);
    note.append(label, title, copy);
    row.append(portrait, note);
    fragment.append(row);
    row._familyCopy = copy;
    row._familyText = member.letter;
    row._familySpeed = 54 + index * 6;
    row._familyChunk = index > 1 ? 4 : 3;

    if (familyObserver) {
      familyObserver.observe(row);
    } else if (index === 0) {
      typeFamilyLetter(copy, member.letter, 54, 3);
    }
  });

  familyPage.append(fragment);
}

function openHeartDetail(card) {
  const title = card.dataset.heart;
  const rect = card.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  makeHeartBurst(x, y);
  warmDetailImages(title);
  stopOdunPage();
  stopFriendsPage();
  stopFamilyPage();
  heartDetail.classList.toggle("is-me-detail", title === "me");
  heartDetail.classList.toggle("is-odun-detail", title === "Odun & I");
  heartDetail.classList.toggle("is-friends-detail", title === "F.R.I.E.N.D.S");
  heartDetail.classList.toggle("is-family-detail", title === "Family");
  detailCard.classList.toggle("is-me-gallery", title === "me");
  detailCard.classList.toggle("is-odun-page", title === "Odun & I");
  detailCard.classList.toggle("is-friends-page", title === "F.R.I.E.N.D.S");
  detailCard.classList.toggle("is-family-page", title === "Family");
  detailTitle.textContent = title === "me" ? "Happy 23rd Birthday" : title;
  detailText.textContent = heartPages[title] || "A soft little birthday page, made just for you.";
  detailGallery.replaceChildren();
  friendsPage.replaceChildren();
  familyPage.replaceChildren();
  odunMotionGallery.replaceChildren();
  chalkLetterText.textContent = "";
  detailGallery.hidden = true;
  odunPage.hidden = true;
  friendsPage.hidden = true;
  familyPage.hidden = true;
  detailGallery.style.display = "none";
  odunPage.style.display = "none";
  friendsPage.style.display = "none";
  familyPage.style.display = "none";
  slideshowButton.hidden = title !== "me";

  if (title === "me") {
    detailGallery.hidden = false;
    detailGallery.style.display = "";
    playTrack("me", true);
    meGalleryImages.forEach((src, index) => {
      const frame = document.createElement("figure");
      const img = document.createElement("img");
      frame.className = `lace-photo frame-style-${(index % 6) + 1}`;
      frame.style.setProperty("--tilt", `${[-6, 4, -2, 6, 3, -5, 5, -3][index]}deg`);
      setupImage(img, src, index < 4 ? "high" : "auto");
      frame.append(img);
      detailGallery.append(frame);
    });
  }

  if (title === "Odun & I") {
    odunPage.hidden = false;
    odunPage.style.display = "";
    playTrack("odun", true);
    detailTitle.textContent = "Happy 23rd Birthday";
    detailText.textContent = "";
    startChalkLetter();
    startOdunMotionGallery();
  }

  if (title === "F.R.I.E.N.D.S") {
    friendsPage.hidden = false;
    friendsPage.style.display = "";
    playTrack("friends", true);
    detailTitle.textContent = "Happy 23rd Birthday";
    detailText.textContent = "";
    renderFriendsPage();
  }

  if (title === "Family") {
    familyPage.hidden = false;
    familyPage.style.display = "";
    playTrack("family", true);
    detailText.textContent = "";
    renderFamilyPage();
  }

  window.setTimeout(() => {
    heartScene.classList.remove("is-visible");
    heartDetail.hidden = false;
    heartDetail.classList.add("is-visible");
  }, 180);
}

function renderSlide() {
  const slide = slideThemes[slideIndex % slideThemes.length];
  const imageIndex = slideIndex % meGalleryImages.length;
  const image = meGalleryImages[imageIndex];
  const card = document.createElement(slide.layout === "story" ? "article" : "figure");

  slideStage.replaceChildren();
  slideshowShell.dataset.theme = slide.theme;
  slideCaption.textContent = "";
  slideProgress.style.animation = "none";
  void slideProgress.offsetWidth;
  slideProgress.style.animation = slideshowPaused ? "none" : "slideProgress 20s linear forwards";

  if (slide.layout === "story") {
    card.className = "story-slide editorial-slide";
    card.innerHTML = `
      <strong>${slide.name}</strong>
      <small>${slide.note}</small>
      <span class="story-line" aria-hidden="true"></span>
    `;
  } else {
    const secondary = meGalleryImages[(imageIndex + 3) % meGalleryImages.length];
    const tertiary = meGalleryImages[(imageIndex + 6) % meGalleryImages.length];
    const quaternary = meGalleryImages[(imageIndex + 8) % meGalleryImages.length];
    card.className = `editorial-slide layout-${slide.layout}`;
    card.style.setProperty("--slide-tilt", `${[-2, 2.5, -1.2, 3, -2.8, 1.4][slideIndex % 6]}deg`);
    card.innerHTML = `
      <div class="editorial-copy">
        <strong>${slide.name}</strong>
        <p>${slide.note}</p>
      </div>
      <div class="editorial-media">
        <span class="pen-doodle doodle-spark" aria-hidden="true"></span>
        <span class="pen-doodle doodle-loop" aria-hidden="true"></span>
        <span class="pen-note" aria-hidden="true">${["too cute", "proof", "main character", "soft life", "birthday evidence", "iconic"][slideIndex % 6]}</span>
        <img class="primary-slide-image" src="${image}" alt="" draggable="false" />
        <img class="support-image support-one" src="${secondary}" alt="" draggable="false" />
        <img class="support-image support-two" src="${tertiary}" alt="" draggable="false" />
        <img class="support-image support-three" src="${quaternary}" alt="" draggable="false" />
      </div>
    `;

    card.querySelectorAll("img").forEach((img, index) => {
      img.decoding = "async";
      img.loading = "eager";
      if ("fetchPriority" in img) {
        img.fetchPriority = index === 0 ? "high" : "auto";
      }
    });
  }

  slideStage.append(card);
  requestAnimationFrame(() => card.classList.add("is-active"));
}

function startSlideshow() {
  heartDetail.classList.remove("is-visible");
  slideshowScene.hidden = false;
  playTrack("me", true);
  warmImagesInBatches(meGalleryImages, lowPowerMode ? 3 : 5);
  slideshowPaused = false;
  pauseSlideButton.textContent = "Pause";
  pauseSlideButton.setAttribute("aria-pressed", "false");
  slideProgress.style.animationPlayState = "running";
  slideIndex = 0;
  slideStage.replaceChildren();
  renderSlide();

  window.setTimeout(() => slideshowScene.classList.add("is-visible"), 40);
  queueNextSlide();
}

function closeSlideshow() {
  clearInterval(slideTimer);
  slideTimer = null;
  slideshowPaused = false;
  slideshowScene.classList.remove("is-visible");
  slideProgress.style.animation = "none";
  pauseSlideButton.textContent = "Pause";
  pauseSlideButton.setAttribute("aria-pressed", "false");

  window.setTimeout(() => {
    slideshowScene.hidden = true;
    slideStage.replaceChildren();
    heartDetail.classList.add("is-visible");
  }, 160);
}

function goToSlide(direction) {
  slideIndex = (slideIndex + direction + slideThemes.length) % slideThemes.length;
  renderSlide();
  queueNextSlide();
}

function toggleSlideshowPause() {
  slideshowPaused = !slideshowPaused;
  pauseSlideButton.textContent = slideshowPaused ? "Play" : "Pause";
  pauseSlideButton.setAttribute("aria-pressed", String(slideshowPaused));
  slideProgress.style.animationPlayState = slideshowPaused ? "paused" : "running";

  if (slideshowPaused) {
    clearInterval(slideTimer);
    slideTimer = null;
    return;
  }

  queueNextSlide();
}

function toggleSound() {
  soundOn = !soundOn;
  soundToggle.setAttribute("aria-pressed", String(soundOn));
  soundToggle.classList.toggle("is-on", soundOn);
}

resizeCanvas();
registerAssetCache();
warmImage("images/giftbox.svg", "high");
warmNextExperienceImages();
window.addEventListener("resize", () => {
  resizeCanvas();
  if (!siteMusicPlayer.hidden && siteMusicPlayer.style.left) {
    const rect = siteMusicPlayer.getBoundingClientRect();
    moveMusicPlayer(rect.left, rect.top);
  }
});
giftButton.addEventListener("pointerenter", startBoxSound);
giftButton.addEventListener("pointerdown", startBoxSound);
giftButton.addEventListener("touchstart", startBoxSound, { passive: true });
giftButton.addEventListener("focus", startBoxSound);
giftButton.addEventListener("keydown", startBoxSound);
giftButton.addEventListener("click", openGift);
acceptButton.addEventListener("click", showHeartScene);

canvas.addEventListener("pointermove", (event) => {
  pointer.previousX = pointer.x;
  pointer.previousY = pointer.y;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.velocityX = pointer.x - pointer.previousX;
  pointer.velocityY = pointer.y - pointer.previousY;
  pointer.active = true;
  pointer.strength = 1;
});

canvas.addEventListener("pointerdown", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.previousX = event.clientX;
  pointer.previousY = event.clientY;
  pointer.velocityX = 0;
  pointer.velocityY = 0;
  pointer.active = true;
  pointer.strength = 1.25;
});

canvas.addEventListener("pointerup", () => {
  pointer.active = false;
});

canvas.addEventListener("pointercancel", () => {
  pointer.active = false;
});

canvas.addEventListener("pointerleave", () => {
  pointer.active = false;
});

denyButton.addEventListener("click", () => {
  birthdayQuestion.textContent = "I believe you made a mistake, like you have a choice!";
  denyButton.classList.add("is-hidden");
  acceptButton.textContent = "ACCEPT";
  acceptButton.classList.add("is-insistent");
});

heartCards.forEach((card) => {
  card.addEventListener("click", () => openHeartDetail(card));
});

detailBackButton.addEventListener("click", () => {
  clearInterval(slideTimer);
  stopOdunPage();
  stopFriendsPage();
  stopFamilyPage();
  heartDetail.classList.remove("is-visible");
  window.setTimeout(() => {
    heartDetail.hidden = true;
    heartScene.classList.add("is-visible");
  }, 140);
});

slideshowButton.addEventListener("click", startSlideshow);
slideshowCloseButton.addEventListener("click", closeSlideshow);
prevSlideButton.addEventListener("click", () => goToSlide(-1));
pauseSlideButton.addEventListener("click", toggleSlideshowPause);
nextSlideButton.addEventListener("click", () => goToSlide(1));
soundToggle.addEventListener("click", toggleSound);
musicPlayButton.addEventListener("click", () => {
  if (musicAudio.paused) {
    musicAudio.play().catch(() => {});
  } else {
    musicAudio.pause();
  }
  updateMusicButton();
});
musicBackButton.addEventListener("click", () => seekMusic(-10));
musicForwardButton.addEventListener("click", () => seekMusic(10));
musicSeek.addEventListener("input", () => {
  seekingMusic = true;
});
musicSeek.addEventListener("change", () => {
  if (Number.isFinite(musicAudio.duration) && musicAudio.duration > 0) {
    musicAudio.currentTime = (Number(musicSeek.value) / 100) * musicAudio.duration;
  }
  seekingMusic = false;
});
musicAudio.addEventListener("timeupdate", updateMusicProgress);
musicAudio.addEventListener("loadedmetadata", updateMusicProgress);
musicAudio.addEventListener("play", updateMusicButton);
musicAudio.addEventListener("pause", updateMusicButton);
siteMusicPlayer.addEventListener("pointerdown", startMusicDrag);
siteMusicPlayer.addEventListener("pointermove", dragMusicPlayer);
siteMusicPlayer.addEventListener("pointerup", stopMusicDrag);
siteMusicPlayer.addEventListener("pointercancel", stopMusicDrag);
