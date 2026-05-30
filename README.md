# 🎣 Gaby Fishing Bot

Bot Discord RPG memancing lengkap dengan sistem level, area, boss, dan minigame.

## 📋 Persyaratan

- Node.js v16.11.0 atau lebih baru
- Discord Bot Token
- discord.js v14

## 🚀 Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Konfigurasi Bot
Edit `config.json`:
```json
{
  "token": "TOKEN_BOT_KAMU",
  "prefix": "gaby!",
  "ownerId": "DISCORD_USER_ID_KAMU"
}
```

**Cara mendapatkan token:**
1. Buka https://discord.com/developers/applications
2. Buat aplikasi baru → Bot → Copy Token

**Cara mendapatkan Owner ID:**
1. Aktifkan Developer Mode di Discord (Settings → Advanced)
2. Klik kanan nama kamu → Copy ID

### 3. Aktifkan Intents di Discord Developer Portal
Di halaman bot kamu, aktifkan:
- ✅ SERVER MEMBERS INTENT
- ✅ MESSAGE CONTENT INTENT

### 4. Undang Bot ke Server
Gunakan OAuth2 URL Generator dengan scope:
- `bot`
- Permissions: `Send Messages`, `Embed Links`, `Read Message History`

### 5. Jalankan Bot
```bash
npm start
# atau
node index.js
```

## 📁 Struktur Folder

```
gaby-fishing/
├── index.js              # Entry point
├── config.json           # Konfigurasi bot
├── package.json
├── commands/
│   ├── fishing/
│   │   ├── fish.js       # Command memancing + minigame
│   │   ├── area.js       # Lihat area
│   │   └── travel.js     # Pindah area
│   ├── economy/
│   │   ├── shop.js       # Toko
│   │   ├── buy.js        # Beli item
│   │   └── sell.js       # Jual ikan
│   ├── profile/
│   │   ├── profile.js    # Profil pemain
│   │   └── inventory.js  # Inventory
│   ├── social/
│   │   ├── leaderboard.js # Papan peringkat
│   │   ├── daily.js      # Quest harian
│   │   └── boss.js       # Boss battle
│   └── admin/
│       ├── help.js       # Bantuan
│       ├── equip.js      # Pasang item
│       └── admin.js      # Admin commands
├── events/
│   ├── ready.js          # Event bot siap
│   ├── messageCreate.js  # Event pesan masuk
│   └── interactionCreate.js
├── handlers/
│   ├── commandHandler.js # Load semua command
│   └── eventHandler.js   # Load semua event
├── data/
│   ├── fishData.js       # Data ikan, area, rod, bait
│   ├── database.js       # Manager database JSON
│   └── db/               # File database JSON
│       ├── players.json
│       ├── boss.json
│       └── guilds.json
└── utils/
    ├── fishingEngine.js  # Logic inti memancing
    ├── embedBuilder.js   # Helper embed Discord
    └── helpers.js        # Fungsi utilitas
```

## 🎮 Daftar Perintah

| Perintah | Deskripsi |
|----------|-----------|
| `gaby!fish` | Mulai memancing |
| `gaby!area` | Lihat semua area |
| `gaby!travel <area>` | Pindah area |
| `gaby!shop` | Buka toko |
| `gaby!buy rod <nama>` | Beli pancing |
| `gaby!buy bait <nama>` | Beli umpan |
| `gaby!sell all` | Jual semua ikan |
| `gaby!sell <ikan>` | Jual ikan tertentu |
| `gaby!inventory` | Lihat inventory |
| `gaby!profile` | Lihat profil |
| `gaby!leaderboard` | Papan peringkat |
| `gaby!daily` | Quest harian |
| `gaby!boss` | Status boss |
| `gaby!boss spawn` | Panggil boss |
| `gaby!boss attack` | Serang boss |
| `gaby!help` | Daftar perintah |

## 🐟 Rarity Ikan

| Rarity | Warna | Peluang Base |
|--------|-------|--------------|
| ⚪ Common | Abu-abu | 50% |
| 🟢 Uncommon | Hijau | 25% |
| 🔵 Rare | Biru | 12% |
| 🟣 Epic | Ungu | 7% |
| 🟡 Legendary | Emas | 4% |
| 🔴 Mythic | Merah | 2% |

## 🌊 Area Memancing

| Area | Level Min | Biaya |
|------|-----------|-------|
| 🏞️ Sungai | 1 | Gratis |
| 🏔️ Danau | 5 | 500 🪙 |
| 🌊 Laut | 10 | 2.000 🪙 |
| 🌑 Laut Dalam | 20 | 10.000 🪙 |
| ✨ Samudra Legendaris | 35 | 50.000 🪙 |
