import { BOT, CHANNEL } from '../data/site'
import { Icon, type IconName } from './icons'
import { judul, lead, Points, Scene, step } from './Scene'

const abilities: readonly { icon: IconName; text: string }[] = [
  { icon: 'demo', text: 'Lagu dan album, lengkap dengan cover' },
  { icon: 'video', text: 'Video YouTube, TikTok, Instagram, dan X' },
  { icon: 'tv', text: 'Nonton anime dan drama lewat Mini App' },
]

export function BotScene() {
  return (
    <Scene id="bot" side="kiri">
      <div className="naik">
        <h2 id="judul-bot" className={judul}>Mikasa Downloader</h2>
        <p className={lead}>Bot Telegram saya untuk mengunduh lagu dan video. Ikuti channelnya, lalu kirim link.</p>
      </div>
      <Points items={abilities} i={1} />
      <div className="naik flex flex-wrap gap-2" style={step(2)}>
        <a href={BOT} target="_blank" rel="noopener noreferrer" className="tekan tombol tombol-putih flex-1 lebar:flex-none">
          Buka bot
          <Icon name="arrow" className="panah size-5" />
        </a>
        <a href={CHANNEL} target="_blank" rel="noopener noreferrer" className="tekan tombol tombol-gelap flex-1 lebar:flex-none">
          Ikuti channel
        </a>
      </div>
    </Scene>
  )
}
