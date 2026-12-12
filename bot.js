const mineflayer = require('mineflayer')

// ===== AYARLAR =====
const CONFIG = {
  host: process.env.MC_HOST || 'HardCoreSMPnet.aternos.me:12210',
  port: Number(process.env.MC_PORT) || 12210,
  username: process.env.MC_USER || 'sucukluyumurta',
  password: process.env.MC_PASS || 'bot12345',
  version: false,
  reconnectDelay: 5000
}

let moveInterval = null

function createBot() {
  const bot = mineflayer.createBot({
    host: CONFIG.host,
    port: CONFIG.port,
    username: CONFIG.username,
    version: CONFIG.version || undefined
  })

  // ---- AuthMe register / login ----
  bot.on('messagestr', (msg) => {
    const text = msg.toLowerCase()
    if (text.includes('/register') || text.includes('register ')) {
      bot.chat(`/register ${CONFIG.password} ${CONFIG.password}`)
    } else if (text.includes('/login') || text.includes('login ')) {
      bot.chat(`/login ${CONFIG.password}`)
    }
  })

  // ---- Hareket (anti-AFK) ----
  bot.once('spawn', () => {
    console.log('Bot sunucuya girdi!')
    startMoving(bot)
  })

  // ---- Atılınca / bağlantı kopunca tekrar gir ----
  bot.on('kicked', (reason) => console.log('Atıldı:', reason))
  bot.on('error', (err) => console.log('Hata:', err.message))
  bot.on('end', () => {
    console.log(`Bağlantı koptu, ${CONFIG.reconnectDelay / 1000} sn sonra tekrar girilecek...`)
    if (moveInterval) clearInterval(moveInterval)
    setTimeout(createBot, CONFIG.reconnectDelay)
  })
}

function startMoving(bot) {
  const directions = ['forward', 'back', 'left', 'right']

  moveInterval = setInterval(() => {
    if (!bot.entity) return

    // önce her şeyi durdur
    bot.clearControlStates()

    // rastgele bir yöne yürü
    const dir = directions[Math.floor(Math.random() * directions.length)]
    bot.setControlState(dir, true)

    // rastgele zıpla
    if (Math.random() < 0.6) {
      bot.setControlState('jump', true)
      setTimeout(() => bot.setControlState('jump', false), 300)
    }

    // rastgele sneak (çömel)
    if (Math.random() < 0.3) {
      bot.setControlState('sneak', true)
      setTimeout(() => bot.setControlState('sneak', false), 800)
    }

    // rastgele etrafa bak
    const yaw = Math.random() * Math.PI * 2
    const pitch = (Math.random() - 0.5) * Math.PI / 2
    bot.look(yaw, pitch, false)

    // kolunu salla
    bot.swingArm('right')

    // 1.5 sn sonra yürümeyi bırak
    setTimeout(() => bot.setControlState(dir, false), 1500)
  }, 3000)
}

createBot()
