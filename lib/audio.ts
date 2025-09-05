export class AudioManager {
  private audioContext: AudioContext | null = null

  async init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume()
    }
  }

  async playChime(type: "lock" | "advance" = "lock") {
    await this.init()
    if (!this.audioContext) return

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    // Different frequencies for different cue types
    oscillator.frequency.setValueAtTime(type === "lock" ? 800 : 1000, this.audioContext.currentTime)

    gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + (type === "lock" ? 0.2 : 0.4))

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + (type === "lock" ? 0.2 : 0.4))
  }
}

export const audioManager = new AudioManager()
