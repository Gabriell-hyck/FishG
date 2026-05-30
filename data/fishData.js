const RARITIES = {
  common: { name: 'Common', emoji: '⚪', color: '#AAAAAA', weight: 50 },
  uncommon: { name: 'Uncommon', emoji: '🟢', color: '#55FF55', weight: 25 },
  rare: { name: 'Rare', emoji: '🔵', color: '#5555FF', weight: 12 },
  epic: { name: 'Epic', emoji: '🟣', color: '#AA00AA', weight: 7 },
  legendary: { name: 'Legendary', emoji: '🟡', color: '#FFAA00', weight: 4 },
  mythic: { name: 'Mythic', emoji: '🔴', color: '#FF0000', weight: 2 }
};

const FISH = {
  // === SUNGAI ===
  ikan_fufufafa: { id: 'ikan_fufufafa' , name: 'Ikan Fufufafa' , emoji: '😛', rarity: 'uncommon', price: 19, xp: 50, area: ['sungai', 'danau'] minLevel: 4, description: 'Ikan yang suka kasih janji manis 19jt lapangan pekerjaan.' },
  ikan_mas: { id: 'ikan_mas', name: 'Ikan Mas', emoji: '🐟', rarity: 'common', price: 50, xp: 10, area: ['sungai', 'danau'], minLevel: 1, description: 'Ikan mas biasa yang sering ditemukan di sungai.' },
  lele: { id: 'lele', name: 'Lele', emoji: '🐠', rarity: 'common', price: 40, xp: 8, area: ['sungai'], minLevel: 1, description: 'Lele licin yang mudah ditangkap.' },
  gabus: { id: 'gabus', name: 'Ikan Gabus', emoji: '🐡', rarity: 'uncommon', price: 120, xp: 20, area: ['sungai', 'danau'], minLevel: 1, description: 'Ikan gabus predator yang agresif.' },
  gurame: { id: 'gurame', name: 'Gurame', emoji: '🐟', rarity: 'uncommon', price: 150, xp: 25, area: ['sungai', 'danau'], minLevel: 3, description: 'Ikan gurame lezat nan mahal.' },
  nila: { id: 'nila', name: 'Ikan Nila', emoji: '🐠', rarity: 'common', price: 45, xp: 9, area: ['sungai', 'danau'], minLevel: 1, description: 'Nila merah yang populer di pasar.' },
  bawal_air_tawar: { id: 'bawal_air_tawar', name: 'Bawal Air Tawar', emoji: '🐟', rarity: 'rare', price: 250, xp: 40, area: ['sungai', 'danau'], minLevel: 5, description: 'Bawal besar yang jarang ditemukan.' },

  // === DANAU ===
  trout: { id: 'trout', name: 'Trout Pelangi', emoji: '🌈', rarity: 'rare', price: 300, xp: 50, area: ['danau'], minLevel: 5, description: 'Trout cantik berwarna-warni.' },
  bass: { id: 'bass', name: 'Bass Danau', emoji: '🐟', rarity: 'uncommon', price: 200, xp: 30, area: ['danau'], minLevel: 3, description: 'Bass besar yang kuat.' },
  belut_danau: { id: 'belut_danau', name: 'Belut Danau', emoji: '🐍', rarity: 'rare', price: 280, xp: 45, area: ['danau'], minLevel: 7, description: 'Belut misterius penghuni danau dalam.' },
  kepiting_air_tawar: { id: 'kepiting_air_tawar', name: 'Kepiting Air Tawar', emoji: '🦀', rarity: 'epic', price: 500, xp: 70, area: ['danau'], minLevel: 8, description: 'Kepiting langka dari danau pegunungan.' },

  // === LAUT ===
  tongkol: { id: 'tongkol', name: 'Ikan Tongkol', emoji: '🐟', rarity: 'common', price: 80, xp: 15, area: ['laut'], minLevel: 10, description: 'Tongkol segar hasil laut.' },
  kakap: { id: 'kakap', name: 'Kakap Merah', emoji: '🔴', rarity: 'uncommon', price: 350, xp: 55, area: ['laut'], minLevel: 10, description: 'Kakap merah raja restoran seafood.' },
  kerapu: { id: 'kerapu', name: 'Kerapu', emoji: '🐠', rarity: 'rare', price: 600, xp: 90, area: ['laut'], minLevel: 12, description: 'Kerapu macan yang berharga tinggi.' },
  swordfish: { id: 'swordfish', name: 'Ikan Pedang', emoji: '⚔️', rarity: 'epic', price: 1200, xp: 150, area: ['laut'], minLevel: 15, description: 'Ikan pedang yang cepat dan kuat.' },
  hiu_putih: { id: 'hiu_putih', name: 'Hiu Putih Kecil', emoji: '🦈', rarity: 'legendary', price: 3000, xp: 300, area: ['laut'], minLevel: 18, description: 'Seekor hiu putih muda yang luar biasa.' },
  gurita_laut: { id: 'gurita_laut', name: 'Gurita Laut', emoji: '🐙', rarity: 'rare', price: 550, xp: 80, area: ['laut'], minLevel: 13, description: 'Gurita dengan 8 tentakel panjang.' },

  // === LAUT DALAM ===
  anglerfish: { id: 'anglerfish', name: 'Anglerfish', emoji: '🔦', rarity: 'rare', price: 800, xp: 120, area: ['laut_dalam'], minLevel: 20, description: 'Ikan aneh dengan cahaya di kepala.' },
  cumi_raksasa: { id: 'cumi_raksasa', name: 'Cumi Raksasa', emoji: '🦑', rarity: 'epic', price: 2000, xp: 250, area: ['laut_dalam'], minLevel: 22, description: 'Cumi raksasa penghuni laut dalam.' },
  ikan_vampire: { id: 'ikan_vampire', name: 'Ikan Vampire', emoji: '🧛', rarity: 'epic', price: 1800, xp: 220, area: ['laut_dalam'], minLevel: 25, description: 'Ikan gelap dengan gigi tajam.' },
  leviathan_kecil: { id: 'leviathan_kecil', name: 'Leviathan Kecil', emoji: '🐲', rarity: 'legendary', price: 5000, xp: 500, area: ['laut_dalam'], minLevel: 28, description: 'Makhluk legendaris laut dalam.' },
  ikan_kristal: { id: 'ikan_kristal', name: 'Ikan Kristal', emoji: '💎', rarity: 'mythic', price: 10000, xp: 1000, area: ['laut_dalam'], minLevel: 30, description: 'Ikan transparan bermandikan cahaya kristal.' },

  // === SAMUDRA LEGENDARIS ===
  naga_laut: { id: 'naga_laut', name: 'Naga Laut', emoji: '🐉', rarity: 'legendary', price: 8000, xp: 800, area: ['samudra_legendaris'], minLevel: 35, description: 'Naga yang menguasai lautan legendaris.' },
  phoenix_laut: { id: 'phoenix_laut', name: 'Phoenix Laut', emoji: '🔥', rarity: 'mythic', price: 15000, xp: 1500, area: ['samudra_legendaris'], minLevel: 40, description: 'Burung api yang hidup di samudra.' },
  ikan_abadi: { id: 'ikan_abadi', name: 'Ikan Abadi', emoji: '♾️', rarity: 'mythic', price: 20000, xp: 2000, area: ['samudra_legendaris'], minLevel: 45, description: 'Ikan kuno yang hidup sejak awal waktu.' },
  titan_samudra: { id: 'titan_samudra', name: 'Titan Samudra', emoji: '🌊', rarity: 'mythic', price: 25000, xp: 2500, area: ['samudra_legendaris'], minLevel: 50, description: 'Penguasa mutlak samudra legendaris.' }
};

