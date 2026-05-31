/**
 * Conteudo estatico trilíngue -- src/content/index.ts
 *
 * Todo texto enviado pelo bot esta aqui organizado por idioma.
 * Idiomas suportados: 'us' (ingles), 'es' (espanhol), 'br' (portugues BR)
 *
 * Para alterar conteudo: edite apenas este arquivo.
 * Para adicionar idioma: adicione a chave no objeto CONTENT e no tipo Lang.
 */

import { env } from '../config/env.js'

// ---------------------------------------------------------------------------
// Tipos e utilitarios
// ---------------------------------------------------------------------------

export type Lang = 'us' | 'es' | 'br'

/**
 * Extrai o idioma do argumento do comando.
 * Retorna null se nenhum argumento for passado (usar preferencia do grupo).
 */
export function parseLang(arg?: string): Lang | null {
  const l = arg?.toLowerCase()
  if (l === 'us' || l === 'es' || l === 'br') return l
  return null
}

// ---------------------------------------------------------------------------
// !start
// ---------------------------------------------------------------------------

export const START =
  `*Spectro Bot*\n\n` +
  `For the menu in English, type *${env.BOT_PREFIX}menu us*\n` +
  `Para el menu en espanol, escribe *${env.BOT_PREFIX}menu es*\n` +
  `Para o menu em portugues, digite *${env.BOT_PREFIX}menu br*`

// ---------------------------------------------------------------------------
// Conteudo por idioma
// ---------------------------------------------------------------------------

