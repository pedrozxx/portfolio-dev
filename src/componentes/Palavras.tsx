import { Fragment, type CSSProperties } from 'react'

/**
 * Título partido em palavras para a entrada por máscara (DESIGN.md §7, item 4).
 *
 * Só se parte com `partir` ligado, que é a duração da entrada (o estado
 * `pronto` de useRevelar). Fora dela o título é texto corrido, e não por
 * capricho: cada palavra numa caixa `inline-block` vira fronteira para a busca
 * do navegador — medido, o Ctrl+F achava "Ponta" e não achava "Ponta a ponta.".
 *
 * Partido, as caixas são `aria-hidden` e o nome do título vai inteiro no
 * `aria-label` do pai (quem usa este componente põe o `aria-label`): leitor de
 * tela que anda por elemento leria "Feito." pausa "Publicado." pausa.
 *
 * `linhas` existe para o título do trilho, que quebra linha de propósito; o
 * índice `--i` corre por todas as linhas, para o atraso seguir a leitura.
 */
export function Palavras({
  linhas,
  partir,
}: {
  readonly linhas: readonly string[]
  readonly partir: boolean
}) {
  if (!partir) {
    return linhas.map((linha, l) => (
      <Fragment key={l}>
        {l > 0 && <br />}
        {linha}
      </Fragment>
    ))
  }
  let i = 0
  return (
    <span aria-hidden="true">
      {linhas.map((linha, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {linha.split(' ').map((palavra, p) => (
            <Fragment key={p}>
              {p > 0 && ' '}
              <span className="palavra">
                <span style={{ '--i': i++ } as CSSProperties}>{palavra}</span>
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </span>
  )
}
