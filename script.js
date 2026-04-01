const quotes = [
  {
    text: "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope.",
    author: "Jeremiah 29:11",
    category: "Hope"
  },
  {
    text: "Trust in the Lord with all your heart and lean not on your own understanding.",
    author: "Proverbs 3:5",
    category: "Faith"
  },
  {
    text: "I can do all things through Christ who strengthens me.",
    author: "Philippians 4:13",
    category: "Inspiration"
  },
  {
    text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
    author: "Joshua 1:9",
    category: "Inspiration"
  },
  {
    text: "A gentle answer turns away wrath, but a harsh word stirs up anger.",
    author: "Proverbs 15:1",
    category: "Wisdom"
  },
  {
    text: "Let all that you do be done in love.",
    author: "1 Corinthians 16:14",
    category: "Love"
  },
  {
    text: "When I am afraid, I put my trust in You.",
    author: "Psalm 56:3",
    category: "Faith"
  },
  {
    text: "The Lord will fight for you, you need only to be still.",
    author: "Submitted by Student",
    category: "User Added",
    submittedBy: "Tony C."
  }
];

let lastDisplayedText = "";
let audioContext;
let chimeEnabled = true;
let isQuoteOnCooldown = false;
const CLICK_COOLDOWN_MS = 3000;
const categoryReferences = {
  Inspiration: ["Philippians 4:13", "Joshua 1:9", "Romans 8:28", "Isaiah 40:31"],
  Faith: ["Proverbs 3:5", "Psalm 56:3", "Hebrews 11:1", "Mark 9:23"],
  Hope: ["Jeremiah 29:11", "Romans 15:13", "Psalm 42:11", "Lamentations 3:22-23"],
  Love: ["1 Corinthians 16:14", "1 John 4:19", "John 13:34", "Romans 12:10"],
  Wisdom: ["Proverbs 15:1", "James 1:5", "Proverbs 9:10", "Ecclesiastes 7:12"]
};

function updateChimeToggleUI() {
  const toggle = document.getElementById("toggleChime");
  if (!toggle) {
    return;
  }

  toggle.classList.toggle("is-on", chimeEnabled);
  toggle.classList.toggle("is-off", !chimeEnabled);
  toggle.setAttribute("aria-pressed", String(chimeEnabled));
  toggle.setAttribute("aria-label", chimeEnabled ? "Turn chime off" : "Turn chime on");
  toggle.title = chimeEnabled ? "Chime is on" : "Chime is off";
}

function handleChimeToggle() {
  chimeEnabled = !chimeEnabled;
  updateChimeToggleUI();
}

function animateHolySpiritGlow() {
  const glow = document.querySelector(".celestial-glow");
  if (!glow) {
    return;
  }

  glow.classList.remove("is-breathing");
  void glow.offsetWidth;
  glow.classList.add("is-breathing");
}

function startQuoteCooldown() {
  const quoteButton = document.getElementById("generateQuote");
  isQuoteOnCooldown = true;
  quoteButton.disabled = true;

  window.setTimeout(() => {
    isQuoteOnCooldown = false;
    quoteButton.disabled = false;
  }, CLICK_COOLDOWN_MS);
}

async function playBlessingChime() {
  if (!window.AudioContext && !window.webkitAudioContext) {
    return;
  }

  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioCtx();
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  const now = audioContext.currentTime + 0.01;
  const master = audioContext.createGain();
  master.connect(audioContext.destination);
  master.gain.setValueAtTime(0.78, now);

  const strikeChimeBar = (startTime, fundamentalHz, decaySeconds) => {
    const partials = [
      { ratio: 1, gain: 0.07, type: "triangle" },
      { ratio: 2.76, gain: 0.028, type: "sine" },
      { ratio: 5.4, gain: 0.014, type: "sine" }
    ];

    partials.forEach((partial) => {
      const oscillator = audioContext.createOscillator();
      const amplitude = audioContext.createGain();
      oscillator.type = partial.type;
      oscillator.frequency.setValueAtTime(fundamentalHz * partial.ratio, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        fundamentalHz * partial.ratio * 0.995,
        startTime + decaySeconds
      );

      amplitude.gain.setValueAtTime(0.0001, startTime);
      amplitude.gain.exponentialRampToValueAtTime(partial.gain, startTime + 0.01);
      amplitude.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySeconds);

      oscillator.connect(amplitude);
      amplitude.connect(master);
      oscillator.start(startTime);
      oscillator.stop(startTime + decaySeconds + 0.05);
    });
  };

  // Staggered notes emulate a small struck wind-chime cluster.
  strikeChimeBar(now, 659.25, 2.1); // E5
  strikeChimeBar(now + 0.2, 783.99, 2.35); // G5
  strikeChimeBar(now + 0.44, 1046.5, 2.7); // C6
}

