// Text-to-Speech utility for audio narration

export class AudioNarrator {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isEnabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    } else {
      console.warn('Speech synthesis not supported in this browser');
      this.isEnabled = false;
    }
  }

  speak(text: string, onEnd?: () => void): void {
    if (!this.isEnabled || !this.synth) {
      console.log('Audio narration:', text);
      if (onEnd) onEnd();
      return;
    }

    // Cancel any ongoing speech
    this.stop();

    // Ensure voices are loaded before speaking
    const getVoices = (): SpeechSynthesisVoice[] => {
      const voices = this.synth!.getVoices();
      if (voices.length === 0) {
        // Wait a bit for voices to load
        return [];
      }
      return voices;
    };

    const speakWithVoice = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9; // Slightly slower for clarity
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      // Try to use a pleasant voice
      const voices = getVoices();
      if (voices.length > 0) {
        const preferredVoice = voices.find(
          voice => voice.name.includes('Google') || 
                   voice.name.includes('Microsoft') ||
                   voice.name.includes('Samantha') ||
                   voice.name.includes('Zira') ||
                   voice.lang.startsWith('en')
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        } else if (voices.length > 0) {
          // Use first available English voice
          const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
          utterance.voice = englishVoice;
        }
      }

      if (onEnd) {
        utterance.onend = onEnd;
      }

      utterance.onerror = (error) => {
        console.error('Speech synthesis error:', error);
        if (onEnd) onEnd();
      };

      this.currentUtterance = utterance;
      this.synth!.speak(utterance);
    };

    // If voices aren't loaded yet, wait for them
    const voices = getVoices();
    if (voices.length === 0 && this.synth.onvoiceschanged) {
      // Wait for voices to load
      const checkVoices = () => {
        const loadedVoices = getVoices();
        if (loadedVoices.length > 0) {
          speakWithVoice();
        } else {
          // Fallback: speak without specific voice
          setTimeout(() => speakWithVoice(), 100);
        }
      };
      this.synth.onvoiceschanged = checkVoices;
      setTimeout(checkVoices, 100);
    } else {
      speakWithVoice();
    }
  }

  stop(): void {
    if (this.synth && this.synth.speaking) {
      this.synth.cancel();
    }
    this.currentUtterance = null;
  }

  pause(): void {
    if (this.synth && this.synth.speaking) {
      this.synth.pause();
    }
  }

  resume(): void {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
    }
  }

  isSpeaking(): boolean {
    return this.synth ? this.synth.speaking : false;
  }

  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }
}

// Initialize voices (required for some browsers)
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // Load voices when they become available
  const loadVoices = () => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      console.log('Voices loaded:', voices.length);
    }
  };
  
  // Try to load voices immediately
  loadVoices();
  
  // Also listen for voiceschanged event
  window.speechSynthesis.onvoiceschanged = loadVoices;
  
  // Some browsers need a trigger to load voices
  if (window.speechSynthesis.getVoices().length === 0) {
    // Create a dummy utterance to trigger voice loading
    const dummy = new SpeechSynthesisUtterance('');
    dummy.volume = 0;
    window.speechSynthesis.speak(dummy);
    window.speechSynthesis.cancel();
  }
}

