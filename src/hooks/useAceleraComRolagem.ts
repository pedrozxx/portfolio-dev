import { useEffect, useRef } from 'react'

/** Teto do ritmo: 5× a velocidade de base da fita (DESIGN.md §7, item 3). */
const TETO = 5
/** Quanto cada px/ms de rolagem soma ao ritmo. Rolagem de roda comum dá 1–2 px/ms. */
const GANHO = 2
/** Constante de tempo da parada: ~600 ms até assentar (3 × 200). */
const TAU = 200

/**
 * A faixa de tecnologias só anda enquanto a página rola: no sentido da rolagem,
 * mais rápido quanto mais rápida ela for, e para sozinha quando ela para.
 *
 * Parada por padrão porque movimento que começa sozinho e dura mais de 5 s pede
 * um jeito de pausar (WCAG 2.2.2, nível A); movimento que a pessoa conduz, não.
 * O CSS nasce com as fitas `paused`: sem JS a faixa fica parada, e com
 * movimento reduzido nem há animação — `getAnimations` vem vazio e nada roda.
 *
 * Não cria animação: toca, pausa e muda o ritmo das animações CSS que a faixa
 * já tem, por `updatePlaybackRate`, que não salta quando a animação roda no
 * compositor. A lista é relida a cada rajada de rolagem, porque a preferência
 * de movimento pode mudar com a página aberta e o CSS troca as animações. O
 * laço de `requestAnimationFrame` só existe durante a rajada.
 */
export function useAceleraComRolagem<T extends HTMLElement>() {
  const alvo = useRef<T | null>(null)

  useEffect(() => {
    const el = alvo.current
    if (!el) return

    let animacoes: Animation[] = []
    let visivel = false
    let quadro = 0
    let ritmo = 0
    let ultimoY = window.scrollY
    let ultimoT = 0

    const passo = (agora: number) => {
      const dt = Math.max(1, agora - ultimoT)
      const velocidade = (window.scrollY - ultimoY) / dt
      ultimoY = window.scrollY
      ultimoT = agora

      // Fora da tela o alvo também é parar: o laço morre em vez de animar o invisível.
      const alvoRitmo =
        !visivel || velocidade === 0
          ? 0
          : Math.sign(velocidade) * Math.min(TETO, 1 + Math.abs(velocidade) * GANHO)
      ritmo = alvoRitmo + (ritmo - alvoRitmo) * Math.exp(-dt / TAU)
      const parou = alvoRitmo === 0 && Math.abs(ritmo) < 0.01
      if (parou) ritmo = 0

      for (const a of animacoes) {
        // Cancelada pelo CSS no meio da rajada: `play()` a ressuscitaria.
        if (a.playState === 'idle') continue
        if (parou) {
          a.pause()
          continue
        }
        // Em ré, a animação termina ao chegar a 0 e a fita trava (medido). O
        // laço é linear: uma volta a mais é o mesmo quadro, e dá a folga.
        const t = a.currentTime
        const volta = a.effect?.getComputedTiming().duration
        if (ritmo < 0 && typeof t === 'number' && typeof volta === 'number' && t < volta) {
          a.currentTime = t + volta
        }
        a.updatePlaybackRate(ritmo)
        if (a.playState === 'paused') a.play()
      }
      quadro = parou ? 0 : requestAnimationFrame(passo)
    }

    const aoRolar = () => {
      if (!visivel || quadro) return
      animacoes = el.getAnimations({ subtree: true }).filter((a) => a.playState !== 'idle')
      if (animacoes.length === 0) return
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
    }
  }, [])

  return alvo
}