function pickDifferentQuote(pool) {
  if (pool.length <= 1) {
    return pool[0];
  }

  let nextQuote = pool[Math.floor(Math.random() * pool.length)];
  while (nextQuote.text === lastDisplayedText) {
    nextQuote = pool[Math.floor(Math.random() * pool.length)];
  }
  return nextQuote;
}

function pickReference(selectedCategory) {
  const allReferences = Object.values(categoryReferences).flat();
  const refs = selectedCategory === "All"
    ? allReferences
    : categoryReferences[selectedCategory] || allReferences;

  return refs[Math.floor(Math.random() * refs.length)];
}

async function fetchBibleVerse(selectedCategory) {
  const reference = pickReference(selectedCategory);
  const encodedReference = encodeURIComponent(reference);
  const response = await fetch(`https://bible-api.com/${encodedReference}?translation=kjv`);

  if (!response.ok) {
    throw new Error(`Bible API request failed with status ${response.status}`);
  }

  const data = await response.json();
  const verseText = data.text ? data.text.replace(/\s+/g, " ").trim() : "";

  if (!verseText || !data.reference) {
    throw new Error("Bible API returned unexpected data.");
  }

  return {
    text: verseText,
    author: data.reference
  };
}

function getLocalQuote(selectedCategory) {
  // The filter() method creates a new array with only quotes
  // that match the selected category. It is used before random
  // selection so the random quote comes from the chosen category.
  const filteredQuotes = selectedCategory === "All"
    ? quotes
    : quotes.filter((q) => q.category === selectedCategory);

  if (filteredQuotes.length === 0) {
    return null;
  }

  const quote = pickDifferentQuote(filteredQuotes);
  return quote;
}

function animateQuoteReveal() {
  const quoteCard = document.getElementById("quoteCard");
  const quoteDisplay = document.getElementById("quoteDisplay");

  quoteCard.classList.remove("is-revealing");
  quoteDisplay.classList.remove("is-revealing");

  // Force reflow so the animation can replay on every click.
  void quoteDisplay.offsetWidth;

  quoteCard.classList.add("is-revealing");
  quoteDisplay.classList.add("is-revealing");
}

async function generateFilteredQuote() {
  if (isQuoteOnCooldown) {
    return;
  }

  startQuoteCooldown();
  animateHolySpiritGlow();

  const selectedCategory = document.getElementById("categoryFilter").value;
  const quoteDisplay = document.getElementById("quoteDisplay");
  let quote;

  if (chimeEnabled) {
    try {
      await playBlessingChime();
    } catch {
      // Silent fallback if browser audio is blocked.
    }
  }

  try {
    if (selectedCategory === "User Added") {
      quote = getLocalQuote(selectedCategory);
    } else {
      quote = await fetchBibleVerse(selectedCategory);

      // Retry once to reduce chance of immediate repeats from API.
      if (quote.text === lastDisplayedText) {
        quote = await fetchBibleVerse(selectedCategory);
      }
    }
  } catch {
    quote = getLocalQuote(selectedCategory);
  }

  if (!quote) {
    quoteDisplay.textContent = "No quotes found for that category.";
    animateQuoteReveal();
    return;
  }

  lastDisplayedText = quote.text;
  const sourceText = quote.submittedBy
    ? `${quote.author} (user quote by ${quote.submittedBy})`
    : quote.author;

  quoteDisplay.textContent = `"${quote.text}" - ${sourceText}`;
  animateQuoteReveal();
}

document
  .getElementById("generateQuote")
  .addEventListener("click", generateFilteredQuote);

document
  .getElementById("toggleChime")
  .addEventListener("click", handleChimeToggle);

updateChimeToggleUI();

