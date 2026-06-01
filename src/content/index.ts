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
  `Para el menú en español, escribe *${env.BOT_PREFIX}menu es*\n` +
  `Para o menu em português, digite *${env.BOT_PREFIX}menu br*`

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
  releases: { header: string; empty: string }
  releaseNotification: string
  promoMessages: Record<string, string>
  ranking: { header: string; empty: string; singular: string; plural: string }
  levels: string
  roles: string
  help: string
  adminHelp: string
  feedback: {
    langSet: string
    releaseAdded: string
    releaseAlreadyExists: string
    releaseNotFound: string
    releaseDeleted: string
    releasesCleared: string
    releasesClearNone: string
    releasesMonthCleared: string
    releasesMonthNone: string
    releaseMultipleFound: string
    artistAdded: string
    artistUpdated: string
    artistNotFound: string
    artistDeleted: string
    langAlready: string
    langNoPermission: string
    groupOn: string
    groupOnAlready: string
    groupOff: string
    groupOffAlready: string
    welcomeOn: string
    welcomeOff: string
    welcomeOnAlready: string
    welcomeOffAlready: string
    welcomeNoPermission: string
    welcomeMsg: string
  }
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
      `*${env.BOT_PREFIX}releases* - Upcoming releases calendar\n`
      + `*${env.BOT_PREFIX}ranking* - Artist ranking\n`
      + `*${env.BOT_PREFIX}levels* - XP levels system\n`
      + `*${env.BOT_PREFIX}roles* - Roles & hierarchy\n`
      + `*${env.BOT_PREFIX}help* - Full command guide\n`
      + `*${env.BOT_PREFIX}ping* - Check if bot is online`,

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
      `*RUZ RECORDS - OFFICIAL LINKS*\n\n` +
      `Access the official Ruz Records channels below.\n\n` +
      `*Spotify*\n\n` +
      `Official Playlist:\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `Label Profile:\n` +
      `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy\n\n` +
      `*Instagram*\n\n` +
      `@ruzrecords\n` +
      `https://www.instagram.com/ruzrecords/\n\n` +
      `*TikTok*\n\n` +
      `@ruzrecords\n` +
      `https://www.tiktok.com/@ruzrecords\n\n` +
      `*YouTube*\n\n` +
      `Official Channel:\n` +
      `https://www.youtube.com/@RuzRec\n\n` +
      `*PhonkList - Official Promoter*\n\n` +
      `YouTube:\n` +
      `https://www.youtube.com/@PhonkListYT\n\n` +
      `TikTok:\n` +
      `https://www.tiktok.com/@phonklist_\n\n` +
      `*Telegram*\n\n` +
      `Official Channel:\n` +
      `https://t.me/RuzRecords`,

    playlist:
      `*Ruz Records - Official Playlist*\n\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `_Follow and stream to support the movement._`,


    releaseNotification:
      `🎵 *New Release - Ruz Records*\n\n`
      + `*{{title}}*\n`
      + `{{artist}}\n\n`
      + `Out now on all streaming platforms! 🔥\n`
      + `_Search it, stream it, share it._`,

    releases: {
      header: '*Upcoming Releases - Ruz Records*',
      empty:  'No upcoming releases scheduled.',
    },

    ranking: {
      header:   '*Artist Ranking - Ruz Records*',
      empty:    'No artists in the ranking yet.',
      singular: 'release',
      plural:   'releases',
    },

    levels:
      `*Ruz Records & PhonkList - XP Levels*\n\n`
      + `Earn XP by being active in our Discord voice channels.\n`
      + `You earn *6 XP per minute* while unmuted in a voice channel.\n\n`
      + `*Level Milestones*\n`
      + `Lv. 1   - Apprentice\n`
      + `Lv. 10  - Aspirant\n`
      + `Lv. 20  - Rare\n`
      + `Lv. 30  - Epic\n`
      + `Lv. 40  - Pro\n`
      + `Lv. 50  - Elite\n`
      + `Lv. 60  - Mythic\n`
      + `Lv. 70  - Ascended\n`
      + `Lv. 85  - Legendary\n`
      + `Lv. 100 - Eternal\n\n`
      + `*Booster Bonus XP*\n`
      + `1 boost: +5% XP | 2 boosts: +10% XP\n\n`
      + `_Check your level with /rank on our Discord server._`,

    roles:
      `*Ruz Records - Roles & Hierarchy*\n\n`
      + `*Management*\n`
      + `Founder - Label creator & chief admin\n`
      + `Head of Operations - Oversees label operations\n`
      + `A&R Manager - Manages talent & label strategy\n`
      + `Talent Scout - Recruits artists & manages careers\n`
      + `Moderator - Enforces rules & supports community\n\n`
      + `*Artist Tiers (by releases)*\n`
      + `Viral Artist - At least 1 viral song\n`
      + `100+ releases\n`
      + `70+ releases\n`
      + `50+ releases - Reward: Gift delivered to your home\n`
      + `35+ releases\n`
      + `20+ releases - Reward: Ruz Challenge TikTok campaign\n`
      + `10+ releases - Reward: Free SUNO access\n`
      + `5+ releases  - Reward: 1 month Discord Nitro\n`
      + `1+ releases  - Reward: Official verification badge\n`
      + `Prospect - No releases yet\n\n`
      + `*Community*\n`
      + `Double Booster (2x server boost)\n`
      + `Single Booster (1x server boost)\n`
      + `Video Editor & Designer\n`
      + `Promo Editor\n`
      + `Exclusive Fan`,

    promoMessages: {
      spotify_playlist:
        `🎵 *Ruz Records - Official Playlist*\n\n`
        + `All our artists, all our releases -in one place.\n`
        + `Follow the playlist and stay up to date with every drop! 🔥\n\n`
        + `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `🎵 *Ruz Records on Spotify*\n\n`
        + `Follow our official label profile and discover every release from our roster.\n\n`
        + `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `▶️ *Ruz Records on YouTube*\n\n`
        + `Subscribe to our channel! Exclusive content, music videos, and behind-the-scenes from the label. 🎬\n\n`
        + `https://www.youtube.com/@RuzRec`,
      instagram:
        `📸 *Ruz Records on Instagram*\n\n`
        + `Follow @ruzrecords for the latest news, release announcements, and exclusive moments! 📲\n\n`
        + `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `🎵 *Ruz Records on TikTok*\n\n`
        + `Follow us! Trending sounds, new releases, and exclusive clips from the Ruz Records universe. 🔥\n\n`
        + `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `▶️ *PhonkList -Official Promoter*\n\n`
        + `Subscribe to PhonkList on YouTube -the biggest Phonk & Brazilian Phonk promoter,\n`
        + `operating in full synergy with Ruz Records. 🎧\n\n`
        + `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `🎵 *PhonkList on TikTok*\n\n`
        + `Follow PhonkList -the official Ruz Records promoter on the platform where Phonk lives. 🔥\n\n`
        + `https://www.tiktok.com/@phonklist_`,
      telegram:
        `💬 *Ruz Records on Telegram*\n\n`
        + `Join our Telegram channel for global updates, announcements, and direct contact with the label.\n\n`
        + `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Commands*\n\n`
      + `📋 *Public Commands*\n`
      + `*${env.BOT_PREFIX}menu* - Quick command list. Add _us_, _es_ or _br_ to change the group language.\n`
      + `*${env.BOT_PREFIX}about* - About Ruz Records: who we are and what we do.\n`
      + `*${env.BOT_PREFIX}rules* - Community rules for this group.\n`
      + `*${env.BOT_PREFIX}labelrules* - Label contract rules: genres, royalties, deadlines.\n`
      + `*${env.BOT_PREFIX}links* - Official social media and links.\n`
      + `*${env.BOT_PREFIX}playlist* - Official Spotify playlist.\n`
      + `*${env.BOT_PREFIX}ping* - Check if the bot is online.\n\n`
      + `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `⚙️ *Admin Commands*\n`
      + `*${env.BOT_PREFIX}group on/off* - Activate or deactivate the bot in this group.\n`
      + `*${env.BOT_PREFIX}welcome on/off* - Enable or disable welcome messages for new members.\n`
      + `*${env.BOT_PREFIX}menu us/es/br* - Change the group language.\n`
      + `*${env.BOT_PREFIX}addrelease* YYYY-MM-DD | Title | Artist - Add a release.\n`
      + `*${env.BOT_PREFIX}delrelease* <id> - Remove a release by ID.\n`
      + `*${env.BOT_PREFIX}clearreleases* - Clear all releases.\n`
      + `*${env.BOT_PREFIX}addartist* Name | count - Add/update artist in ranking.\n`
      + `*${env.BOT_PREFIX}delartist* Name - Remove artist from ranking.`,

    feedback: {
      langSet:        'Language set to *English (US)*.',
      releaseAdded:      'Release added (ID: #{{id}}): *{{title}}* - {{artist}} on {{date}}.',
      releaseAlreadyExists: 'This release already exists: *{{title}}* on {{date}}.',
      releaseNotFound:   'Release #{{id}} not found.',
      releaseDeleted:    'Release deleted: *{{title}}* - {{artist}} ({{date}}).',
      releasesCleared:   '{{count}} release(s) cleared.',
      releasesClearNone: 'No releases found to clear.',
      releasesMonthCleared: '{{count}} release(s) cleared for {{month}}.',
      releasesMonthNone:    'No releases found for {{month}}.',
      releaseMultipleFound: 'Multiple releases found for that title. Use the ID:\n{{list}}',
      artistAdded:       'Artist added: *{{name}}* - {{count}} releases.',
      artistUpdated:     'Artist updated: *{{name}}* - {{count}} releases.',
      artistNotFound:    'Artist not found: {{name}}.',
      artistDeleted:     'Artist removed: *{{name}}*.',
      langAlready:    'This group is already set to *English (US)*.',
      langNoPermission: 'Only bot owners and admins can change the group language.',
      groupOn:        `Bot activated in this group. Type ${env.BOT_PREFIX}menu to see available commands.`,
      groupOnAlready: 'Bot is already active in this group.',
      groupOff:       'Bot deactivated in this group.',
      groupOffAlready:'Bot is already inactive in this group.',
      welcomeOn:           'Welcome messages *enabled* for this group.',
      welcomeOff:          'Welcome messages *disabled* for this group.',
      welcomeOnAlready:    'Welcome messages are already enabled.',
      welcomeOffAlready:   'Welcome messages are already disabled.',
      welcomeNoPermission: 'Only bot admins can change this setting.',
      welcomeMsg:     'Welcome, @{{mention}}! 👋 Glad to have you here.',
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
      `*${env.BOT_PREFIX}links* - Páginas y links oficiales\n` +
      `*${env.BOT_PREFIX}playlist* - Playlist oficial de Spotify\n` +
      `*${env.BOT_PREFIX}labelrules* - Reglas del contrato\n` +
      `*${env.BOT_PREFIX}releases* - Calendario de próximos lanzamientos\n`
      + `*${env.BOT_PREFIX}ranking* - Ranking de artistas\n`
      + `*${env.BOT_PREFIX}levels* - Sistema de niveles XP\n`
      + `*${env.BOT_PREFIX}roles* - Roles y jerarquía\n`
      + `*${env.BOT_PREFIX}help* - Guía completa de comandos\n`
      + `*${env.BOT_PREFIX}ping* - Verificar si el bot está en línea`,

    about:
      `*Ruz Records*\n\n` +
      `Sello independiente en rápido ascenso - alcance nacional y global.\n\n` +
      `Nuestro enfoque: *Phonk*, *Brazilian Phonk* y variantes del *Funk* que caminan junto a este movimiento.\n\n` +
      `Operando en sinergia con *PhonkList*, nuestra promotora oficial, vamos mucho más allá de la distribución musical estándar.\n\n` +
      `*Nuestros pilares: Excelencia e Innovación*\n` +
      `Alto estándar técnico y estético en cada lanzamiento. Máximo impacto con inversiones optimizadas.\n\n` +
      `_- Raul, Fundador_`,

    rules:
      `*Ruz Records - Reglas de la Comunidad*\n\n` +
      `*1. El respeto es innegociable*\n` +
      `Trata a cada miembro con respeto. El acoso, el discurso de odio y la discriminación no serán tolerados.\n\n` +
      `*2. Sin contenido malicioso*\n` +
      `Compartir links o archivos con virus, malware o estafas resulta en una prohibición inmediata y permanente.\n\n` +
      `*3. Mantén el orden*\n` +
      `Publica el contenido en el canal correcto. Una comunidad organizada beneficia a todos.\n\n` +
      `*4. Colaboracion constructiva*\n` +
      `Los comentarios deben ser profesionales y respetuosos. Estamos aquí para construir - no para destruir.`,

    links:
      `*RUZ RECORDS - LINKS OFICIALES*\n\n` +
      `Accede a los canales oficiales de Ruz Records.\n\n` +
      `*Spotify*\n\n` +
      `Playlist Oficial:\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `Perfil del Sello:\n` +
      `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy\n\n` +
      `*Instagram*\n\n` +
      `@ruzrecords\n` +
      `https://www.instagram.com/ruzrecords/\n\n` +
      `*TikTok*\n\n` +
      `@ruzrecords\n` +
      `https://www.tiktok.com/@ruzrecords\n\n` +
      `*YouTube*\n\n` +
      `Canal Oficial:\n` +
      `https://www.youtube.com/@RuzRec\n\n` +
      `*PhonkList - Promotora Oficial*\n\n` +
      `YouTube:\n` +
      `https://www.youtube.com/@PhonkListYT\n\n` +
      `TikTok:\n` +
      `https://www.tiktok.com/@phonklist_\n\n` +
      `*Telegram*\n\n` +
      `Canal Oficial:\n` +
      `https://t.me/RuzRecords`,

    playlist:
      `*Ruz Records - Playlist Oficial*\n\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `_Sigue y escucha para apoyar el movimiento._`,


    releaseNotification:
      `🎵 *Nuevo Lanzamiento - Ruz Records*\n\n`
      + `*{{title}}*\n`
      + `{{artist}}\n\n`
      + `¡Ya disponible en todas las plataformas! 🔥\n`
      + `_Búscalo, escúchalo y compártelo._`,

    releases: {
      header: '*Próximos Lanzamientos - Ruz Records*',
      empty:  'No hay lanzamientos programados próximamente.',
    },

    ranking: {
      header:   '*Ranking de Artistas - Ruz Records*',
      empty:    'No hay artistas en el ranking todavía.',
      singular: 'lanzamiento',
      plural:   'lanzamientos',
    },

    levels:
      `*Ruz Records & PhonkList - Niveles XP*\n\n`
      + `Gana XP estando activo en los canales de voz de nuestro Discord.\n`
      + `Ganas *6 XP por minuto* mientras estés sin silenciar en voz.\n\n`
      + `*Niveles de Prestigio*\n`
      + `Nv. 1   - Apprentice\n`
      + `Nv. 10  - Aspirant\n`
      + `Nv. 20  - Rare\n`
      + `Nv. 30  - Epic\n`
      + `Nv. 40  - Pro\n`
      + `Nv. 50  - Elite\n`
      + `Nv. 60  - Mythic\n`
      + `Nv. 70  - Ascended\n`
      + `Nv. 85  - Legendary\n`
      + `Nv. 100 - Eternal\n\n`
      + `*Bonus XP por Boost*\n`
      + `1 boost: +5% XP | 2 boosts: +10% XP\n\n`
      + `_Consulta tu nivel con /rank en nuestro servidor de Discord._`,

    roles:
      `*Ruz Records - Roles y Jerarquía*\n\n`
      + `*Gestión*\n`
      + `Fundador - Creador del sello y administrador\n`
      + `Head of Operations - Supervisa las operaciones\n`
      + `A&R Manager - Gestiona talento y estrategia\n`
      + `Talent Scout - Recluta artistas y gestiona carreras\n`
      + `Moderador - Aplica reglas y apoya a la comunidad\n\n`
      + `*Niveles de Artista (por lanzamientos)*\n`
      + `Artista Viral - Al menos 1 canción viral\n`
      + `100+ lanzamientos\n`
      + `70+ lanzamientos\n`
      + `50+ lanzamientos - Premio: Regalo a domicilio\n`
      + `35+ lanzamientos\n`
      + `20+ lanzamientos - Premio: Campaña Ruz Challenge en TikTok\n`
      + `10+ lanzamientos - Premio: Acceso gratuito a SUNO\n`
      + `5+ lanzamientos  - Premio: 1 mes de Discord Nitro\n`
      + `1+ lanzamientos  - Premio: Verificación oficial en plataformas\n`
      + `Prospecto - Sin lanzamientos aún\n\n`
      + `*Comunidad*\n`
      + `Double Booster (2x boost del servidor)\n`
      + `Single Booster (1x boost del servidor)\n`
      + `Editor de Video & Diseñador\n`
      + `Editor de Promo\n`
      + `Fan Exclusivo`,

    promoMessages: {
      spotify_playlist:
        `🎵 *Ruz Records - Playlist Oficial*\n\n`
        + `Todos nuestros artistas, todos nuestros lanzamientos -en un solo lugar.\n`
        + `¡Sigue la playlist y no te pierdas ningún estreno! 🔥\n\n`
        + `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `🎵 *Ruz Records en Spotify*\n\n`
        + `Sigue el perfil oficial de nuestro sello y descubre todos los lanzamientos de nuestros artistas.\n\n`
        + `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `▶️ *Ruz Records en YouTube*\n\n`
        + `¡Suscríbete! Contenido exclusivo, videoclips y detrás de cámaras del sello. 🎬\n\n`
        + `https://www.youtube.com/@RuzRec`,
      instagram:
        `📸 *Ruz Records en Instagram*\n\n`
        + `¡Sigue @ruzrecords para las últimas noticias, anuncios de lanzamientos y momentos exclusivos! 📲\n\n`
        + `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `🎵 *Ruz Records en TikTok*\n\n`
        + `¡Síguenos! Sonidos en tendencia, nuevos lanzamientos y clips exclusivos del universo Ruz Records. 🔥\n\n`
        + `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `▶️ *PhonkList -Promotora Oficial*\n\n`
        + `¡Suscríbete a PhonkList en YouTube -el mayor promotor de Phonk & Brazilian Phonk,\n`
        + `operando en total sinergia con Ruz Records! 🎧\n\n`
        + `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `🎵 *PhonkList en TikTok*\n\n`
        + `¡Sigue a PhonkList -la promotora oficial de Ruz Records en la plataforma donde vive el Phonk! 🔥\n\n`
        + `https://www.tiktok.com/@phonklist_`,
      telegram:
        `💬 *Ruz Records en Telegram*\n\n`
        + `Únete a nuestro canal para actualizaciones globales, anuncios y contacto directo con el sello.\n\n`
        + `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Comandos*\n\n`
      + `📋 *Comandos Públicos*\n`
      + `*${env.BOT_PREFIX}menu* - Lista rápida de comandos. Agrega _us_, _es_ o _br_ para cambiar el idioma.\n`
      + `*${env.BOT_PREFIX}about* - Sobre Ruz Records: quiénes somos y qué hacemos.\n`
      + `*${env.BOT_PREFIX}rules* - Reglas de la comunidad para este grupo.\n`
      + `*${env.BOT_PREFIX}labelrules* - Reglas del contrato: géneros, regalías, plazos.\n`
      + `*${env.BOT_PREFIX}links* - Redes sociales y links oficiales.\n`
      + `*${env.BOT_PREFIX}playlist* - Playlist oficial de Spotify.\n`
      + `*${env.BOT_PREFIX}releases* - Calendario de próximos lanzamientos.\n`
      + `*${env.BOT_PREFIX}ranking* - Ranking de artistas por lanzamientos.\n`
      + `*${env.BOT_PREFIX}levels* - Cómo funciona el sistema XP.\n`
      + `*${env.BOT_PREFIX}roles* - Guía de roles y jerarquía.\n`
      + `*${env.BOT_PREFIX}ping* - Verificar si el bot está en línea.\n\n`
      + `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `⚙️ *Comandos Admin*\n`
      + `*${env.BOT_PREFIX}group on/off* - Activar o desactivar el bot en este grupo.\n`
      + `*${env.BOT_PREFIX}welcome on/off* - Activar o desactivar mensajes de bienvenida.\n`
      + `*${env.BOT_PREFIX}menu us/es/br* - Cambiar el idioma del grupo.\n`
      + `*${env.BOT_PREFIX}addrelease* YYYY-MM-DD | Título | Artista - Agregar lanzamiento.\n`
      + `*${env.BOT_PREFIX}delrelease* <id> - Eliminar lanzamiento por ID.\n`
      + `*${env.BOT_PREFIX}clearreleases* - Limpiar todos los lanzamientos.\n`
      + `*${env.BOT_PREFIX}addartist* Nombre | cantidad - Agregar/actualizar artista.\n`
      + `*${env.BOT_PREFIX}delartist* Nombre - Eliminar artista del ranking.`,

    feedback: {
      langSet:        'Idioma definido para *Español (ES)*.',
      releaseAdded:      'Lanzamiento agregado (ID: #{{id}}): *{{title}}* - {{artist}} el {{date}}.',
      releaseAlreadyExists: 'Este lanzamiento ya existe: *{{title}}* el {{date}}.',
      releaseNotFound:   'Lanzamiento #{{id}} no encontrado.',
      releaseDeleted:    'Lanzamiento eliminado: *{{title}}* - {{artist}} ({{date}}).',
      releasesCleared:   '{{count}} lanzamiento(s) eliminado(s).',
      releasesClearNone: 'No hay lanzamientos para eliminar.',
      releasesMonthCleared: '{{count}} lanzamiento(s) eliminado(s) de {{month}}.',
      releasesMonthNone:    'No hay lanzamientos para {{month}}.',
      releaseMultipleFound: 'Se encontraron varios lanzamientos. Usa el ID:\n{{list}}',
      artistAdded:       'Artista agregado: *{{name}}* - {{count}} lanzamientos.',
      artistUpdated:     'Artista actualizado: *{{name}}* - {{count}} lanzamientos.',
      artistNotFound:    'Artista no encontrado: {{name}}.',
      artistDeleted:     'Artista eliminado: *{{name}}*.',
      langAlready:    'Este grupo ya está en *Español (ES)*.',
      langNoPermission: 'Solo los propietarios y administradores del bot pueden cambiar el idioma.',
      groupOn:        `Bot activado en este grupo. Escribe ${env.BOT_PREFIX}menu para ver los comandos.`,
      groupOnAlready: 'El bot ya está activo en este grupo.',
      groupOff:       'Bot desactivado en este grupo.',
      groupOffAlready:'El bot ya está inactivo en este grupo.',
      welcomeOn:           'Mensajes de bienvenida *activados* para este grupo.',
      welcomeOff:          'Mensajes de bienvenida *desactivados* para este grupo.',
      welcomeOnAlready:    'Los mensajes de bienvenida ya están activados.',
      welcomeOffAlready:   'Los mensajes de bienvenida ya están desactivados.',
      welcomeNoPermission: 'Solo los admins del bot pueden cambiar esta configuración.',
      welcomeMsg:     'Bienvenido/a, @{{mention}}! 👋 Nos alegra tenerte aquí.',
    },
    labelrules:
      `*Ruz Records - Reglas del Contrato*\n\n` +
      `*1. Géneros aceptados*\n` +
      `Phonk, Brazilian Phonk, Funk brasileño (escena digital), Hardstyle/Hardtekk.\n` +
      `_No aceptados: Funk convencional (150BPM clásico, Mandelao, Consciente)._\n\n` +
      `*2. Derechos*\n` +
      `Acuerdo por pista - no exclusivo. Sigues siendo libre de lanzar con otros sellos.\n\n` +
      `*3. Audio*\n` +
      `Solo WAV 24-bit. Min. 2 versiones de velocidad alternativas.\n` +
      `_Orden: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up._\n\n` +
      `*4. Regalías*\n` +
      `División 50/50 después de costos recuperables.\n` +
      `_Recuperable = inversión del sello. Nunca una deuda personal del artista._\n\n` +
      `*5. Plazos*\n` +
      `Lanzamiento principal (con pre-save): 20-30 días.\n` +
      `Lanzamiento rápido: 10 días.\n\n` +
      `*6. Actividad*\n` +
      `Máximo 3 meses entre lanzamientos para mantener el apoyo completo del sello.\n\n` +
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
      `*${env.BOT_PREFIX}links* - Páginas e links oficiais\n` +
      `*${env.BOT_PREFIX}playlist* - Playlist oficial do Spotify\n` +
      `*${env.BOT_PREFIX}labelrules* - Regras do contrato\n` +
      `*${env.BOT_PREFIX}releases* - Calendário de próximos lançamentos\n`
      + `*${env.BOT_PREFIX}ranking* - Ranking de artistas\n`
      + `*${env.BOT_PREFIX}levels* - Sistema de níveis XP\n`
      + `*${env.BOT_PREFIX}roles* - Cargos e hierarquia\n`
      + `*${env.BOT_PREFIX}help* - Guia completo de comandos\n`
      + `*${env.BOT_PREFIX}ping* - Verificar se o bot está online`,

    about:
      `*Ruz Records*\n\n` +
      `Gravadora independente em rápida ascensão - alcance nacional e global.\n\n` +
      `Nosso foco: *Phonk*, *Brazilian Phonk* e variantes do *Funk* que caminham ao lado desse movimento.\n\n` +
      `Operando em sinergia com a *PhonkList*, nossa divulgadora oficial, vamos muito além da simples distribuição musical.\n\n` +
      `*Nossos pilares: Excelência e Inovação*\n` +
      `Alto padrão técnico e estético em cada lançamento. Máximo impacto com investimentos otimizados.\n\n` +
      `_- Raul, Fundador_`,

    rules:
      `*Ruz Records - Regras da Comunidade*\n\n` +
      `*1. Respeito é inegociável*\n` +
      `Trate cada membro com respeito. Assédio, discurso de ódio e discriminação não serão tolerados.\n\n` +
      `*2. Sem conteúdo malicioso*\n` +
      `Compartilhar links ou arquivos com vírus, malware ou golpes resulta em banimento imediato e permanente.\n\n` +
      `*3. Mantenha a organização*\n` +
      `Poste o conteúdo no canal correto. Uma comunidade organizada beneficia a todos.\n\n` +
      `*4. Colaboração construtiva*\n` +
      `O feedback deve ser profissional e respeitoso. Estamos aqui para construir - não para destruir.`,

    links:
      `*RUZ RECORDS - LINKS OFICIAIS*\n\n` +
      `Acesse abaixo os canais oficiais da Ruz Records.\n\n` +
      `*Spotify*\n\n` +
      `Playlist Oficial:\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `Perfil do Selo:\n` +
      `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy\n\n` +
      `*Instagram*\n\n` +
      `@ruzrecords\n` +
      `https://www.instagram.com/ruzrecords/\n\n` +
      `*TikTok*\n\n` +
      `@ruzrecords\n` +
      `https://www.tiktok.com/@ruzrecords\n\n` +
      `*YouTube*\n\n` +
      `Canal Oficial:\n` +
      `https://www.youtube.com/@RuzRec\n\n` +
      `*PhonkList - Divulgadora Oficial*\n\n` +
      `YouTube:\n` +
      `https://www.youtube.com/@PhonkListYT\n\n` +
      `TikTok:\n` +
      `https://www.tiktok.com/@phonklist_\n\n` +
      `*Telegram*\n\n` +
      `Canal Oficial:\n` +
      `https://t.me/RuzRecords`,

    playlist:
      `*Ruz Records - Playlist Oficial*\n\n` +
      `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3\n\n` +
      `_Siga e ouva para apoiar o movimento._`,


    releaseNotification:
      `🎵 *Novo Lançamento - Ruz Records*\n\n`
      + `*{{title}}*\n`
      + `{{artist}}\n\n`
      + `Disponível agora em todas as plataformas! 🔥\n`
      + `_Procura, ouve e compartilha._`,

    releases: {
      header: '*Próximos Lançamentos - Ruz Records*',
      empty:  'Nenhum lançamento agendado nos próximos dias.',
    },

    ranking: {
      header:   '*Ranking de Artistas - Ruz Records*',
      empty:    'Nenhum artista no ranking ainda.',
      singular: 'lançamento',
      plural:   'lançamentos',
    },

    levels:
      `*Ruz Records & PhonkList - Níveis XP*\n\n`
      + `Ganhe XP sendo ativo nos canais de voz do nosso Discord.\n`
      + `Você ganha *6 XP por minuto* enquanto estiver sem mudo em voz.\n\n`
      + `*Marcos de Nível*\n`
      + `Nv. 1   - Apprentice\n`
      + `Nv. 10  - Aspirant\n`
      + `Nv. 20  - Rare\n`
      + `Nv. 30  - Epic\n`
      + `Nv. 40  - Pro\n`
      + `Nv. 50  - Elite\n`
      + `Nv. 60  - Mythic\n`
      + `Nv. 70  - Ascended\n`
      + `Nv. 85  - Legendary\n`
      + `Nv. 100 - Eternal\n\n`
      + `*Bônus de XP por Boost*\n`
      + `1 boost: +5% XP | 2 boosts: +10% XP\n\n`
      + `_Veja seu nível com /rank no nosso servidor do Discord._`,

    roles:
      `*Ruz Records - Cargos e Hierarquia*\n\n`
      + `*Gestão*\n`
      + `Fundador - Criador da gravadora e admin chefe\n`
      + `Head of Operations - Supervisiona as operações\n`
      + `Gerente A&R - Gerencia talentos e estratégia\n`
      + `Talent Scout - Recruta artistas e gerencia carreiras\n`
      + `Moderador - Aplica regras e apoia a comunidade\n\n`
      + `*Níveis de Artista (por lançamentos)*\n`
      + `Artista Viral - Ao menos 1 música viral\n`
      + `100+ lançamentos\n`
      + `70+ lançamentos\n`
      + `50+ lançamentos - Recompensa: Presente entregue na sua casa\n`
      + `35+ lançamentos\n`
      + `20+ lançamentos - Recompensa: Campanha Ruz Challenge no TikTok\n`
      + `10+ lançamentos - Recompensa: Acesso gratuito ao SUNO\n`
      + `5+ lançamentos  - Recompensa: 1 mês de Discord Nitro\n`
      + `1+ lançamentos  - Recompensa: Verificação oficial em todas as plataformas\n`
      + `Prospecto - Sem lançamentos ainda\n\n`
      + `*Comunidade*\n`
      + `Double Booster (2x boost do servidor)\n`
      + `Single Booster (1x boost do servidor)\n`
      + `Editor de Vídeo & Designer\n`
      + `Editor de Promo\n`
      + `Fã Exclusivo`,

    promoMessages: {
      spotify_playlist:
        `🎵 *Ruz Records - Playlist Oficial*\n\n`
        + `Todos os nossos artistas, todos os nossos lançamentos -em um só lugar.\n`
        + `Segue a playlist e fica por dentro de cada drop! 🔥\n\n`
        + `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `🎵 *Ruz Records no Spotify*\n\n`
        + `Segue o perfil oficial da nossa gravadora e descobre todos os lançamentos do nosso casting.\n\n`
        + `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `▶️ *Ruz Records no YouTube*\n\n`
        + `Se inscreve! Conteúdo exclusivo, clipes e bastidores da gravadora. 🎬\n\n`
        + `https://www.youtube.com/@RuzRec`,
      instagram:
        `📸 *Ruz Records no Instagram*\n\n`
        + `Segue @ruzrecords para as últimas novidades, anúncios de lançamentos e momentos exclusivos! 📲\n\n`
        + `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `🎵 *Ruz Records no TikTok*\n\n`
        + `Segue a gente! Trends, lançamentos e clipes exclusivos do universo Ruz Records. 🔥\n\n`
        + `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `▶️ *PhonkList -Divulgadora Oficial*\n\n`
        + `Se inscreve na PhonkList no YouTube -a maior divulgadora de Phonk & Brazilian Phonk,\n`
        + `operando em total sinergia com a Ruz Records! 🎧\n\n`
        + `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `🎵 *PhonkList no TikTok*\n\n`
        + `Segue a PhonkList -a divulgadora oficial da Ruz Records na plataforma onde o Phonk vive! 🔥\n\n`
        + `https://www.tiktok.com/@phonklist_`,
      telegram:
        `💬 *Ruz Records no Telegram*\n\n`
        + `Entra no nosso canal para novidades globais, comunicados e contato direto com a gravadora.\n\n`
        + `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Comandos*\n\n`
      + `📋 *Comandos Públicos*\n`
      + `*${env.BOT_PREFIX}menu* - Lista rápida de comandos. Adicione _us_, _es_ ou _br_ para mudar o idioma.\n`
      + `*${env.BOT_PREFIX}about* - Sobre a Ruz Records: quem somos e o que fazemos.\n`
      + `*${env.BOT_PREFIX}rules* - Regras da comunidade para este grupo.\n`
      + `*${env.BOT_PREFIX}labelrules* - Regras do contrato: gêneros, royalties, prazos.\n`
      + `*${env.BOT_PREFIX}links* - Redes sociais e links oficiais.\n`
      + `*${env.BOT_PREFIX}playlist* - Playlist oficial do Spotify.\n`
      + `*${env.BOT_PREFIX}releases* - Calendário de próximos lançamentos.\n`
      + `*${env.BOT_PREFIX}ranking* - Ranking de artistas por lançamentos.\n`
      + `*${env.BOT_PREFIX}levels* - Como funciona o sistema de XP.\n`
      + `*${env.BOT_PREFIX}roles* - Guia de cargos e hierarquia.\n`
      + `*${env.BOT_PREFIX}ping* - Verificar se o bot está online.\n\n`
      + `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `⚙️ *Comandos Admin*\n`
      + `*${env.BOT_PREFIX}group on/off* - Ativar ou desativar o bot neste grupo.\n`
      + `*${env.BOT_PREFIX}welcome on/off* - Ativar ou desativar mensagens de boas-vindas.\n`
      + `*${env.BOT_PREFIX}menu us/es/br* - Mudar o idioma do grupo.\n`
      + `*${env.BOT_PREFIX}addrelease* YYYY-MM-DD | Título | Artista - Adicionar lançamento.\n`
      + `*${env.BOT_PREFIX}delrelease* <id> - Remover lançamento pelo ID.\n`
      + `*${env.BOT_PREFIX}clearreleases* - Limpar todos os lançamentos.\n`
      + `*${env.BOT_PREFIX}addartist* Nome | quantidade - Adicionar/atualizar artista.\n`
      + `*${env.BOT_PREFIX}delartist* Nome - Remover artista do ranking.`,

    feedback: {
      langSet:        'Idioma definido para *Português (BR)*.',
      releaseAdded:      'Lançamento adicionado (ID: #{{id}}): *{{title}}* - {{artist}} em {{date}}.',
      releaseAlreadyExists: 'Este lançamento já existe: *{{title}}* em {{date}}.',
      releaseNotFound:   'Lançamento #{{id}} não encontrado.',
      releaseDeleted:    'Lançamento removido: *{{title}}* - {{artist}} ({{date}}).',
      releasesCleared:   '{{count}} lançamento(s) removido(s).',
      releasesClearNone: 'Nenhum lançamento encontrado para remover.',
      releasesMonthCleared: '{{count}} lançamento(s) removido(s) de {{month}}.',
      releasesMonthNone:    'Nenhum lançamento encontrado para {{month}}.',
      releaseMultipleFound: 'Vários lançamentos encontrados com esse título. Use o ID:\n{{list}}',
      artistAdded:       'Artista adicionado: *{{name}}* - {{count}} lançamentos.',
      artistUpdated:     'Artista atualizado: *{{name}}* - {{count}} lançamentos.',
      artistNotFound:    'Artista não encontrado: {{name}}.',
      artistDeleted:     'Artista removido: *{{name}}*.',
      langAlready:    'Este grupo já está em *Português (BR)*.',
      langNoPermission: 'Apenas donos e administradores do bot podem alterar o idioma do grupo.',
      groupOn:        `Bot ativado neste grupo. Digite ${env.BOT_PREFIX}menu para ver os comandos.`,
      groupOnAlready: 'O bot já está ativo neste grupo.',
      groupOff:       'Bot desativado neste grupo.',
      groupOffAlready:'O bot já está inativo neste grupo.',
      welcomeOn:           'Mensagens de boas-vindas *ativadas* para este grupo.',
      welcomeOff:          'Mensagens de boas-vindas *desativadas* para este grupo.',
      welcomeOnAlready:    'As mensagens de boas-vindas já estão ativadas.',
      welcomeOffAlready:   'As mensagens de boas-vindas já estão desativadas.',
      welcomeNoPermission: 'Apenas admins do bot podem alterar essa configuração.',
      welcomeMsg:     'Bem-vindo(a), @{{mention}}! 👋 Que bom ter você aqui.',
    },
    labelrules:
      `*Ruz Records - Regras do Contrato*\n\n` +
      `*1. Gêneros aceitos*\n` +
      `Phonk, Brazilian Phonk, Funk brasileiro (cena digital), Hardstyle/Hardtekk.\n` +
      `_Não aceitos: Funk convencional (150BPM clássico, Mandelao, Consciente)._\n\n` +
      `*2. Direitos*\n` +
      `Acordo por faixa - nao exclusivo. Você permanece livre para lançar com outras gravadoras.\n\n` +
      `*3. Audio*\n` +
      `Somente WAV 24-bit. Min. 2 versões de velocidade alternativas.\n` +
      `_Ordem: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up._\n\n` +
      `*4. Royalties*\n` +
      `Divisão 50/50 após custos recuperáveis.\n` +
      `_Recuperável = investimento da gravadora. Nunca uma dívida pessoal do artista._\n\n` +
      `*5. Prazos*\n` +
      `Lançamento principal (com pre-save): 20-30 dias.\n` +
      `Lançamento rápido: 10 dias.\n\n` +
      `*6. Atividade*\n` +
      `Máximo 3 meses entre lançamentos para manter o suporte completo da gravadora.\n\n` +
      `_Regras completas no nosso Discord: #label-rules_`,
  },
}