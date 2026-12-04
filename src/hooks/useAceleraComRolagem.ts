import { useEffect, useRef } from 'react'

/** Teto da aceleração: 5× o ritmo normal (DESIGN.md §7, item 3). */
const TETO = 5
/** Quanto cada px/ms de rolagem soma ao ritmo. Rolagem de roda comum dá 1–2 px/ms. */
const GANHO = 2
/** Constante de tempo da volta ao ritmo: ~600 ms até assentar (3 × 200). */
const TAU = 200

/**
 * A faixa de tecnologias acelera no sentido da rolagem e volta ao ritmo sozinha.
 *
 * Não cria animação: muda o `playbackRate` das animações CSS que a faixa já tem
 * (`getAnimations`). Sem JavaScript, ou com movimento reduzido — onde o CSS já
 * tirou as animações e a lista volta vazia —, a faixa fica exatamente como era.
 *
 * O laço de `requestAnimationFrame` só existe enquanto há rolagem ou o ritmo
 * ainda não voltou ao normal; parado, não custa nada. Fora da tela, a rolagem
 * é ignorada.
 */
export function useAceleraComRolagem<T extends HTMLElement>() {
  const alvo = useRef<T | null>(null)

  useEffect(() => {
    const el = alvo.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animacoes = el.getAnimations({ subtree: true })
    if (animacoes.length === 0) return

    let visivel = false
    let quadro = 0
    let ritmo = 1
    let ultimoY = window.scrollY
    let ultimoT = 0

    const passo = (agora: number) => {
      const dt = Math.max(1, agora - ultimoT)
      const velocidade = (window.scrollY - ultimoY) / dt
      ultimoY = window.scrollY
      ultimoT = agora

      const alvoRitmo =
        velocidade === 0 ? 1 : Math.sign(velocidade) * Math.min(TETO, 1 + Math.abs(velocidade) * GANHO)
      ritmo = alvoRitmo + (ritmo - alvoRitmo) * Math.exp(-dt / TAU)

      if (velocidade === 0 && Math.abs(ritmo - 1) < 0.01) ritmo = 1
      for (const a of animacoes) {
        // Em ré, a animação termina ao chegar a 0 e a faixa para (medido). O
        // laço é linear: uma volta a mais é o mesmo quadro, e dá a folga.
        if (ritmo < 0) {
          const volta = Number(a.effect?.getComputedTiming().duration)
          if (Number(a.currentTime) < volta) a.currentTime = Number(a.currentTime) + volta
        }
        a.playbackRate = ritmo
      }
      quadro = ritmo === 1 ? 0 : requestAnimationFrame(passo)
    }

    const aoRolar = () => {
      if (!visivel || quadro) return
      ultimoT = performance.now()
      quadro = requestAnimationFrame(passo)
    }

    const observador = new IntersectionObserver(([entrada]) => {
      visivel = entrada?.isIntersecting ?? false
      ultimoY = window.scrollY
    })
    observador.observe(el)
    window.addEventListener('scroll', aoRolar, { passive: true })

    return () => {
      observador.disconnect()
      window.removeEventListener('scroll', aoRolar)
      if (quadro) cancelAnimationFrame(quadro)
      for (const a of animacoes) a.playbackRate = 1
    }
  }, [])

  return alvo
}
