import type { Bilingue, Idioma } from '../conteudo/projetos'
import { PROJETOS } from '../conteudo/projetos'
import { PROJETOS_MENORES } from '../conteudo/projetos-menores'
import { textos } from '../i18n'
import { Imagem } from '../componentes/Imagem'
import { Marcadores } from '../componentes/Marcadores'
import { LinkExterno } from '../componentes/LinkExterno'
import { useTrilhoHorizontal } from '../hooks/useTrilhoHorizontal'
import { useRevelar } from '../hooks/useRevelar'
import { Palavras } from '../componentes/Palavras'

/**
 * O trilho horizontal fixado: a seção prende na tela, o bloco de texto fica
 * parado à esquerda e os cartões deslizam na horizontal conforme a rolagem
 * vertical, sangrando pela borda direita.
 *
 * É o efeito mais marcante da direção e o que mais gente quebra. As quatro
 * garantias estão no hook (`useTrilhoHorizontal`); aqui ficam as de marcação:
 *
 * - A lista é uma `<ul>` de verdade, rolável, com os cartões na ordem do DOM. O
 *   leitor de tela lê "lista de 9 itens" e navega normalmente.
 * - O contador `03 / 09`, a barra e o nome corrente são `aria-hidden`: quem não
 *   vê o deslocamento não ganha nada com a posição dele, e a lista já anuncia o
 *   total.
 */

const SEM_CAPTURA = 'flappy-bird-pi'

/** Só os nomes de captura que não batem com o id; o resto usa o próprio id. */
const ARQUIVO_DA_CAPTURA: Record<string, string> = {
  'conversor-de-valor': 'conversor-de-valor',
  'mundo-pet': 'mundo-pet',
  'portal-de-noticias': 'portal-noticias',
  sorteador: 'sorteador',
  'clube-de-assinatura': 'clube-assinatura',
}

/**
 * O número do capítulo, num lugar só.
 *
 * Ele aparecia duas vezes neste componente — no numeral fantasma do fundo e na
 * sobrancelha — e as duas cópias tinham que concordar para o `aria-hidden` do
 * fantasma se justificar (ele é escondido do leitor de tela justamente porque
 * repete o que a sobrancelha já diz em texto).
 */
const NUMERO = '04'

const TITULO = {
  pt: ['Feito.', 'Publicado.', 'No ar.'],
  en: ['Built.', 'Shipped.', 'Live.'],
} as const

interface Cartao {
  readonly id: string
  readonly nome: Bilingue
  readonly resumo: Bilingue
  readonly stack: readonly string[]
  readonly repo: string | null
  readonly demo: string | null
  readonly selo: Bilingue
  readonly alt: Bilingue | null
}

/**
 * Os projetos de `PROJETOS` abrem o trilho, os exercícios vêm depois.
 *
 * O selo diz o estado do link: "no ar", "sem demo pública" ou, no sistema
 * interno, o motivo de não haver código para ver.
 */
function montarCartoes(): readonly Cartao[] {
  const principais = PROJETOS.map((p) => ({
    ...p,
    selo: p.fechado ?? { pt: 'no ar', en: 'live' },
  }))

  const menores = PROJETOS_MENORES.map((p) => ({
    ...p,
    selo: p.demo
      ? { pt: 'no ar', en: 'live' }
      : { pt: 'sem demo pública', en: 'no public demo' },
    alt: null,
  }))

  return [...principais, ...menores]
}

