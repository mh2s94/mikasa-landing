// Penjaga kelancaran: dari lama tiap bingkai, menentukan seberapa halus cakram digambar di perangkat ini.
// Sasaran 60 gambar per detik; bila di mutu terendah pun hanya 30 (HP lambat atau mode hemat daya), sasarannya 30.
const LOW = 0.5
const SMOOTH = 16.7

export class Quality {
  /** pengali kerapatan gambar, 0,5..1 */
  value = 1
  /** mutu terendah pun masih tersendat: ayunan dihentikan, gambar hanya dibuat saat ada yang berubah */
  frozen = false
  private frames: number[] = []
  private spent = 0
  private pace = SMOOTH
  private calm = 0
  private patience = 4
  private raised = false

  /** dipanggil tiap bingkai: jaraknya dari bingkai sebelumnya, dalam milidetik */
  note(ms: number): void {
    if (ms > 1500) return // halaman sempat ditinggalkan
    const { frames } = this
    frames.push(ms)
    this.spent += ms
    if (frames.length < 40 && (frames.length < 5 || this.spent < 1200)) return
    const typical = frames.sort((a, b) => a - b)[frames.length >> 1] // nilai tengah: satu sendatan tidak dihitung
    this.frames = []
    this.spent = 0
    this.judge(typical / this.pace)
  }

  private judge(load: number): void {
    if (load > 1.4) this.lower(load)
    else if (load < 0.7 && this.pace > SMOOTH) this.pace = SMOOTH
    else if (load < 1.1 && (this.frozen || this.value < 1)) {
      if (++this.calm >= this.patience) this.raise()
    } else this.calm = 0
  }

  private lower(load: number): void {
    if (this.raised) this.patience *= 3 // kenaikan tadi ternyata terlalu berat: tunggu lebih lama sebelum mencoba lagi
    this.raised = false
    this.calm = 0
    if (this.value > LOW) this.value = Math.max(LOW, this.value * (load > 2.7 ? 0.65 : 0.84))
    else if (load < 2.2 && this.pace === SMOOTH) {
      this.pace = SMOOTH * 2
      this.value = 1
    } else if (load > 2.4) this.frozen = true
  }

  private raise(): void {
    this.raised = true
    this.calm = 0
    if (this.frozen) this.frozen = false
    else this.value = Math.min(1, this.value * 1.25)
  }
}
