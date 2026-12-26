import { inject, Injectable } from '@angular/core';
import { SettingsService } from "../settings/settings.service";

@Injectable({
  providedIn: 'root'
})
export class SoundService {

  private readonly settingsService = inject(SettingsService);
  private context?: AudioContext;

  /** A short rising fanfare. */
  async playWinner() {
    const settings = await this.settingsService.getSettings();
    if (!settings?.soundEffects) return;
    try {
      this.context ??= new AudioContext();
      await this.context.resume();
      this.playNote(523.25, 0, 0.15);
      this.playNote(659.25, 0.15, 0.15);
      this.playNote(783.99, 0.3, 0.15);
      this.playNote(1046.5, 0.45, 0.8);
    } catch (e) {
      console.error('Failed to play sound:', e);
    }
  }

  private playNote(frequency: number, delay: number, duration: number) {
    const context = this.context!;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.3, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

}