export function Trilho({ idioma }: { readonly idioma: Idioma }) {
  const t = textos(idioma)
  const cartoes = montarCartoes()
  const total = cartoes.length
  const { secao, lista, barra, indice, desliza, aoFocar } = useTrilhoHorizontal(total)
  // A entrada observa a mesma seção que o trilho mede: um ref, dois leitores.
  const { alvo: entrada, estado } = useRevelar<HTMLElement>()

  const atual = cartoes[indice]

  return (
    <section
      id="projetos"
      ref={(el) => {
        secao.current = el
        entrada.current = el
      }}
      className={`trilho capitulo entra--${estado}`}
      aria-labelledby="titulo-projetos"
    >
      <span className="capitulo__fantasma" aria-hidden="true">
        {NUMERO}
      </span>

      <div className="trilho__palco">
        <div className="trilho__texto">
          <p className="sobrancelha">
            <span className="capitulo__numero">{NUMERO}</span>
            <span>{idioma === 'pt' ? 'PROJETOS PUBLICADOS' : 'PUBLISHED PROJECTS'}</span>
          </p>

          <h2 id="titulo-projetos" className="trilho__titulo" aria-label={TITULO[idioma].join(' ')}>
            <Palavras linhas={TITULO[idioma]} partir={estado === 'pronto'} />
          </h2>

          <p className="trilho__resumo">
            {idioma === 'pt'
              ? `${total} projetos, todos com link verificado em 04/12/2026. O primeiro roda dentro de uma empresa — por isso abre só na tela de login.`
              : `${total} projects, every link checked on 2026-12-04. The first one runs inside a company — which is why it only opens to the login screen.`}
          </p>

          <p className="trilho__dica mono" aria-hidden="true">
            {idioma === 'pt'
              ? 'CONTINUE ROLANDO — OS PROJETOS PASSAM'
              : 'KEEP SCROLLING — THE PROJECTS SLIDE PAST'}{' '}
            <span className="trilho__seta">↓</span>
          </p>

          <p className="trilho__todos">
            <LinkExterno href="https://github.com/pedrozxx?tab=repositories" descreve="GitHub">
              {idioma === 'pt' ? 'Todos no GitHub' : 'All on GitHub'}
            </LinkExterno>
          </p>
        </div>

        <div className="trilho__pista">
          <ul
            className="trilho__lista"
            ref={lista}
            data-desliza={desliza ? 'sim' : 'nao'}
            onFocusCapture={aoFocar}
          >
            {cartoes.map((p, i) => (
              <li
                className={`cartao${desliza && i === indice ? ' cartao--perto' : ''}`}
                key={p.id}
              >
                <div className="cartao__captura">
                  {p.id === SEM_CAPTURA ? (
                    <div className="cartao__placa" aria-hidden="true">
                      <span className="cartao__placa-indice">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{p.stack.join(' · ')}</span>
                    </div>
                  ) : (
                    <Imagem
                      nome={ARQUIVO_DA_CAPTURA[p.id] ?? p.id}
                      alt={
                        p.alt
                          ? p.alt[idioma]
                          : idioma === 'pt'
                            ? `Tela do projeto ${p.nome.pt}.`
                            : `Screenshot of the ${p.nome.en} project.`
                      }
                      width={1483}
                      height={812}
                    />
                  )}
                </div>

                <div className="cartao__corpo">
                  <div className="cartao__cabeca">
                    <span className="cartao__indice" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="cartao__selo">{p.selo[idioma]}</span>
                  </div>

                  <h3 className="cartao__nome">{p.nome[idioma]}</h3>
                  <p className="cartao__resumo">{p.resumo[idioma]}</p>
                  <Marcadores itens={p.stack} />

                  <p className="cartao__destinos">
                    {p.demo && (
                      <LinkExterno href={p.demo} descreve={p.nome[idioma]}>
                        {t.abrirDemo}
                      </LinkExterno>
                    )}
                    {p.repo && (
                      <LinkExterno href={p.repo} descreve={p.nome[idioma]}>
                        {t.verCodigo}
                      </LinkExterno>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="trilho__rodape" aria-hidden="true">
            <span>
              {/* `key` remonta o dígito a cada troca: é o que dispara a subida. */}
              <span className="trilho__digito" key={indice}>
                {String(indice + 1).padStart(2, '0')}
              </span>{' '}
              / {String(total).padStart(2, '0')}
            </span>
            <span className="trilho__barra" ref={barra} />
            <span className="trilho__atual">{atual ? atual.nome[idioma] : ''}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
