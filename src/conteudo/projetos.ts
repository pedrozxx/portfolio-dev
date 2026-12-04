/**
 * Os projetos que abrem o trilho, antes dos exercícios de `projetos-menores.ts`.
 * Fonte: github.com/pedrozxx e os próprios sites, verificados em 04/12/2026.
 *
 * Um deles é sistema interno de empresa (o Academy, da Norte Geradores). Ele
 * entra como cartão, mas com a regra de `fechado`: o site é público (abre na
 * tela de login), o código não é. Por isso `repo` aceita `null` aqui — e o tipo
 * exige que todo `repo: null` venha com o motivo escrito (o CI roda o typecheck).
 */

export type Idioma = 'pt' | 'en'

/** Texto que existe nos dois idiomas. Nunca deixar um lado vazio. */
export type Bilingue = Readonly<Record<Idioma, string>>

export type Projeto = {
  readonly id: string
  readonly nome: Bilingue
  readonly resumo: Bilingue
  readonly stack: readonly string[]
  readonly demo: string
  readonly alt: Bilingue
} & (
  | { readonly repo: string; readonly fechado?: never }
  /** Código fechado é narrado, nunca linkado: `fechado` é o selo do cartão. */
  | { readonly repo: null; readonly fechado: Bilingue }
)

export const PROJETOS: readonly Projeto[] = [
  {
    id: 'norte-academy',
    nome: { pt: 'Norte Geradores Academy', en: 'Norte Geradores Academy' },
    resumo: {
      pt: 'Plataforma de cursos para os funcionários da Norte Geradores, com acesso por convite e cursos liberados por setor.',
      en: 'Course platform for Norte Geradores employees, with invite-only access and courses unlocked by department.',
    },
    stack: ['Next.js', 'TypeScript', 'Prisma', 'SQLite', 'Vitest'],
    repo: null,
    demo: 'https://academy.nortegeradores.com.br/',
    alt: {
      pt: 'Tela de login do Norte Geradores Academy, a única parte pública do sistema.',
      en: 'Norte Geradores Academy login screen, the only public part of the system.',
    },
    fechado: { pt: 'sistema interno · código fechado', en: 'internal system · closed source' },
  },
  {
    id: 'ritmo',
    nome: { pt: 'Ritmo', en: 'Ritmo' },
    resumo: {
      pt: 'Rotina em cinco pilares — faculdade, academia, dieta, estágio e dinheiro — num percurso de 90 dias. Instala na tela do iPhone e funciona sem internet.',
      en: 'A daily routine across five pillars — college, gym, diet, internship and money — over a 90-day track. Installs on the iPhone home screen and works offline.',
    },
    stack: ['React', 'Vite', 'PWA', 'localStorage'],
    repo: 'https://github.com/pedrozxx/ritmo',
    demo: 'https://pedrozxx.github.io/ritmo/',
    alt: {
      pt: 'Tela de abertura do Ritmo: o nome do app, a frase "Rotina, dieta, treino e dinheiro num percurso de 90 dias" e a escolha de quem está usando.',
      en: 'Ritmo opening screen: the app name, the line "Routine, diet, training and money over a 90-day track" and a choice of who is using it.',
    },
  },
  {
    id: 'roleta-russa',
    nome: { pt: 'Roleta Russa', en: 'Russian Roulette' },
    resumo: {
      pt: 'Jogo de festa para um celular só, ou para decidir quem paga a conta. Cada jogador tem o próprio tambor, e a chance sobe a cada clique vazio.',
      en: 'A party game for one shared phone, or for deciding who pays the bill. Each player has their own cylinder, and the odds rise with every empty click.',
    },
    stack: ['TypeScript', 'Vite', 'Vitest', 'PWA'],
    repo: 'https://github.com/pedrozxx/Roleta-Russa',
    demo: 'https://pedrozxx.github.io/Roleta-Russa/',
    alt: {
      pt: 'Tela inicial do Roleta Russa: o revólver desenhado, o campo para cadastrar jogadores, os dois modos de jogo e as câmaras por arma.',
      en: 'Russian Roulette start screen: the drawn revolver, the field for adding players, the two game modes and the chambers per gun.',
    },
  },
] as const
