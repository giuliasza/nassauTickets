// Áudio do painel: sinal sonoro + leitura da senha com a Web Speech API.
import { typeLabel } from '../utils/tickets'

let audioContext = null

// Precisa ser chamado a partir de um clique (política de autoplay dos navegadores)
export function unlockAudio() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (AudioCtx) audioContext = new AudioCtx()
  }
  audioContext?.resume()
  // "Aquece" a síntese de voz com uma fala vazia
  if ('speechSynthesis' in window) {
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(''))
  }
}

// Sinal de duas notas tocado antes da fala
function playChime() {
  if (!audioContext) return
  const notes = [880, 660]
  notes.forEach((frequency, index) => {
    const start = audioContext.currentTime + index * 0.35
    const osc = audioContext.createOscillator()
    const gain = audioContext.createGain()
    osc.type = 'sine'
    osc.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.3, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32)
    osc.connect(gain).connect(audioContext.destination)
    osc.start(start)
    osc.stop(start + 0.33)
  })
}

// "261203-SP003" -> "S P 3" (forma mais clara para a voz sintetizada)
function spokenCode(code) {
  const match = /-([A-Z]{2})(\d+)$/.exec(code ?? '')
  if (!match) return code
  return `${match[1].split('').join(' ')} ${Number(match[2])}`
}

// Texto exibido/falado para uma chamada
export function callText(call, { spoken = false } = {}) {
  const code = spoken ? spokenCode(call.code) : call.code
  const prefix = call.isLastCall ? 'Última chamada. ' : ''
  return `${prefix}Senha ${typeLabel(call.type).toLowerCase()} ${code}, guichê ${call.counterNumber}.`
}

export function announceCall(call) {
  playChime()
  if (!('speechSynthesis' in window)) return

  const utterance = new SpeechSynthesisUtterance(callText(call, { spoken: true }))
  utterance.lang = 'pt-BR'
  utterance.rate = 0.9
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.lang?.toLowerCase().startsWith('pt'))
  if (voice) utterance.voice = voice

  window.speechSynthesis.cancel()
  // Pequeno atraso para a fala não se sobrepor ao sinal sonoro
  setTimeout(() => window.speechSynthesis.speak(utterance), 750)
}