const AREAS = {
  sungai: {
    id: 'sungai',
    name: 'Sungai',
    emoji: '🏞️',
    description: 'Sungai tenang cocok untuk pemula.',
    minLevel: 1,
    unlockCost: 0,
    rarityBonus: { common: 1.3, uncommon: 1.0, rare: 0.7, epic: 0.3, legendary: 0.1, mythic: 0.0 },
    fish: ['ikan_mas', 'lele', 'gabus', 'gurame', 'nila', 'bawal_air_tawar']
  },
  danau: {
    id: 'danau',
    name: 'Danau',
    emoji: '🏔️',
    description: 'Danau pegunungan dengan ikan berkualitas.',
    minLevel: 5,
    unlockCost: 500,
    rarityBonus: { common: 1.0, uncommon: 1.2, rare: 1.0, epic: 0.5, legendary: 0.2, mythic: 0.0 },
    fish: ['ikan_mas', 'gabus', 'gurame', 'nila', 'bawal_air_tawar', 'trout', 'bass', 'belut_danau', 'kepiting_air_tawar']
  },
  laut: {
    id: 'laut',
    name: 'Laut',
    emoji: '🌊',
    description: 'Laut luas dengan ikan beragam dan mahal.',
    minLevel: 10,
    unlockCost: 2000,
    rarityBonus: { common: 0.8, uncommon: 1.0, rare: 1.2, epic: 1.0, legendary: 0.5, mythic: 0.1 },
    fish: ['tongkol', 'kakap', 'kerapu', 'swordfish', 'hiu_putih', 'gurita_laut']
  },
  laut_dalam: {
    id: 'laut_dalam',
    name: 'Laut Dalam',
    emoji: '🌑',
    description: 'Kedalaman gelap penuh misteri dan bahaya.',
    minLevel: 20,
    unlockCost: 10000,
    rarityBonus: { common: 0.3, uncommon: 0.7, rare: 1.3, epic: 1.5, legendary: 1.0, mythic: 0.5 },
    fish: ['anglerfish', 'cumi_raksasa', 'ikan_vampire', 'leviathan_kecil', 'ikan_kristal']
  },
  samudra_legendaris: {
    id: 'samudra_legendaris',
    name: 'Samudra Legendaris',
    emoji: '✨',
    description: 'Samudra mitos tempat makhluk dewa bersemayam.',
    minLevel: 35,
    unlockCost: 50000,
    rarityBonus: { common: 0.1, uncommon: 0.3, rare: 0.8, epic: 1.2, legendary: 1.8, mythic: 1.5 },
    fish: ['naga_laut', 'phoenix_laut', 'ikan_abadi', 'titan_samudra']
  }
};

