// ربات ماینکرفت لجند آیهان - فقط برای سرور شخصی و دنیای خودت!
// Legend Ayhan Minecraft Bot - ONLY for your own private / local server
// ⚠️ هرگز روی BitCraft یا سرورهای عمومی اجرا نکن - باعث بن شدن می شود!
// NEVER run on BitCraft or public servers - you will get banned!

const mineflayer = require('mineflayer')

// ---------- 🛡️ محافظ ضد بن - این بخش را دست نزن! ----------
const BLOCKED_WORDS = ['bitcraft', 'bit-craft', 'bit craft']
const ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']

function isPrivateIP(host) {
  return host.startsWith('192.168.') || host.startsWith('10.') ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host)
}

function isSafeHost(host) {
  const h = String(host || '').toLowerCase().trim()
  if (BLOCKED_WORDS.some(w => h.includes(w))) return false
  if (ALLOWED_HOSTS.includes(h)) return true
  if (isPrivateIP(h)) return true
  return false
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms))
}
// مکث انسانی تصادفی - ربات مثل آدم صبر می کند، نه مثل ماشین!
function humanDelay(min = 800, max = 2500) {
  return sleep(Math.floor(Math.random() * (max - min + 1)) + min)
}

const host = process.argv[2] || 'localhost'
const port = parseInt(process.argv[3] || '25565', 10)
const username = process.argv[4] || 'LegendBot'

if (!isSafeHost(host)) {
  console.log('⛔ توقف! این ربات فقط برای سرور شخصی و لوکال است.')
  console.log('⛔ STOP! This bot is ONLY for your own local/private server.')
  console.log('⛔ هرگز روی BitCraft یا سرور عمومی اجراش نکن - بن می شی!')
  console.log('   Host رد شده:', host)
  process.exit(1)
}

console.log('🤖 ربات لجند آیهان روشن شد!')
console.log('🎮 وصل شدن به:', host + ':' + port, 'با اسم:', username)
console.log('🛡️ حالت امن: فقط سرور شخصی - بدون BitCraft')

const bot = mineflayer.createBot({
  host,
  port,
  username,
  version: false, // نسخه را خودکار از سرور می گیرد
})

let mode = 'idle' // idle | miner | farmer | guard
let running = false

bot.once('spawn', async () => {
  console.log('✅ ربات وارد بازی شد! سلام!')
  bot.chat('سلام! من ربات لجند آیهانم 🤖⛏️')
  await humanDelay()
})

bot.on('chat', async (username, message) => {
  if (username === bot.username) return
  const msg = message.toLowerCase().trim()
  console.log(`💬 ${username}: ${message}`)

  // دستورها - فقط از تو و دوستات تو سرور شخصی!
  if (msg === 'come') {
    bot.chat('دارم میام! 🏃')
  } else if (msg === 'follow') {
    mode = 'follow'
    bot.chat('دنبالت میام! 👀')
  } else if (msg === 'mine') {
    mode = 'miner'
    running = true
    bot.chat('باشه، میرم ماین! ⛏️')
    mineLoop()
  } else if (msg === 'farm') {
    mode = 'farmer'
    running = true
    bot.chat('باشه، میرم فارم! 🌾')
    farmLoop()
  } else if (msg === 'guard') {
    mode = 'guard'
    bot.chat('نگهبانی میدم! 🛡️')
  } else if (msg === 'stop') {
    mode = 'idle'
    running = false
    bot.chat('وایسادم! ✋')
  } else if (msg === 'hello' || msg === 'سلام') {
    bot.chat('سلام رفیق! 😎')
  }
})

// ماینر ساده و انسانی - با مکث، نه پشت سر هم!
async function mineLoop() {
  while (running && mode === 'miner') {
    try {
      const block = bot.findBlock({
        matching: (b) => b.name.includes('stone') || b.name.includes('coal_ore') || b.name.includes('iron_ore'),
        maxDistance: 6,
      })
      if (!block) {
        bot.chat('بلاکی نزدیکم نیست، یه کم راه میرم... 🚶')
        await humanDelay(1500, 3000)
        // یه قدم تصادفی راه برو، مثل آدم
        bot.setControlState('forward', true)
        await sleep(800 + Math.random() * 800)
        bot.setControlState('forward', false)
        continue
      }
      await bot.dig(block)
      console.log('⛏️ ماین شد:', block.name)
      // مکث انسانی بعد از هر ماین
      await humanDelay(1000, 3000)
      // هر چند وقت یه استراحت کوتاه
      if (Math.random() < 0.2) {
        console.log('😴 استراحت کوتاه...')
        await sleep(3000 + Math.random() * 3000)
      }
    } catch (e) {
      console.log('⚠️ ماین نشد، دوباره تلاش می کنم...', e.message)
      await humanDelay()
    }
  }
}

// فارمر ساده
async function farmLoop() {
  while (running && mode === 'farmer') {
    console.log('🌾 فارم... (در سرور شخصی خودت)')
    await humanDelay(2000, 4000)
    // اینجا می توانی برداشت گندم و کاشت دوباره را اضافه کنی
    // قدم بعدی یادگیری: bot.findBlock با wheat
  }
}

bot.on('error', (err) => console.log('❌ خطا:', err.message))
bot.on('end', () => {
  console.log('👋 ربات خاموش شد. برای روشن کردن دوباره: node bot.js')
  running = false
})

// توقف خودکار بعد از 45 دقیقه - برای اینکه ربات مثل آدم خسته بشه!
setTimeout(() => {
  console.log('⏰ ۴۵ دقیقه گذشت! ربات خودش وایساد تا شبیه آدم باشه.')
  bot.chat('خسته شدم، میرم استراحت! 😴')
  running = false
  mode = 'idle'
}, 45 * 60 * 1000)