export const CONTENT: Record<Lang, {
  menu: string
  about: string
  rules: string
  links: string
  playlist: string
  labelrules: string
}> = {

  // -------------------------------------------------------------------------
  // ENGLISH
  // -------------------------------------------------------------------------
  us: {
    menu:
      `*Spectro Bot - Commands*\n\n` +
      `*${env.BOT_PREFIX}about* - About Ruz Records\n` +
      `*${env.BOT_PREFIX}rules* - Community rules\n` +
      `*${env.BOT_PREFIX}links* - Official pages & links\n` +
      `*${env.BOT_PREFIX}playlist* - Official Spotify playlist\n` +
      `*${env.BOT_PREFIX}labelrules* - Label contract rules\n` +
      `*${env.BOT_PREFIX}ping* - Check if bot is online`,

    about:
      `*Ruz Records*\n\n` +
      `Independent label in rapid rise - national and global reach.\n\n` +
      `Our focus: *Phonk*, *Brazilian Phonk*, and *Funk* variants that walk alongside this movement.\n\n` +
      `Operating in synergy with *PhonkList*, our official promoter, we go far beyond standard music distribution.\n\n` +
      `*Our pillars: Excellence and Innovation*\n` +
      `High technical and aesthetic standards in every release. Maximum impact with optimized investments.\n\n` +
      `_- Raul, Founder_`,

    rules:
      `*Ruz Records - Community Rules*\n\n` +
      `*1. Respect is non-negotiable*\n` +
      `Treat every member with respect. Harassment, hate speech, and discrimination will not be tolerated.\n\n` +
      `*2. No malicious content*\n` +
      `Sharing links or files containing viruses, malware, or scam material results in an immediate and permanent ban.\n\n` +
      `*3. Keep it organized*\n` +
      `Post content in the correct channel. An organized community benefits everyone.\n\n` +
      `*4. Constructive collaboration only*\n` +
      `Feedback must be professional and respectful. We are here to build - not to tear down.`,

    links:
      `*Ruz Records - Official Links*\n\n` +
      `*Spotify Playlist*\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `*Spotify Label*\n` +
      `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy\n\n` +
      `*Instagram* - @ruzrecords\n` +
      `https://www.instagram.com/ruzrecords/\n\n` +
      `*TikTok* - @ruzrecords\n` +
      `https://www.tiktok.com/@ruzrecords\n\n` +
      `*YouTube*\n` +
      `https://www.youtube.com/@RuzRec\n\n` +
      `*PhonkList (Official Promoter)*\n` +
      `https://www.youtube.com/@PhonkListYT\n` +
      `https://www.tiktok.com/@phonklist_\n\n` +
      `*Telegram*\n` +
      `https://t.me/RuzRecords`,

    playlist:
      `*Ruz Records - Official Playlist*\n\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `_Follow and stream to support the movement._`,


    feedback: {
      langSet:        'Language set to *English (US)*.',
      langAlready:    'This group is already set to *English (US)*.',
      langNoPermission: 'Only bot owners and admins can change the group language.',
      groupOn:        'Bot activated in this group. Type /help to see available commands.',
      groupOnAlready: 'Bot is already active in this group.',
      groupOff:       'Bot deactivated in this group.',
      groupOffAlready:'Bot is already inactive in this group.',
    },
    labelrules:
      `*Ruz Records - Label Rules*\n\n` +
      `*1. Accepted genres*\n` +
      `Phonk, Brazilian Phonk, Brazilian Funk (digital scene), Hardstyle/Hardtekk.\n` +
      `_Not accepted: conventional Funk (classic 150BPM, Mandelao, Consciente)._\n\n` +
      `*2. Rights*\n` +
      `Per-track agreement - not exclusive. You remain free to release with other labels.\n\n` +
      `*3. Audio*\n` +
      `WAV 24-bit only. Min. 2 alternative speed versions.\n` +
      `_Order: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up._\n\n` +
      `*4. Royalties*\n` +
      `50/50 split after recoupable costs.\n` +
      `_Recoupable = label investment. Never a personal debt to the artist._\n\n` +
      `*5. Deadlines*\n` +
      `Main release (with pre-save): 20-30 days.\n` +
      `Quick release: 10 days.\n\n` +
      `*6. Activity*\n` +
      `Max 3 months between releases to maintain full label support.\n\n` +
      `_Full rules on our Discord: #label-rules_`,
  },

  // -------------------------------------------------------------------------
  // ESPAÑOL
  // -------------------------------------------------------------------------
  es: {
    menu:
      `*Spectro Bot - Comandos*\n\n` +
      `*${env.BOT_PREFIX}about* - Sobre Ruz Records\n` +
      `*${env.BOT_PREFIX}rules* - Reglas de la comunidad\n` +
      `*${env.BOT_PREFIX}links* - Paginas y links oficiales\n` +
      `*${env.BOT_PREFIX}playlist* - Playlist oficial de Spotify\n` +
      `*${env.BOT_PREFIX}labelrules* - Reglas del contrato\n` +
      `*${env.BOT_PREFIX}ping* - Verificar si el bot esta en linea`,

    about:
      `*Ruz Records*\n\n` +
      `Sello independiente en rapido ascenso - alcance nacional y global.\n\n` +
      `Nuestro enfoque: *Phonk*, *Brazilian Phonk* y variantes del *Funk* que caminan junto a este movimiento.\n\n` +
      `Operando en sinergia con *PhonkList*, nuestra promotora oficial, vamos mucho mas alla de la distribucion musical estandar.\n\n` +
      `*Nuestros pilares: Excelencia e Innovacion*\n` +
      `Alto estandar tecnico y estetico en cada lanzamiento. Maximo impacto con inversiones optimizadas.\n\n` +
      `_- Raul, Fundador_`,

    rules:
      `*Ruz Records - Reglas de la Comunidad*\n\n` +
      `*1. El respeto es innegociable*\n` +
      `Trata a cada miembro con respeto. El acoso, el discurso de odio y la discriminacion no seran tolerados.\n\n` +
      `*2. Sin contenido malicioso*\n` +
      `Compartir links o archivos con virus, malware o estafas resulta en una prohibicion inmediata y permanente.\n\n` +
      `*3. Mantén el orden*\n` +
      `Publica el contenido en el canal correcto. Una comunidad organizada beneficia a todos.\n\n` +
      `*4. Colaboracion constructiva*\n` +
      `Los comentarios deben ser profesionales y respetuosos. Estamos aqui para construir - no para destruir.`,

    links:
      `*Ruz Records - Links Oficiales*\n\n` +
      `*Playlist de Spotify*\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `*Sello en Spotify*\n` +
      `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy\n\n` +
      `*Instagram* - @ruzrecords\n` +
      `https://www.instagram.com/ruzrecords/\n\n` +
      `*TikTok* - @ruzrecords\n` +
      `https://www.tiktok.com/@ruzrecords\n\n` +
      `*YouTube*\n` +
      `https://www.youtube.com/@RuzRec\n\n` +
      `*PhonkList (Promotora Oficial)*\n` +
      `https://www.youtube.com/@PhonkListYT\n` +
      `https://www.tiktok.com/@phonklist_\n\n` +
      `*Telegram*\n` +
      `https://t.me/RuzRecords`,

    playlist:
      `*Ruz Records - Playlist Oficial*\n\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `_Sigue y escucha para apoyar el movimiento._`,


    feedback: {
      langSet:        'Idioma definido para *Espanol (ES)*.',
      langAlready:    'Este grupo ya esta en *Espanol (ES)*.',
      langNoPermission: 'Solo los propietarios y administradores del bot pueden cambiar el idioma.',
      groupOn:        'Bot activado en este grupo. Escribe /help para ver los comandos.',
      groupOnAlready: 'El bot ya esta activo en este grupo.',
      groupOff:       'Bot desactivado en este grupo.',
      groupOffAlready:'El bot ya esta inactivo en este grupo.',
    },
    labelrules:
      `*Ruz Records - Reglas del Contrato*\n\n` +
      `*1. Generos aceptados*\n` +
      `Phonk, Brazilian Phonk, Funk brasileno (escena digital), Hardstyle/Hardtekk.\n` +
      `_No aceptados: Funk convencional (150BPM clasico, Mandelao, Consciente)._\n\n` +
      `*2. Derechos*\n` +
      `Acuerdo por pista - no exclusivo. Sigues siendo libre de lanzar con otros sellos.\n\n` +
      `*3. Audio*\n` +
      `Solo WAV 24-bit. Min. 2 versiones de velocidad alternativas.\n` +
      `_Orden: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up._\n\n` +
      `*4. Regalias*\n` +
      `Division 50/50 despues de costos recuperables.\n` +
      `_Recuperable = inversion del sello. Nunca una deuda personal del artista._\n\n` +
      `*5. Plazos*\n` +
      `Lanzamiento principal (con pre-save): 20-30 dias.\n` +
      `Lanzamiento rapido: 10 dias.\n\n` +
      `*6. Actividad*\n` +
      `Maximo 3 meses entre lanzamientos para mantener el apoyo completo del sello.\n\n` +
      `_Reglas completas en nuestro Discord: #label-rules_`,
  },

  // -------------------------------------------------------------------------
  // PORTUGUES BR
  // -------------------------------------------------------------------------
  br: {
    menu:
      `*Spectro Bot - Comandos*\n\n` +
      `*${env.BOT_PREFIX}about* - Sobre a Ruz Records\n` +
      `*${env.BOT_PREFIX}rules* - Regras da comunidade\n` +
      `*${env.BOT_PREFIX}links* - Paginas e links oficiais\n` +
      `*${env.BOT_PREFIX}playlist* - Playlist oficial do Spotify\n` +
      `*${env.BOT_PREFIX}labelrules* - Regras do contrato\n` +
      `*${env.BOT_PREFIX}ping* - Verificar se o bot esta online`,

    about:
      `*Ruz Records*\n\n` +
      `Gravadora independente em rapida ascensao - alcance nacional e global.\n\n` +
      `Nosso foco: *Phonk*, *Brazilian Phonk* e variantes do *Funk* que caminham ao lado desse movimento.\n\n` +
      `Operando em sinergia com a *PhonkList*, nossa divulgadora oficial, vamos muito alem da simples distribuicao musical.\n\n` +
      `*Nossos pilares: Excelencia e Inovacao*\n` +
      `Alto padrao tecnico e estetico em cada lancamento. Maximo impacto com investimentos otimizados.\n\n` +
      `_- Raul, Fundador_`,

    rules:
      `*Ruz Records - Regras da Comunidade*\n\n` +
      `*1. Respeito e inegociavel*\n` +
      `Trate cada membro com respeito. Assedio, discurso de odio e discriminacao nao serao tolerados.\n\n` +
      `*2. Sem conteudo malicioso*\n` +
      `Compartilhar links ou arquivos com virus, malware ou golpes resulta em banimento imediato e permanente.\n\n` +
      `*3. Mantenha a organizacao*\n` +
      `Poste o conteudo no canal correto. Uma comunidade organizada beneficia a todos.\n\n` +
      `*4. Colaboracao construtiva*\n` +
      `O feedback deve ser profissional e respeitoso. Estamos aqui para construir - nao para destruir.`,

    links:
      `*Ruz Records - Links Oficiais*\n\n` +
      `*Playlist Spotify*\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `*Sello no Spotify*\n` +
      `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy\n\n` +
      `*Instagram* - @ruzrecords\n` +
      `https://www.instagram.com/ruzrecords/\n\n` +
      `*TikTok* - @ruzrecords\n` +
      `https://www.tiktok.com/@ruzrecords\n\n` +
      `*YouTube*\n` +
      `https://www.youtube.com/@RuzRec\n\n` +
      `*PhonkList (Divulgadora Oficial)*\n` +
      `https://www.youtube.com/@PhonkListYT\n` +
      `https://www.tiktok.com/@phonklist_\n\n` +
      `*Telegram*\n` +
      `https://t.me/RuzRecords`,

    playlist:
      `*Ruz Records - Playlist Oficial*\n\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `_Siga e ouva para apoiar o movimento._`,


    feedback: {
      langSet:        'Idioma definido para *Portugues (BR)*.',
      langAlready:    'Este grupo ja esta em *Portugues (BR)*.',
      langNoPermission: 'Apenas donos e administradores do bot podem alterar o idioma do grupo.',
      groupOn:        'Bot ativado neste grupo. Digite /help para ver os comandos.',
      groupOnAlready: 'O bot ja esta ativo neste grupo.',
      groupOff:       'Bot desativado neste grupo.',
      groupOffAlready:'O bot ja esta inativo neste grupo.',
    },
    labelrules:
      `*Ruz Records - Regras do Contrato*\n\n` +
      `*1. Generos aceitos*\n` +
      `Phonk, Brazilian Phonk, Funk brasileiro (cena digital), Hardstyle/Hardtekk.\n` +
      `_Nao aceitos: Funk convencional (150BPM classico, Mandelao, Consciente)._\n\n` +
      `*2. Direitos*\n` +
      `Acordo por faixa - nao exclusivo. Voce permanece livre para lancar com outras gravadoras.\n\n` +
      `*3. Audio*\n` +
      `Somente WAV 24-bit. Min. 2 versoes de velocidade alternativas.\n` +
      `_Ordem: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up._\n\n` +
      `*4. Royalties*\n` +
      `Divisao 50/50 apos custos recuperaveis.\n` +
      `_Recuperavel = investimento da gravadora. Nunca uma divida pessoal do artista._\n\n` +
      `*5. Prazos*\n` +
      `Lancamento principal (com pre-save): 20-30 dias.\n` +
      `Lancamento rapido: 10 dias.\n\n` +
      `*6. Atividade*\n` +
      `Maximo 3 meses entre lancamentos para manter o suporte completo da gravadora.\n\n` +
      `_Regras completas no nosso Discord: #label-rules_`,
  },
}