const RODS = {
  kayu: {
    id: 'kayu',
    name: 'Pancing Kayu',
    emoji: '🎋',
    price: 0,
    description: 'Pancing kayu sederhana untuk pemula.',
    rarityBonus: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 },
    minLevel: 1
  },
  besi: {
    id: 'besi',
    name: 'Pancing Besi',
    emoji: '⚙️',
    price: 500,
    description: 'Pancing besi yang lebih kuat.',
    rarityBonus: { common: -5, uncommon: 3, rare: 2, epic: 0, legendary: 0, mythic: 0 },
    minLevel: 5
  },
  baja: {
    id: 'baja',
    name: 'Pancing Baja',
    emoji: '🔩',
    price: 2000,
    description: 'Pancing baja untuk ikan-ikan besar.',
    rarityBonus: { common: -8, uncommon: 0, rare: 5, epic: 2, legendary: 1, mythic: 0 },
    minLevel: 10
  },
  emas: {
    id: 'emas',
    name: 'Pancing Emas',
    emoji: '✨',
    price: 8000,
    description: 'Pancing emas yang memiliki daya tarik ajaib.',
    rarityBonus: { common: -10, uncommon: -3, rare: 5, epic: 5, legendary: 2, mythic: 1 },
    minLevel: 20
  },
  diamond: {
    id: 'diamond',
    name: 'Pancing Diamond',
    emoji: '💎',
    price: 25000,
    description: 'Pancing berlian terbaik yang pernah ada.',
    rarityBonus: { common: -15, uncommon: -5, rare: 3, epic: 8, legendary: 5, mythic: 4 },
    minLevel: 30
  },
  mythic: {
    id: 'mythic',
    name: 'Pancing Mythic',
    emoji: '🌟',
    price: 100000,
    description: 'Pancing dari bahan mitos, memanggil makhluk langka.',
    rarityBonus: { common: -20, uncommon: -10, rare: 0, epic: 5, legendary: 10, mythic: 15 },
    minLevel: 45
  }
};

