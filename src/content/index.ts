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
      `*Ruz Records - Community Rules*\n` +
      `_These rules apply to all members, without exception._\n\n` +
      `*Respect is non-negotiable*\n` +
      `Treat every member with respect. Harassment, hate speech, and discrimination of any kind will not be tolerated.\n\n` +
      `*No malicious content*\n` +
      `Sharing links or files containing viruses, malware, or scam material results in an immediate and permanent ban.\n\n` +
      `*Keep channels clean*\n` +
      `Post content in the correct channel. An organized server benefits everyone.\n\n` +
      `*Constructive collaboration only*\n` +
      `Feedback must be professional and respectful. We are here to build - not to tear down.\n\n` +
      `_Need help? Tag a @Moderator or reach out directly to the @Founder for urgent matters._`,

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
      `*New Release - Ruz Records*\n\n`
      + `*{{title}}*\n`
      + `{{artist}}\n\n`
      + `Out now on all streaming platforms!\n`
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
      + `*Prestige Levels & Roles*\n`
      + `Lv. 1   - @Apprentice Member\n`
      + `Lv. 10  - @Aspirant Member\n`
      + `Lv. 20  - @Rare Member\n`
      + `Lv. 30  - @Epic Member\n`
      + `Lv. 40  - @PRO Member\n`
      + `Lv. 50  - @Elite Member\n`
      + `Lv. 60  - @Mythic Member\n`
      + `Lv. 70  - @Ascended Member\n`
      + `Lv. 85  - @Legendary Member\n`
      + `Lv. 100 - @Eternal Member\n\n`
      + `*Booster Bonus XP*\n`
      + `@Booster: +5% XP | @Double Booster: +10% XP\n\n`
      + `_Check your progress with ${env.BOT_PREFIX}rank and the server leaderboard with ${env.BOT_PREFIX}leaderboard on our Discord._`,

    roles:
      `*Ruz Records & PhonkList - Official Roles*\n\n`
      + `*Management Roles*\n`
      + `@Founder - Official creator of the label and chief administrator of the server.\n`
      + `@Head Ops - Head of Operations. Responsible for overseeing label operations.\n`
      + `@Head A&R - Manages and provides support to the A&R team and assists in strategic management.\n`
      + `@A&R - Recruit new talent for the label and manage the label's careers.\n`
      + `@Moderator - Moderates the server, enforces rules, and supports the community.\n\n`
      + `*Artist Roles (by songs released)*\n`
      + `@Hitmarker - Rising artists with at least one viral song in the month.\n`
      + `@Eternal Artist - 100 songs. Reward: TBA\n`
      + `@Legendary Artist - 70 songs. Reward: TBA\n`
      + `@Mythic Artist - 50 songs. Reward: A gift delivered to your home.\n`
      + `@Ascended Artist - 35 songs. Reward: TBA\n`
      + `@Heroic Artist - 20 songs. Reward: Choose one track for a Ruz Challenge (exclusive TikTok campaign with 100+ editors).\n`
      + `@Epic Artist - 10 songs. Reward: Free and exclusive SUNO access from Ruz Records.\n`
      + `@Rare Artist - 5 songs. Reward: 1 month of Discord Nitro.\n`
      + `@Uncommon Artist - 1 song. Reward: Official artist verification badge across all platforms.\n`
      + `@Common Artist - No releases yet.\n\n`
      + `*Community & Support*\n`
      + `@Double Booster - Boosted the server twice.\n`
      + `@Booster - Boosted the server once.\n`
      + `@PRO Editor - Label's exclusive Video Editors & Designers.\n`
      + `@Promo Editor - Label's Promo Editors.\n`
      + `@Exclusive Fan - Label's exclusive fans.`,

    promoMessages: {
      spotify_playlist:
        `*Ruz Records - Official Playlist*\n\n`
        + `All our artists, all our releases - in one place.\n`
        + `Follow the playlist and stay up to date with every drop!\n\n`
        + `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `*Ruz Records on Spotify*\n\n`
        + `Follow our official label profile and discover every release from our roster.\n\n`
        + `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `*Ruz Records on YouTube*\n\n`
        + `Subscribe to our channel! Exclusive content, music videos, and behind-the-scenes from the label.\n\n`
        + `https://www.youtube.com/@RuzRec`,
      instagram:
        `*Ruz Records on Instagram*\n\n`
        + `Follow @ruzrecords for the latest news, release announcements, and exclusive moments!\n\n`
        + `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `*Ruz Records on TikTok*\n\n`
        + `Follow us! Trending sounds, new releases, and exclusive clips from the Ruz Records universe.\n\n`
        + `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `*PhonkList - Official Promoter*\n\n`
        + `Subscribe to PhonkList on YouTube - the biggest Phonk & Brazilian Phonk promoter,\n`
        + `operating in full synergy with Ruz Records.\n\n`
        + `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `*PhonkList on TikTok*\n\n`
        + `Follow PhonkList - the official Ruz Records promoter on the platform where Phonk lives.\n\n`
        + `https://www.tiktok.com/@phonklist_`,
      telegram:
        `*Ruz Records on Telegram*\n\n`
        + `Join our Telegram channel for global updates, announcements, and direct contact with the label.\n\n`
        + `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Commands*\n\n`
      + `*Public Commands*\n`
      + `*${env.BOT_PREFIX}menu* - Quick command list. Add _us_, _es_ or _br_ to change the group language.\n`
      + `*${env.BOT_PREFIX}about* - About Ruz Records: who we are and what we do.\n`
      + `*${env.BOT_PREFIX}rules* - Community rules for this group.\n`
      + `*${env.BOT_PREFIX}labelrules* - Label contract rules: genres, royalties, deadlines.\n`
      + `*${env.BOT_PREFIX}links* - Official social media and links.\n`
      + `*${env.BOT_PREFIX}playlist* - Official Spotify playlist.\n`
      + `*${env.BOT_PREFIX}ping* - Check if the bot is online.\n\n`
      + `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `*Admin Commands*\n`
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
      welcomeMsg:     'Welcome, @{{mention}}! Glad to have you here.',
    },
    labelrules:
      `*Ruz Records - Label Rules & Guidelines*\n` +
      `_Reading and complying with all rules is MANDATORY to release with us._\n\n` +
      `*1. Accepted Genres*\n` +
      `Phonk & Brazilian Phonk (all subgenres: Drift, Aggressive, Chill, etc.), Brazilian Funk digital scene (Automotivo, Assombrado, Slide, Ritmada, Dark Funk, Chill Funk, Bounce Funk, Yuzak/JMilton styles), Hardstyle & Hardtekk.\n` +
      `! NOT accepted: conventional Funk (150BPM classic, Mandelão, Consciente).\n\n` +
      `*2. Master Rights*\n` +
      `Per-track agreement - not an exclusive artist contract. You remain free to release with other labels. Formalized via Artist Clearance or direct authorization through our distributor.\n\n` +
      `*3. Technical Requirements*\n` +
      `- WAV 24-bit mandatory for all audio files.\n` +
      `- Minimum 2 alternative speed versions (BPM steps of 10-20).\n` +
      `- Tracklist order: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up.\n` +
      `- Keep your Stems - the label may request them for remixes or marketing.\n\n` +
      `*4 & 5. Royalty Split & Recoupable Costs*\n` +
      `50% Label / 50% Artist after recoupable cost. Covers: distribution, taxes, Cover Art, visualizers, PhonkList promotion, Content ID, and all marketing.\n` +
      `DistroKid (regressive by Slot): Level 1: $150 | Level 2: $115 | Level 3: $80 | Level 4: $50 USD.\n` +
      `SoundOn: fixed $50 USD per release.\n\n` +
      `*6. Split Mechanics*\n` +
      `- Recoupable cost applies ONLY to the main track.\n` +
      `- Alternative versions (Slowed, Sped Up, etc.) generate your 50% immediately - no cost attached.\n` +
      `- If a track doesn't cover costs: Ruz Records absorbs the loss. No debt for the artist.\n` +
      `- After full cost recovery: 50/50 applies to the main track automatically.\n\n` +
      `*7. Deadlines & Marketing*\n` +
      `- Main release (with pre-save & pitching): deliver 20-30 days in advance.\n` +
      `- Quick release (no pre-save): minimum 10 days in advance.\n` +
      `- Cover Art produced by the label. Via SoundOn: no third-party copyrights (anime, logos, movies).\n` +
      `- We expect at least 5 posts/reels (Instagram/TikTok) during the release window.\n\n` +
      `*8. Payment Requirements*\n` +
      `DistroKid: active account required for automatic splits. Without one: $10 USD/year platform fee deducted from your royalties.\n\n` +
      `*9. Warranties & Samples*\n` +
      `You guarantee all samples are legally cleared. Copyright strikes or legal disputes from unauthorized samples are your full responsibility. The label may withhold royalties until resolved.\n\n` +
      `*10. Artist Activity*\n` +
      `Maximum 3 months between releases to maintain full label support, marketing priority, and editorial pitching.\n\n` +
      `*11. Payment Timeline*\n` +
      `DSPs take 60-90 days to process streams. Payments begin after the recoupable cost is recovered. Both DistroKid and SoundOn handle splits automatically once funds clear.\n\n` +
      `*12. YouTube Content ID & Whitelist*\n` +
      `SoundOn: Content ID enabled by default. DistroKid: enabled manually after strong performance. If you receive a claim on your own YouTube channel for your track - send your channel link and we'll whitelist it for free.`,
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
      `*Ruz Records - Reglas de la Comunidad*\n` +
      `_Estas reglas aplican a todos los miembros, sin excepción._\n\n` +
      `*El respeto es innegociable*\n` +
      `Trata a cada miembro con respeto. El acoso, el discurso de odio y la discriminación de cualquier tipo no serán tolerados.\n\n` +
      `*Sin contenido malicioso*\n` +
      `Compartir links o archivos con virus, malware o estafas resulta en una prohibición inmediata y permanente.\n\n` +
      `*Mantén los canales limpios*\n` +
      `Publica el contenido en el canal correcto. Un servidor organizado beneficia a todos.\n\n` +
      `*Colaboración constructiva únicamente*\n` +
      `Los comentarios deben ser profesionales y respetuosos. Estamos aquí para construir - no para destruir.\n\n` +
      `_¿Necesitas ayuda? Menciona a un @Moderator o contacta directamente al @Founder para asuntos urgentes._`,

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
      `*Nuevo Lanzamiento - Ruz Records*\n\n`
      + `*{{title}}*\n`
      + `{{artist}}\n\n`
      + `¡Ya disponible en todas las plataformas!\n`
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
      + `*Niveles y Cargos de Prestigio*\n`
      + `Nv. 1   - @Apprentice Member\n`
      + `Nv. 10  - @Aspirant Member\n`
      + `Nv. 20  - @Rare Member\n`
      + `Nv. 30  - @Epic Member\n`
      + `Nv. 40  - @PRO Member\n`
      + `Nv. 50  - @Elite Member\n`
      + `Nv. 60  - @Mythic Member\n`
      + `Nv. 70  - @Ascended Member\n`
      + `Nv. 85  - @Legendary Member\n`
      + `Nv. 100 - @Eternal Member\n\n`
      + `*Bonus XP por Boost*\n`
      + `@Booster: +5% XP | @Double Booster: +10% XP\n\n`
      + `_Consulta tu progreso con ${env.BOT_PREFIX}rank y el ranking del servidor con ${env.BOT_PREFIX}leaderboard en nuestro Discord._`,

    roles:
      `*Ruz Records & PhonkList - Roles Oficiales*\n\n`
      + `*Roles de Gestión*\n`
      + `@Founder - Creador oficial del sello y administrador principal del servidor.\n`
      + `@Head Ops - Head of Operations. Responsable de supervisar las operaciones del sello.\n`
      + `@Head A&R - Gestiona y apoya al equipo A&R y asiste en la gestión estratégica del sello.\n`
      + `@A&R - Recluta nuevos talentos para el sello y gestiona las carreras de los artistas.\n`
      + `@Moderator - Modera el servidor, aplica las reglas y apoya a la comunidad.\n\n`
      + `*Roles de Artista (por canciones lanzadas)*\n`
      + `@Hitmarker - Artistas en ascenso con al menos una canción viral en el mes.\n`
      + `@Eternal Artist - 100 canciones. Premio: TBA\n`
      + `@Legendary Artist - 70 canciones. Premio: TBA\n`
      + `@Mythic Artist - 50 canciones. Premio: Un regalo entregado en tu domicilio.\n`
      + `@Ascended Artist - 35 canciones. Premio: TBA\n`
      + `@Heroic Artist - 20 canciones. Premio: Elige una pista para un Ruz Challenge (campaña exclusiva en TikTok con más de 100 editores).\n`
      + `@Epic Artist - 10 canciones. Premio: Acceso gratuito y exclusivo a SUNO de parte de Ruz Records.\n`
      + `@Rare Artist - 5 canciones. Premio: 1 mes de Discord Nitro.\n`
      + `@Uncommon Artist - 1 canción. Premio: Insignia oficial de verificación de artista en todas las plataformas.\n`
      + `@Common Artist - Sin lanzamientos aún.\n\n`
      + `*Comunidad y Soporte*\n`
      + `@Double Booster - Boosteo el servidor dos veces.\n`
      + `@Booster - Boosteo el servidor una vez.\n`
      + `@PRO Editor - Editores de Video y Diseñadores exclusivos del sello.\n`
      + `@Promo Editor - Editores de Promo del sello.\n`
      + `@Exclusive Fan - Fans exclusivos del sello.`,

    promoMessages: {
      spotify_playlist:
        `*Ruz Records - Playlist Oficial*\n\n`
        + `Todos nuestros artistas, todos nuestros lanzamientos - en un solo lugar.\n`
        + `¡Sigue la playlist y no te pierdas ningún estreno!\n\n`
        + `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `*Ruz Records en Spotify*\n\n`
        + `Sigue el perfil oficial de nuestro sello y descubre todos los lanzamientos de nuestros artistas.\n\n`
        + `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `*Ruz Records en YouTube*\n\n`
        + `¡Suscríbete! Contenido exclusivo, videoclips y detrás de cámaras del sello.\n\n`
        + `https://www.youtube.com/@RuzRec`,
      instagram:
        `*Ruz Records en Instagram*\n\n`
        + `¡Sigue @ruzrecords para las últimas noticias, anuncios de lanzamientos y momentos exclusivos!\n\n`
        + `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `*Ruz Records en TikTok*\n\n`
        + `¡Síguenos! Sonidos en tendencia, nuevos lanzamientos y clips exclusivos del universo Ruz Records.\n\n`
        + `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `*PhonkList - Promotora Oficial*\n\n`
        + `¡Suscríbete a PhonkList en YouTube - el mayor promotor de Phonk & Brazilian Phonk,\n`
        + `operando en total sinergia con Ruz Records!\n\n`
        + `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `*PhonkList en TikTok*\n\n`
        + `¡Sigue a PhonkList - la promotora oficial de Ruz Records en la plataforma donde vive el Phonk!\n\n`
        + `https://www.tiktok.com/@phonklist_`,
      telegram:
        `*Ruz Records en Telegram*\n\n`
        + `Únete a nuestro canal para actualizaciones globales, anuncios y contacto directo con el sello.\n\n`
        + `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Comandos*\n\n`
      + `*Comandos Públicos*\n`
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
      `*Comandos Admin*\n`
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
      welcomeMsg:     'Bienvenido/a, @{{mention}}! Nos alegra tenerte aquí.',
    },
    labelrules:
      `*Ruz Records - Reglas y Directrices del Contrato*\n` +
      `_Leer y cumplir todas las reglas es OBLIGATORIO para lanzar con nosotros._\n\n` +
      `*1. Géneros Aceptados*\n` +
      `Phonk & Brazilian Phonk (todos los subgéneros: Drift, Aggressive, Chill, etc.), Funk brasileño digital (Automotivo, Assombrado, Slide, Ritmada, Dark Funk, Chill Funk, Bounce Funk, estilos Yuzak/JMilton), Hardstyle & Hardtekk.\n` +
      `! NO aceptados: Funk convencional (150BPM clásico, Mandelão, Consciente).\n\n` +
      `*2. Derechos de Master*\n` +
      `Acuerdo por pista - no es un contrato de exclusividad de artista. Sigues siendo libre de lanzar con otros sellos. Se formaliza mediante Artist Clearance o autorización directa a través de nuestra distribuidora.\n\n` +
      `*3. Requisitos Técnicos*\n` +
      `- WAV 24-bit obligatorio para todos los archivos de audio.\n` +
      `- Mínimo 2 versiones alternativas de velocidad (incrementos de 10-20 BPM).\n` +
      `- Orden de la tracklist: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up.\n` +
      `- Guarda tus Stems - el sello puede solicitarlos para remixes o marketing.\n\n` +
      `*4 & 5. Regalías y Costos Recuperables*\n` +
      `50% Sello / 50% Artista tras el costo recuperable. Cubre: distribución, impuestos, Cover Art, visualizers, PhonkList, Content ID y todo el marketing.\n` +
      `DistroKid (regresivo por Slot): Nivel 1: $150 | Nivel 2: $115 | Nivel 3: $80 | Nivel 4: $50 USD.\n` +
      `SoundOn: $50 USD fijo por lanzamiento.\n\n` +
      `*6. Dinámica de División*\n` +
      `- El costo recuperable aplica SOLO a la pista principal.\n` +
      `- Las versiones alternativas (Slowed, Sped Up, etc.) generan tu 50% de inmediato - sin costo asociado.\n` +
      `- Si la pista no cubre los costos: Ruz Records absorbe la pérdida. Sin deuda para el artista.\n` +
      `- Tras la recuperación total de costos: 50/50 se aplica automáticamente en la pista principal.\n\n` +
      `*7. Plazos y Marketing*\n` +
      `- Lanzamiento principal (con pre-save y pitching): entregar con 20-30 días de anticipación.\n` +
      `- Lanzamiento rápido (sin pre-save): mínimo 10 días de anticipación.\n` +
      `- Cover Art producida por el sello. Via SoundOn: sin derechos de terceros (anime, logos, películas).\n` +
      `- Esperamos al menos 5 posts/reels (Instagram/TikTok) durante el período de lanzamiento.\n\n` +
      `*8. Requisitos de Pago*\n` +
      `DistroKid: se requiere cuenta activa para splits automáticos. Sin cuenta: $10 USD/año deducidos de tus regalías.\n\n` +
      `*9. Garantías y Samples*\n` +
      `Garantizas que todos los samples están legalmente autorizados. Copyright strikes o disputas legales por samples no autorizados son tu total responsabilidad. El sello puede retener regalías hasta resolver.\n\n` +
      `*10. Actividad del Artista*\n` +
      `Máximo 3 meses entre lanzamientos para mantener el soporte completo del sello, prioridad en marketing y pitching editorial.\n\n` +
      `*11. Calendario de Pagos*\n` +
      `Las plataformas tardan 60-90 días en procesar streams. Los pagos inician tras recuperar el costo recuperable. DistroKid y SoundOn gestionan los splits automáticamente al liberar los fondos.\n\n` +
      `*12. YouTube Content ID & Whitelist*\n` +
      `SoundOn: Content ID activado por defecto. DistroKid: activado manualmente tras buen desempeño. Si recibes un claim en tu canal de YouTube por tu propia canción - envía el link de tu canal y lo liberaremos gratis.`,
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
      `*Ruz Records - Regras da Comunidade*\n` +
      `_Estas regras se aplicam a todos os membros, sem exceção._\n\n` +
      `*Respeito é inegociável*\n` +
      `Trate cada membro com respeito. Assédio, discurso de ódio e discriminação de qualquer tipo não serão tolerados.\n\n` +
      `*Sem conteúdo malicioso*\n` +
      `Compartilhar links ou arquivos com vírus, malware ou golpes resulta em banimento imediato e permanente.\n\n` +
      `*Mantenha os canais limpos*\n` +
      `Poste o conteúdo no canal correto. Um servidor organizado beneficia a todos.\n\n` +
      `*Colaboração construtiva apenas*\n` +
      `O feedback deve ser profissional e respeitoso. Estamos aqui para construir - não para destruir.\n\n` +
      `_Precisa de ajuda? Marque um @Moderator ou fale diretamente com o @Founder para assuntos urgentes._`,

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
      `*Novo Lançamento - Ruz Records*\n\n`
      + `*{{title}}*\n`
      + `{{artist}}\n\n`
      + `Disponível agora em todas as plataformas!\n`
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
      + `*Níveis e Cargos de Prestígio*\n`
      + `Nv. 1   - @Apprentice Member\n`
      + `Nv. 10  - @Aspirant Member\n`
      + `Nv. 20  - @Rare Member\n`
      + `Nv. 30  - @Epic Member\n`
      + `Nv. 40  - @PRO Member\n`
      + `Nv. 50  - @Elite Member\n`
      + `Nv. 60  - @Mythic Member\n`
      + `Nv. 70  - @Ascended Member\n`
      + `Nv. 85  - @Legendary Member\n`
      + `Nv. 100 - @Eternal Member\n\n`
      + `*Bônus de XP por Boost*\n`
      + `@Booster: +5% XP | @Double Booster: +10% XP\n\n`
      + `_Veja seu progresso com ${env.BOT_PREFIX}rank e o ranking do servidor com ${env.BOT_PREFIX}leaderboard no nosso Discord._`,

    roles:
      `*Ruz Records & PhonkList - Cargos Oficiais*\n\n`
      + `*Cargos de Gestão*\n`
      + `@Founder - Criador oficial da gravadora e administrador chefe do servidor.\n`
      + `@Head Ops - Head of Operations. Responsável por supervisionar as operações do selo.\n`
      + `@Head A&R - Gerencia e apoia a equipe A&R e auxilia na gestão estratégica do selo.\n`
      + `@A&R - Recruta novos talentos para a gravadora e gerencia as carreiras dos artistas.\n`
      + `@Moderator - Modera o servidor, aplica as regras e apoia a comunidade.\n\n`
      + `*Cargos de Artista (por músicas lançadas)*\n`
      + `@Hitmarker - Artistas em ascensão com ao menos uma música viral no mês.\n`
      + `@Eternal Artist - 100 músicas. Recompensa: TBA\n`
      + `@Legendary Artist - 70 músicas. Recompensa: TBA\n`
      + `@Mythic Artist - 50 músicas. Recompensa: Um presente entregue na sua casa.\n`
      + `@Ascended Artist - 35 músicas. Recompensa: TBA\n`
      + `@Heroic Artist - 20 músicas. Recompensa: Escolha uma faixa para um Ruz Challenge (campanha exclusiva no TikTok com mais de 100 editores aprovados pelo selo).\n`
      + `@Epic Artist - 10 músicas. Recompensa: Acesso gratuito e exclusivo ao SUNO da parte da Ruz Records.\n`
      + `@Rare Artist - 5 músicas. Recompensa: 1 mês de Discord Nitro.\n`
      + `@Uncommon Artist - 1 música. Recompensa: Verificação oficial de artista em todas as plataformas.\n`
      + `@Common Artist - Sem lançamentos ainda.\n\n`
      + `*Comunidade e Suporte*\n`
      + `@Double Booster - Deu boost no servidor duas vezes.\n`
      + `@Booster - Deu boost no servidor uma vez.\n`
      + `@PRO Editor - Editores de Vídeo e Designers exclusivos do selo.\n`
      + `@Promo Editor - Editores de Promo do selo.\n`
      + `@Exclusive Fan - Fãs exclusivos do selo.`,

    promoMessages: {
      spotify_playlist:
        `*Ruz Records - Playlist Oficial*\n\n`
        + `Todos os nossos artistas, todos os nossos lançamentos - em um só lugar.\n`
        + `Segue a playlist e fica por dentro de cada drop!\n\n`
        + `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `*Ruz Records no Spotify*\n\n`
        + `Segue o perfil oficial da nossa gravadora e descobre todos os lançamentos do nosso casting.\n\n`
        + `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `*Ruz Records no YouTube*\n\n`
        + `Se inscreve! Conteúdo exclusivo, clipes e bastidores da gravadora.\n\n`
        + `https://www.youtube.com/@RuzRec`,
      instagram:
        `*Ruz Records no Instagram*\n\n`
        + `Segue @ruzrecords para as últimas novidades, anúncios de lançamentos e momentos exclusivos!\n\n`
        + `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `*Ruz Records no TikTok*\n\n`
        + `Segue a gente! Trends, lançamentos e clipes exclusivos do universo Ruz Records.\n\n`
        + `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `*PhonkList - Divulgadora Oficial*\n\n`
        + `Se inscreve na PhonkList no YouTube - a maior divulgadora de Phonk & Brazilian Phonk,\n`
        + `operando em total sinergia com a Ruz Records!\n\n`
        + `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `*PhonkList no TikTok*\n\n`
        + `Segue a PhonkList - a divulgadora oficial da Ruz Records na plataforma onde o Phonk vive!\n\n`
        + `https://www.tiktok.com/@phonklist_`,
      telegram:
        `*Ruz Records no Telegram*\n\n`
        + `Entra no nosso canal para novidades globais, comunicados e contato direto com a gravadora.\n\n`
        + `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Comandos*\n\n`
      + `*Comandos Públicos*\n`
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
      `*Comandos Admin*\n`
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
      welcomeMsg:     'Bem-vindo(a), @{{mention}}! Que bom ter você aqui.',
    },
    labelrules:
      `*Ruz Records - Regras e Diretrizes do Contrato*\n` +
      `_Ler e cumprir todas as regras é OBRIGATÓRIO para lançar com a gente._\n\n` +
      `*1. Gêneros Aceitos*\n` +
      `Phonk & Brazilian Phonk (todos os subgêneros: Drift, Aggressive, Chill, etc.), Funk brasileiro digital (Automotivo, Assombrado, Slide, Ritmada, Dark Funk, Chill Funk, Bounce Funk, estilo Yuzak/JMilton), Hardstyle & Hardtekk.\n` +
      `! NÃO aceitos: Funk convencional (150BPM clássico, Mandelão clássico, Consciente).\n\n` +
      `*2. Direitos da Master*\n` +
      `Acordo por faixa - não é contrato de exclusividade de artista. Você continua livre para lançar com outras gravadoras. Formalizado via Artist Clearance ou autorização direta pela nossa distribuidora.\n\n` +
      `*3. Requisitos Técnicos*\n` +
      `- WAV 24-bit obrigatório para todos os arquivos de áudio.\n` +
      `- Mínimo 2 versões alternativas de velocidade (variações de 10-20 BPM).\n` +
      `- Ordem obrigatória da tracklist: Original > Slowed > Super Slowed > Ultra Slowed > Sped Up.\n` +
      `- Guarde suas Stems - a gravadora pode solicitá-las para remix ou campanhas de marketing.\n\n` +
      `*4 & 5. Divisão de Royalties e Custos Recuperáveis*\n` +
      `50% Gravadora / 50% Artista após o custo recuperável. Cobre: distribuição, impostos, Cover Art, visualizers, PhonkList, Content ID e todo o marketing.\n` +
      `DistroKid (regressivo por Slot): Nível 1: $150 | Nível 2: $115 | Nível 3: $80 | Nível 4: $50 USD.\n` +
      `SoundOn: $50 USD fixo por lançamento.\n\n` +
      `*6. Dinâmica de Divisão*\n` +
      `- O custo recuperável se aplica EXCLUSIVAMENTE à faixa principal.\n` +
      `- Versões alternativas (Slowed, Sped Up, etc.) geram seus 50% imediatamente - sem custo atrelado.\n` +
      `- Se a faixa não cobrir os custos: a Ruz Records absorve o prejuízo. Sem dívida para o artista.\n` +
      `- Após recuperação total dos custos: 50/50 se aplica automaticamente na faixa principal.\n\n` +
      `*7. Prazos e Marketing*\n` +
      `- Lançamento principal (com pre-save e pitching): entregar com 20-30 dias de antecedência.\n` +
      `- Lançamento rápido (sem pre-save): mínimo 10 dias de antecedência.\n` +
      `- Cover Art produzida pela gravadora. Via SoundOn: proibido imagens com direitos de terceiros (anime, logos, filmes).\n` +
      `- Esperamos no mínimo 5 posts/reels no feed (Instagram/TikTok) durante o período de lançamento.\n\n` +
      `*8. Requisitos de Pagamento*\n` +
      `DistroKid: conta ativa necessária para split automático. Sem conta: $10 USD/ano descontados dos seus royalties.\n\n` +
      `*9. Garantias e Samples*\n` +
      `Você garante que todos os samples estão legalmente liberados. Strikes, takedowns ou processos por uso indevido são sua total responsabilidade. A gravadora pode reter royalties até a resolução.\n\n` +
      `*10. Atividade do Artista*\n` +
      `Máximo 3 meses entre lançamentos para manter suporte completo do selo, prioridade em marketing e pitching editorial.\n\n` +
      `*11. Calendário de Pagamentos*\n` +
      `Plataformas levam 60-90 dias para processar streams. Pagamentos iniciam após recuperação do custo recuperável. DistroKid e SoundOn gerenciam os splits automaticamente ao liberar os fundos.\n\n` +
      `*12. YouTube Content ID e Whitelist*\n` +
      `SoundOn: Content ID ativado por padrão no lançamento. DistroKid: ativado manualmente após bom desempenho. Se você receber um claim no seu canal por causa da sua própria música - manda o link do canal pra gente e a gente remove de graça.`,
  },
}
