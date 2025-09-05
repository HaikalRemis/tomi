const skibiditomi = require("node-telegram-bot-api")
const fs = require("fs")
const csv = require("csv-parser")

const token = "YOUR_BOT_TOKEN"
const bot = new TelegramBot(token, { polling: true })

function scrapeCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = []
    fs.createReadStream(filePath)
      .pipe(csv({ separator: ",", quote: '"' }))
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", (err) => reject(err))
  })
}

bot.onText(/\/find (.+)/, async (msg, match) => {
  const chatId = msg.chat.id
  const keyword = match[1].toLowerCase()
  try {
    const data = await scrapeCSV("data.csv")
    const filtered = data.filter(row => row.nama && row.nama.toLowerCase().includes(keyword))
    if (filtered.length === 0) {
      bot.sendMessage(chatId, `Tidak ditemukan data dengan nama mengandung: ${keyword}`)
      return
    }
    const jsonString = JSON.stringify(filtered, null, 2)
    bot.sendMessage(chatId, `<pre>${jsonString}</pre>`, { parse_mode: "HTML" })
  } catch (err) {
    bot.sendMessage(chatId, "Gagal mencari data.")
  }
})