const BAITS = {
  cacing: {
    id: 'cacing',
    name: 'Umpan Cacing',
    emoji: '🪱',
    price: 20,
    description: 'Umpan cacing dasar.',
    rarityBonus: { common: 5, uncommon: 2, rare: 0, epic: 0, legendary: 0, mythic: 0 },
    uses: 1
  },
  udang: {
    id: 'udang',
    name: 'Umpan Udang',
    emoji: '🦐',
    price: 60,
    description: 'Umpan udang segar.',
    rarityBonus: { common: 0, uncommon: 5, rare: 3, epic: 1, legendary: 0, mythic: 0 },
    uses: 1
  },
  premium: {
    id: 'premium',
    name: 'Umpan Premium',
    emoji: '⭐',
    price: 200,
    description: 'Umpan khusus untuk ikan langka.',
    rarityBonus: { common: -5, uncommon: 0, rare: 8, epic: 4, legendary: 2, mythic: 1 },
    uses: 1
  },
  legendary_bait: {
    id: 'legendary_bait',
    name: 'Umpan Legendary',
    emoji: '🌟',
    price: 1000,
    description: 'Umpan mistis pemanggil ikan legendaris.',
    rarityBonus: { common: -10, uncommon: -5, rare: 0, epic: 5, legendary: 8, mythic: 5 },
    uses: 1
  }
};

const EVENTS = [
  { id: 'treasure_chest', name: 'Peti Harta!', emoji: '📦', chance: 3, reward: { coins: [200, 1000], xp: [50, 200] } },
  { id: 'mystery_bottle', name: 'Botol Misterius!', emoji: '🍶', chance: 5, reward: { coins: [50, 300], xp: [20, 100] } },
  { id: 'golden_fish', name: 'Ikan Emas!', emoji: '🐠', chance: 4, reward: { coins: [500, 2000], xp: [100, 400] } },
  { id: 'small_kraken', name: 'Kraken Kecil!', emoji: '🦑', chance: 2, reward: { coins: [1000, 3000], xp: [200, 600] } },
  { id: 'ancient_treasure', name: 'Harta Karun Kuno!', emoji: '🏺', chance: 1, reward: { coins: [2000, 8000], xp: [400, 1200] } }
];

const BOSSES = {
  kraken: {
    id: 'kraken',
    name: 'Kraken',
    emoji: '🦑',
    description: 'Makhluk laut raksasa dengan tentakel mematikan.',
    hp: 5000,
    maxHp: 5000,
    minLevel: 15,
    rewardPerDmg: 0.5,
    bonusReward: { coins: 3000, xp: 500 },
    active: false,
    participants: {}
  },
  leviathan: {
    id: 'leviathan',
    name: 'Leviathan',
    emoji: '🐲',
    description: 'Naga laut kuno yang menguasai samudra.',
    hp: 15000,
    maxHp: 15000,
    minLevel: 25,
    rewardPerDmg: 0.8,
    bonusReward: { coins: 8000, xp: 1500 },
    active: false,
    participants: {}
  },
  naga_laut: {
    id: 'naga_laut',
    name: 'Naga Laut Abadi',
    emoji: '🐉',
    description: 'Dewa lautan yang tak terkalahkan secara biasa.',
    hp: 50000,
    maxHp: 50000,
    minLevel: 40,
    rewardPerDmg: 1.2,
    bonusReward: { coins: 25000, xp: 5000 },
    active: false,
    participants: {}
  }
};

const DAILY_QUESTS = [
  { id: 'catch_10', description: 'Tangkap 10 ikan', target: 10, type: 'catch', reward: { coins: 200, xp: 100 } },
  { id: 'catch_5_rare', description: 'Dapatkan 5 ikan Rare atau lebih tinggi', target: 5, type: 'catch_rare', reward: { coins: 500, xp: 250 } },
  { id: 'sell_20', description: 'Jual 20 ikan', target: 20, type: 'sell', reward: { coins: 400, xp: 150 } },
  { id: 'earn_1000', description: 'Dapatkan 1.000 koin dari penjualan', target: 1000, type: 'earn', reward: { coins: 600, xp: 200 } },
  { id: 'catch_15', description: 'Tangkap 15 ikan', target: 15, type: 'catch', reward: { coins: 300, xp: 150 } },
  { id: 'catch_3_epic', description: 'Dapatkan 3 ikan Epic atau lebih tinggi', target: 3, type: 'catch_epic', reward: { coins: 800, xp: 400 } },
  { id: 'sell_500_value', description: 'Jual ikan senilai 500 koin', target: 500, type: 'earn', reward: { coins: 350, xp: 120 } },
  { id: 'catch_legendary', description: 'Tangkap 1 ikan Legendary atau lebih tinggi', target: 1, type: 'catch_legendary', reward: { coins: 1500, xp: 750 } }
];

module.exports = { RARITIES, FISH, AREAS, RODS, BAITS, EVENTS, BOSSES, DAILY_QUESTS };
