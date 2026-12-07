import { useEffect, useRef, useState } from 'react'

/**
 * A entrada de um capítulo, em três estados (DESIGN.md §7, item 4):
 *
 * - `parado`: o estado final, sem animação nenhuma. É o do HTML pré-renderizado,
 *   o de quem tem `prefers-reduced-motion` e o de quem está sem JavaScript.
 * - `espera`: o capítulo está FORA da tela e as partes dele ficam no quadro
 *   inicial da animação, pausadas.
 * - `pronto`: entrou na tela; as partes animam em ordem. Quando a última
 *   termina, o capítulo volta a `parado` — e o título volta a ser texto
 *   corrido (ver Palavras).
 *
 * O conserto que motivou os três estados: a versão anterior nascia "revelada",
 * desligava a revelação no efeito e religava quando o observador disparava. Um
 * capítulo que JÁ estava na tela na hidratação (recarregar no meio da página)
 * era pintado, sumia e entrava de novo — a piscada que a regra do estado final
 * (§1.1) existe para impedir. Agora só se esconde o que ninguém está vendo.
 */
type Entrada = 'parado' | 'espera' | 'pronto'

export function useRevelar<T extends HTMLElement>() {
  const alvo = useRef<T | null>(null)
  const [estado, setEstado] = useState<Entrada>('parado')

  useEffect(() => {
    const el = alvo.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let primeira = true
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada) return
        if (primeira) {
          primeira = false
          const r = entrada.boundingClientRect
          // Já está na tela (mesmo na faixa de baixo que a margem exclui): fica
          // como foi pintado, sem entrada.
          if (r.top < window.innerHeight && r.bottom > 0) {
            observador.disconnect()
            return
          }
          setEstado('espera')
          return
        }
        if (entrada.isIntersecting) {
          setEstado('pronto')
          observador.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0 },
    )

    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  useEffect(() => {
    const el = alvo.current
    if (estado !== 'pronto' || !el) return
    // Só as animações da entrada: as de rolagem (o numeral, as figuras) e as infinitas (a
    // faixa, se um dia entrar aqui) nunca terminam. `allSettled`, porque uma animação
    // cancelada no meio — preferência de movimento mudou — também é fim.
    const entrada = el
      .getAnimations({ subtree: true })
      .filter((a) => a.timeline === document.timeline && a.effect?.getTiming().iterations !== Infinity)
    let vivo = true
    void Promise.allSettled(entrada.map((a) => a.finished)).then(() => {
      if (vivo) setEstado('parado')
    })
    return () => {
      vivo = false
    }
  }, [estado])

  return { alvo, estado }
}
