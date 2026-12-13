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

export const CONTENT: Record<
  Lang,
  {
    menu: string
    adminMenu: string
    ownerMenu: string
    menuAdminHint: string
    menuOwnerHint: string
    adminOwnerHint: string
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
      aiStatus: string
      aiOn: string
      aiOnAlready: string
      aiOff: string
      aiOffAlready: string
      aiNoApiKey: string
      aiSaiActive: string
      aiSaiInactive: string
      aiSaiUnavailable: string
      aiRateLimited: string
      aiError: string
      openSaiOn: string
      openSaiOnNoAccount: string
      openSaiAlready: string
      closeSaiOff: string
      closeSaiAlready: string
      autoSaiOn: string
      autoSaiAlready: string
      autoSaiOff: string
      autoSaiOffAlready: string
      autoSaiStatus: string
      autoSaiUsage: string
      aiChatBlocked: string
      aiCookieGroupBlocked: string
      aiAccountsEmpty: string
      aiAccountsEnvOnly: string
      aiAccountNotFound: string
      aiAccountSwitched: string
      aiAccountDeleted: string
      aiAccountSaved: string
      aiAccountSavedInvalid: string
      aiSessionsEmpty: string
      aiSessionReset: string
      aiSessionBlocked: string
      aiSessionUnblocked: string
      platformStatus: string
      platformOn: string
      platformOnAlready: string
      platformOff: string
      platformOffAlready: string
      platformNoPermission: string
      ownerOnly: string
      adminOnly: string
      banUsage: string
      banSuccess: string
      banBotNotAdmin: string
      banTargetNotFound: string
      banTargetIsAdmin: string
      banTargetIsBotOrOwner: string
      banSelf: string
      banWhatsAppOnly: string
      banGroupOnly: string
      banError: string
      ghostsUsage: string
      ghostsInvalidDays: string
      ghostsEnabled: string
      ghostsDisabled: string
      ghostsStatus: string
      ghostsScanResult: string
      ghostsCleanResult: string
      ghostsNoneFound: string
      ghostsWhatsAppOnly: string
      ghostsGroupOnly: string
      ghostsBotNotAdmin: string
      profanityWarning: string
      profanityPunished: string
      antiprofaneUsage: string
      antiprofaneEnabled: string
      antiprofaneDisabled: string
      antiprofaneStatus: string
      badwordsUsage: string
      badwordAdded: string
      badwordDeleted: string
      badwordsList: string
      badwordsListEmpty: string
      strikesStatus: string
      strikesCleared: string
    }
  }
> = {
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
      `*${env.BOT_PREFIX}releases* - Upcoming releases calendar\n` +
      `*${env.BOT_PREFIX}ranking* - Artist ranking\n` +
      `*${env.BOT_PREFIX}levels* - XP levels system\n` +
      `*${env.BOT_PREFIX}roles* - Roles & hierarchy\n` +
      `*${env.BOT_PREFIX}help* - Full command guide\n` +
      `*${env.BOT_PREFIX}ping* - Check if bot is online\n` +
      `*${env.BOT_PREFIX}sai* - Chat with Spectro AI`,

    adminMenu:
      `*Spectro Bot - Admin Menu*\n\n` +
      `*Chat Controls & Moderation*\n` +
      `*${env.BOT_PREFIX}group on/off* - Enable or disable the bot in this group\n` +
      `*${env.BOT_PREFIX}welcome on/off* - Enable or disable welcome messages\n` +
      `*${env.BOT_PREFIX}ban @user | phone* - Ban and remove participant from group\n` +
      `*${env.BOT_PREFIX}ghosts on 1d|7d|30d / scan / clean / status* - Inactive ghost member management (WhatsApp)\n` +
      `*${env.BOT_PREFIX}antiprofane on/off/status* - Anti-profanity moderation filter\n` +
      `*${env.BOT_PREFIX}badwords add/del/list* - Manage prohibited words list\n` +
      `*${env.BOT_PREFIX}strikes / clearstrikes @user* - View or clear user warnings\n` +
      `*${env.BOT_PREFIX}menu us/es/br* - Change default language for this group\n\n` +
      `*Promo & Marketing*\n` +
      `*${env.BOT_PREFIX}promo list* - List promo items and cycle status\n` +
      `*${env.BOT_PREFIX}promo toggle <id>* - Toggle a link in rotation\n` +
      `*${env.BOT_PREFIX}promo test* - Preview next official link\n\n` +
      `*Artists*\n` +
      `*${env.BOT_PREFIX}ranking* - View release ranking\n` +
      `*${env.BOT_PREFIX}addartist* Name | count - Add or update artist count\n` +
      `*${env.BOT_PREFIX}delartist* Name - Remove artist from ranking`,

    ownerMenu:
      `*Spectro Bot - Owner Menu*\n\n` +
      `*Global Platform Control*\n` +
      `*${env.BOT_PREFIX}whatsapp on/off/status* - Enable/disable bot across entire WhatsApp\n` +
      `*${env.BOT_PREFIX}discord on/off/status* - Enable/disable bot across entire Discord\n\n` +
      `*Official Releases Calendar*\n` +
      `*${env.BOT_PREFIX}releases calendar [channel]* - Set official Discord calendar channel\n` +
      `*${env.BOT_PREFIX}releases update <calendar>* - Update and publish canonical calendar\n` +
      `*${env.BOT_PREFIX}releases status* - View managed calendar status\n\n` +
      `*Artificial Intelligence*\n` +
      `*${env.BOT_PREFIX}ai on/off/status* - Manage Spectro AI globally\n` +
      `*${env.BOT_PREFIX}opensai* / *${env.BOT_PREFIX}closesai* - Open or close !sai for any chat (DMs and groups)\n` +
      `*${env.BOT_PREFIX}autossai on/off/status* - Reply automatically without prefix in DMs and mentions\n` +
      `*${env.BOT_PREFIX}ai accounts* / *${env.BOT_PREFIX}ai use <name>* - Switch Gemini account\n` +
      `*${env.BOT_PREFIX}ai sessions* / *reset* / *block* / *unblock* - Manage chat memories\n\n` +
      `*WhatsApp Outreach by DDD*\n` +
      `*${env.BOT_PREFIX}outreach <ddd> <message>* - Run random DDD outreach campaign\n` +
      `*${env.BOT_PREFIX}outreach status/count/mode/delay/ddds/stop* - Configure and monitor outreach\n\n` +
      `*Discord Content & Mentions*\n` +
      `*${env.BOT_PREFIX}contentsource list/set/sync/off* - Sync dynamic Discord messages\n` +
      `*${env.BOT_PREFIX}alias list/set/del/preview* - Map roles, channels, and user tags\n` +
      `*${env.BOT_PREFIX}groupid* - Show technical conversation and server IDs`,

    menuAdminHint:
      `_Admin detected: type *${env.BOT_PREFIX}admin* for moderation commands._`,

    menuOwnerHint:
      `_Owner detected: type *${env.BOT_PREFIX}admin* for moderation or *${env.BOT_PREFIX}owner* for owner commands._`,

    adminOwnerHint:
      `For owner commands (global platform & system), type *${env.BOT_PREFIX}owner*.`,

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
      `*New Release - Ruz Records*\n\n` +
      `*{{title}}*\n` +
      `{{artist}}\n\n` +
      `Out now on all streaming platforms!\n` +
      `_Search it, stream it, share it._`,

    releases: {
      header: '*Upcoming Releases - Ruz Records*',
      empty: 'No upcoming releases scheduled.',
    },

    ranking: {
      header: '*Artist Ranking - Ruz Records*',
      empty: 'No artists in the ranking yet.',
      singular: 'release',
      plural: 'releases',
    },

    levels:
      `*Ruz Records & PhonkList - XP Levels*\n\n` +
      `Earn XP by being active in our Discord voice channels.\n` +
      `You earn *6 XP per minute* while unmuted in a voice channel.\n\n` +
      `*Prestige Levels & Roles*\n` +
      `Lv. 1   - @Apprentice Member\n` +
      `Lv. 10  - @Aspirant Member\n` +
      `Lv. 20  - @Rare Member\n` +
      `Lv. 30  - @Epic Member\n` +
      `Lv. 40  - @PRO Member\n` +
      `Lv. 50  - @Elite Member\n` +
      `Lv. 60  - @Mythic Member\n` +
      `Lv. 70  - @Ascended Member\n` +
      `Lv. 85  - @Legendary Member\n` +
      `Lv. 100 - @Eternal Member\n\n` +
      `*Booster Bonus XP*\n` +
      `@Booster: +5% XP | @Double Booster: +10% XP\n\n` +
      `_Check your progress with ${env.BOT_PREFIX}rank and the server leaderboard with ${env.BOT_PREFIX}leaderboard on our Discord._`,

    roles:
      `*Ruz Records & PhonkList - Official Roles*\n\n` +
      `*Management Roles*\n` +
      `@Founder - Official creator of the label and chief administrator of the server.\n` +
      `@Head Ops - Head of Operations. Responsible for overseeing label operations.\n` +
      `@Head A&R - Manages and provides support to the A&R team and assists in strategic management.\n` +
      `@A&R - Recruit new talent for the label and manage the label's careers.\n` +
      `@Moderator - Moderates the server, enforces rules, and supports the community.\n\n` +
      `*Artist Roles (by songs released)*\n` +
      `@Hitmarker - Rising artists with at least one viral song in the month.\n` +
      `@Eternal Artist - 100 songs. Reward: TBA\n` +
      `@Legendary Artist - 70 songs. Reward: TBA\n` +
      `@Mythic Artist - 50 songs. Reward: A gift delivered to your home.\n` +
      `@Ascended Artist - 35 songs. Reward: TBA\n` +
      `@Heroic Artist - 20 songs. Reward: Choose one track for a Ruz Challenge (exclusive TikTok campaign with 100+ editors).\n` +
      `@Epic Artist - 10 songs. Reward: Free and exclusive SUNO access from Ruz Records.\n` +
      `@Rare Artist - 5 songs. Reward: 1 month of Discord Nitro.\n` +
      `@Uncommon Artist - 1 song. Reward: Official artist verification badge across all platforms.\n` +
      `@Common Artist - No releases yet.\n\n` +
      `*Community & Support*\n` +
      `@Double Booster - Boosted the server twice.\n` +
      `@Booster - Boosted the server once.\n` +
      `@PRO Editor - Label's exclusive Video Editors & Designers.\n` +
      `@Promo Editor - Label's Promo Editors.\n` +
      `@Exclusive Fan - Label's exclusive fans.`,

    promoMessages: {
      spotify_playlist:
        `*Ruz Records - Official Playlist*\n\n` +
        `All our artists, all our releases - in one place.\n` +
        `Follow the playlist and stay up to date with every drop!\n\n` +
        `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `*Ruz Records on Spotify*\n\n` +
        `Follow our official label profile and discover every release from our roster.\n\n` +
        `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `*Ruz Records on YouTube*\n\n` +
        `Subscribe to our channel for official releases, music videos, and label content.\n\n` +
        `https://www.youtube.com/@RuzRec`,
      instagram:
        `*Ruz Records on Instagram*\n\n` +
        `Follow @ruzrecords for the latest news, release announcements, and exclusive moments!\n\n` +
        `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `*Ruz Records on TikTok*\n\n` +
        `Follow us! Trending sounds, new releases, and exclusive clips from the Ruz Records universe.\n\n` +
        `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `*PhonkList - Official Promoter*\n\n` +
        `Subscribe to PhonkList on YouTube - the biggest Phonk & Brazilian Phonk promoter,\n` +
        `operating in full synergy with Ruz Records.\n\n` +
        `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `*PhonkList on TikTok*\n\n` +
        `Follow PhonkList - the official Ruz Records promoter on the platform where Phonk lives.\n\n` +
        `https://www.tiktok.com/@phonklist_`,
      telegram:
        `*Ruz Records on Telegram*\n\n` +
        `Join our Telegram channel for global updates, announcements, and direct contact with the label.\n\n` +
        `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Commands*\n\n` +
      `*Public Commands*\n` +
      `*${env.BOT_PREFIX}menu* - Quick command list. Add _us_, _es_ or _br_ to change the group language.\n` +
      `*${env.BOT_PREFIX}about* - About Ruz Records: who we are and what we do.\n` +
      `*${env.BOT_PREFIX}rules* - Community rules for this group.\n` +
      `*${env.BOT_PREFIX}labelrules* - Label contract rules: genres, royalties, deadlines.\n` +
      `*${env.BOT_PREFIX}links* - Official social media and links.\n` +
      `*${env.BOT_PREFIX}playlist* - Official Spotify playlist.\n` +
      `*${env.BOT_PREFIX}ping* - Check if the bot is online.\n` +
      `*${env.BOT_PREFIX}sai* - Chat with Spectro AI (when enabled).\n\n` +
      `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `*Admin Commands*\n` +
      `*${env.BOT_PREFIX}group on/off* - Activate or deactivate the bot in this group.\n` +
      `*${env.BOT_PREFIX}welcome on/off* - Enable or disable welcome messages for new members.\n` +
      `*${env.BOT_PREFIX}menu us/es/br* - Change the group language.\n` +
      `*${env.BOT_PREFIX}releases calendar* - Set the official Discord calendar channel (owner, Discord).\n` +
      `*${env.BOT_PREFIX}releases update* - Replace the official calendar from WhatsApp or Discord (owner).\n` +
      `*${env.BOT_PREFIX}addartist* Name | count - Add/update artist in ranking.\n` +
      `*${env.BOT_PREFIX}delartist* Name - Remove artist from ranking.\n` +
      `*${env.BOT_PREFIX}ai on/off/status* - Manage Spectro AI.`,

    feedback: {
      langSet: 'Language set to *English (US)*.',
      releaseAdded:
        'Release added (ID: #{{id}}): *{{title}}* - {{artist}} on {{date}}.',
      releaseAlreadyExists:
        'This release already exists: *{{title}}* on {{date}}.',
      releaseNotFound: 'Release #{{id}} not found.',
      releaseDeleted: 'Release deleted: *{{title}}* - {{artist}} ({{date}}).',
      releasesCleared: '{{count}} release(s) cleared.',
      releasesClearNone: 'No releases found to clear.',
      releasesMonthCleared: '{{count}} release(s) cleared for {{month}}.',
      releasesMonthNone: 'No releases found for {{month}}.',
      releaseMultipleFound:
        'Multiple releases found for that title. Use the ID:\n{{list}}',
      artistAdded: 'Artist added: *{{name}}* - {{count}} releases.',
      artistUpdated: 'Artist updated: *{{name}}* - {{count}} releases.',
      artistNotFound: 'Artist not found: {{name}}.',
      artistDeleted: 'Artist removed: *{{name}}*.',
      langAlready: 'This group is already set to *English (US)*.',
      langNoPermission:
        'Only bot owners and admins can change the group language.',
      groupOn: `Bot activated in this group. Type ${env.BOT_PREFIX}menu to see available commands.`,
      groupOnAlready: 'Bot is already active in this group.',
      groupOff: 'Bot deactivated in this group.',
      groupOffAlready: 'Bot is already inactive in this group.',
      welcomeOn: 'Welcome messages *enabled* for this group.',
      welcomeOff: 'Welcome messages *disabled* for this group.',
      welcomeOnAlready: 'Welcome messages are already enabled.',
      welcomeOffAlready: 'Welcome messages are already disabled.',
      welcomeNoPermission: 'Only bot admins can change this setting.',
      welcomeMsg: 'Welcome, @{{mention}}! Glad to have you here.',
      aiStatus:
        '*Spectro AI - Status*\nState: {{state}}\nAPI: {{api}}',
      aiOn: 'Spectro AI *activated*. Members can chat with *{{prefix}}sai*.',
      aiOnAlready: 'Spectro AI is already activated.',
      aiOff: 'Spectro AI *deactivated*.',
      aiOffAlready: 'Spectro AI is already deactivated.',
      aiNoApiKey:
        'Cannot activate Spectro AI: no Gemini Web account is configured. Run `npm.cmd run gemini:login` on the host or set GEMINI_WEB_COOKIE_PSID.',
      aiSaiActive:
        'Spectro AI is online. Type *{{prefix}}sai* followed by your message.',
      aiSaiInactive:
        'Spectro AI is currently disabled. Ask a bot owner to activate it with *{{prefix}}ai on*.',
      aiSaiUnavailable:
        'Spectro AI is not available right now. Try again later.',
      aiRateLimited:
        'You are sending messages to Spectro AI too fast. Please wait a minute.',
      aiError:
        'Spectro AI could not respond right now. Please try again in a moment.',
      openSaiOn:
        'Open mode *enabled* for *{{prefix}}sai* using account *{{account}}*. Any DM or group can now chat with Spectro AI.',
      openSaiOnNoAccount:
        'Open mode *enabled* for *{{prefix}}sai*, but no Gemini account is configured yet. Run `npm.cmd run gemini:login` on the host.',
      openSaiAlready: 'Open mode for *sai* is already enabled.',
      closeSaiOff:
        'Open mode *disabled*. Spectro AI now responds only in authorized chats.',
      closeSaiAlready: 'Open mode for *sai* is already disabled.',
      autoSaiOn:
        'Auto mode *enabled* (*on*). Messages without prefix in DMs{{openHint}} (or @mentions in groups) now talk directly to Spectro AI. Send *{{prefix}}autossai off* at any time to stop.',
      autoSaiAlready: 'Auto mode is already *enabled* (*on*).',
      autoSaiOff:
        'Auto mode *disabled* (*off*). Spectro AI now requires *{{prefix}}sai* again.',
      autoSaiOffAlready: 'Auto mode is already *disabled* (*off*).',
      autoSaiStatus:
        'Auto mode (*{{prefix}}autossai*): *{{state}}* | Open mode (*{{prefix}}opensai*): *{{openState}}*.',
      autoSaiUsage:
        'Usage: *{{prefix}}autossai on*, *{{prefix}}autossai off*, or *{{prefix}}autossai status*.',
      aiChatBlocked:
        'Spectro AI is blocked for this conversation. Contact a Ruz Records admin.',
      aiCookieGroupBlocked:
        'For security, do not send Gemini cookies inside groups. Use `npm.cmd run gemini:login` on the PC or send it in a private DM.',
      aiAccountsEmpty:
        'No named Gemini accounts saved yet. Run `npm.cmd run gemini:login <name>` on the PC or use *{{prefix}}ai cookie <name> <__Secure-1PSID>* in DM.',
      aiAccountsEnvOnly:
        'Using fallback account from .env (GEMINI_WEB_COOKIE_PSID). Run `npm.cmd run gemini:login <name>` to save named accounts.',
      aiAccountNotFound: 'Account *{{name}}* was not found.',
      aiAccountSwitched: 'Active Gemini account switched to *{{name}}*.',
      aiAccountDeleted: 'Gemini account *{{name}}* removed.',
      aiAccountSaved:
        'Account *{{name}}* saved, validated, and set as active.',
      aiAccountSavedInvalid:
        'Account *{{name}}* was saved, but Gemini Web rejected the session cookies. Please check them.',
      aiSessionsEmpty: 'No Spectro AI chat sessions recorded yet.',
      aiSessionReset: 'Spectro AI memory cleared for *{{target}}*.',
      aiSessionBlocked: 'Spectro AI blocked for *{{target}}*.',
      aiSessionUnblocked: 'Spectro AI unblocked for *{{target}}*.',
      platformStatus:
        '*{{platform}} - Status*\nState: {{state}} ({{detail}})',
      platformOn: '{{platform}} is now *online* for everyone.',
      platformOnAlready: '{{platform}} is already online.',
      platformOff:
        '{{platform}} is now *offline* (responding only to owners and authorized admins).',
      platformOffAlready: '{{platform}} is already offline.',
      platformNoPermission:
        'Only bot owners and authorized admins can use this command.',
      ownerOnly: 'Only bot owners can use this command.',
      adminOnly: 'Only bot owners and authorized admins can use this command.',
      banUsage: `Usage: *${env.BOT_PREFIX}ban @user* or *${env.BOT_PREFIX}ban +5511912345678*`,
      banSuccess: 'Participant *{{target}}* has been removed from the group.',
      banBotNotAdmin:
        'The bot must be an administrator in this group to remove participants.',
      banTargetNotFound: 'Participant not found in this group.',
      banTargetIsAdmin: 'Cannot remove another group administrator.',
      banTargetIsBotOrOwner:
        'Cannot ban the bot, owners, or administrators.',
      banSelf: 'You cannot ban yourself.',
      banWhatsAppOnly: 'The ban command is only available on WhatsApp.',
      banGroupOnly: 'This command can only be used inside groups.',
      banError: 'An error occurred while trying to remove the participant.',
      ghostsUsage: `Usage: *${env.BOT_PREFIX}ghosts on <1d|7d|30d>* | *off* | *scan* | *clean* | *status*`,
      ghostsInvalidDays:
        'Invalid threshold. Choose one of the 3 allowed options: *1d*, *7d*, or *30d*.',
      ghostsEnabled:
        'Ghost member cleaning *activated* (inactive threshold: *{{days}} days*). Daily automatic cleaning runs at 04:00.',
      ghostsDisabled: 'Ghost member cleaning *deactivated* for this group.',
      ghostsStatus:
        '*Ghost Cleaning - Status*\nStatus: {{status}}\nThreshold: {{threshold}}\nTotal Members: {{total}}\nEligible Ghosts: {{ghosts}}\nIn Grace Period: {{grace}}\nImmune Members: {{immune}}',
      ghostsScanResult: `*Ghost Scan Complete*\nFound *{{count}}* inactive member(s) with no messages for {{days}} day(s).\n\nUse *${env.BOT_PREFIX}ghosts clean* to remove them immediately.`,
      ghostsCleanResult:
        '*Ghost Cleaning Complete*\nRemoved *{{removed}}* inactive member(s). {{failed}}',
      ghostsNoneFound:
        'No ghost members found! All eligible members have sent messages within the last {{days}} day(s).',
      ghostsWhatsAppOnly:
        'The ghost cleaning command is only available on WhatsApp groups.',
      ghostsGroupOnly: 'This command can only be used inside groups.',
      ghostsBotNotAdmin:
        'The bot must be an administrator in this group to scan or remove members.',
      profanityWarning:
        '⚠️ {{target}}, profanity and inappropriate words are not allowed here. Your message was removed. (Warning {{strike}}/{{max}})',
      profanityPunished:
        '⛔ {{target}} has reached the maximum warning limit ({{max}}/{{max}}) and received a moderation punishment.',
      antiprofaneUsage: `Usage: *${env.BOT_PREFIX}antiprofane on* | *off* | *status*`,
      antiprofaneEnabled:
        'Anti-profanity filter *enabled* for this chat.',
      antiprofaneDisabled:
        'Anti-profanity filter *disabled* for this chat.',
      antiprofaneStatus:
        '*Anti-Profanity Filter - Status*\nStatus: {{status}}\nAction: Delete & Warn\nMax Warnings: {{max}}\nPunishment: {{punishment}}\nMonitored Custom Words: {{customWords}}',
      badwordsUsage: `Usage: *${env.BOT_PREFIX}badwords add <word>* | *del <word>* | *list*`,
      badwordAdded: 'Word *{{word}}* added to the prohibited list.',
      badwordDeleted: 'Word *{{word}}* removed from the prohibited list.',
      badwordsList: '*Monitored Custom Prohibited Words*\n{{list}}',
      badwordsListEmpty:
        'No custom words added yet. (Default built-in profanity list is active)',
      strikesStatus:
        '*Warning Status*\nParticipant: {{target}}\nActive Warnings: {{strikes}}/{{max}}',
      strikesCleared:
        'Warnings cleared for participant {{target}}.',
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
      `*${env.BOT_PREFIX}releases* - Calendario de próximos lanzamientos\n` +
      `*${env.BOT_PREFIX}ranking* - Ranking de artistas\n` +
      `*${env.BOT_PREFIX}levels* - Sistema de niveles XP\n` +
      `*${env.BOT_PREFIX}roles* - Roles y jerarquía\n` +
      `*${env.BOT_PREFIX}help* - Guía completa de comandos\n` +
      `*${env.BOT_PREFIX}ping* - Verificar si el bot está en línea\n` +
      `*${env.BOT_PREFIX}sai* - Chatea con Spectro AI`,

    adminMenu:
      `*Spectro Bot - Menú de Administración*\n\n` +
      `*Control del Chat & Moderación*\n` +
      `*${env.BOT_PREFIX}group on/off* - Activar o desactivar el bot en este grupo\n` +
      `*${env.BOT_PREFIX}welcome on/off* - Activar o desactivar mensajes de bienvenida\n` +
      `*${env.BOT_PREFIX}ban @user | phone* - Expulsar participante de este grupo\n` +
      `*${env.BOT_PREFIX}ghosts on 1d|7d|30d / scan / clean / status* - Gestión de miembros inactivos (WhatsApp)\n` +
      `*${env.BOT_PREFIX}antiprofane on/off/status* - Filtro moderador de malas palabras\n` +
      `*${env.BOT_PREFIX}badwords add/del/list* - Administrar lista de palabras prohibidas\n` +
      `*${env.BOT_PREFIX}strikes / clearstrikes @user* - Ver o limpiar avisos de usuario\n` +
      `*${env.BOT_PREFIX}menu us/es/br* - Cambiar el idioma de este grupo\n\n` +
      `*Difusión & Marketing*\n` +
      `*${env.BOT_PREFIX}promo list* - Listar enlaces de difusión y estado en el ciclo\n` +
      `*${env.BOT_PREFIX}promo toggle <id>* - Activar o desactivar un enlace de la rotación\n` +
      `*${env.BOT_PREFIX}promo test* - Vista previa del próximo enlace oficial\n\n` +
      `*Artistas*\n` +
      `*${env.BOT_PREFIX}ranking* - Ver ranking de lanzamientos\n` +
      `*${env.BOT_PREFIX}addartist* Nombre | count - Añadir o actualizar artista\n` +
      `*${env.BOT_PREFIX}delartist* Nombre - Eliminar artista del ranking`,

    ownerMenu:
      `*Spectro Bot - Menú de Propietario*\n\n` +
      `*Control Global de Plataforma*\n` +
      `*${env.BOT_PREFIX}whatsapp on/off/status* - Activar/desactivar el bot en todo WhatsApp\n` +
      `*${env.BOT_PREFIX}discord on/off/status* - Activar/desactivar el bot en todo Discord\n\n` +
      `*Calendario Oficial de Lanzamientos*\n` +
      `*${env.BOT_PREFIX}releases calendar [canal]* - Configurar canal oficial en Discord\n` +
      `*${env.BOT_PREFIX}releases update <calendario>* - Actualizar y publicar el calendario canónico\n` +
      `*${env.BOT_PREFIX}releases status* - Consultar estado del calendario gestionado\n\n` +
      `*Inteligencia Artificial*\n` +
      `*${env.BOT_PREFIX}ai on/off/status* - Gestionar Spectro AI globalmente\n` +
      `*${env.BOT_PREFIX}opensai* / *${env.BOT_PREFIX}closesai* - Abrir o cerrar !sai para cualquier chat\n` +
      `*${env.BOT_PREFIX}autossai on/off/status* - Responder sin prefijo en privado y menciones en grupos\n` +
      `*${env.BOT_PREFIX}ai accounts* / *${env.BOT_PREFIX}ai use <nombre>* - Cambiar cuenta Gemini\n` +
      `*${env.BOT_PREFIX}ai sessions* / *reset* / *block* / *unblock* - Administrar chats\n\n` +
      `*Divulgación por DDD en WhatsApp*\n` +
      `*${env.BOT_PREFIX}outreach <ddd> <mensaje>* - Iniciar campaña aleatoria por DDD\n` +
      `*${env.BOT_PREFIX}outreach status/count/mode/delay/ddds/stop* - Configurar y monitorear campañas\n\n` +
      `*Discord - Contenido & Menciones*\n` +
      `*${env.BOT_PREFIX}contentsource list/set/sync/off* - Sincronizar mensajes oficiales de Discord\n` +
      `*${env.BOT_PREFIX}alias list/set/del/preview* - Mapear roles, canales y etiquetas\n` +
      `*${env.BOT_PREFIX}groupid* - Mostrar IDs técnicos de la conversación y servidor`,

    menuAdminHint:
      `_Admin detectado: escribe *${env.BOT_PREFIX}admin* para los comandos de moderación._`,

    menuOwnerHint:
      `_Propietario detectado: escribe *${env.BOT_PREFIX}admin* para moderación o *${env.BOT_PREFIX}owner* para comandos de dueño._`,

    adminOwnerHint:
      `Para comandos exclusivos de propietario (globales y de sistema), escribe *${env.BOT_PREFIX}owner*.`,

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
      `*Nuevo Lanzamiento - Ruz Records*\n\n` +
      `*{{title}}*\n` +
      `{{artist}}\n\n` +
      `¡Ya disponible en todas las plataformas!\n` +
      `_Búscalo, escúchalo y compártelo._`,

    releases: {
      header: '*Próximos Lanzamientos - Ruz Records*',
      empty: 'No hay lanzamientos programados próximamente.',
    },

    ranking: {
      header: '*Ranking de Artistas - Ruz Records*',
      empty: 'No hay artistas en el ranking todavía.',
      singular: 'lanzamiento',
      plural: 'lanzamientos',
    },

    levels:
      `*Ruz Records & PhonkList - Niveles XP*\n\n` +
      `Gana XP estando activo en los canales de voz de nuestro Discord.\n` +
      `Ganas *6 XP por minuto* mientras estés sin silenciar en voz.\n\n` +
      `*Niveles y Cargos de Prestigio*\n` +
      `Nv. 1   - @Apprentice Member\n` +
      `Nv. 10  - @Aspirant Member\n` +
      `Nv. 20  - @Rare Member\n` +
      `Nv. 30  - @Epic Member\n` +
      `Nv. 40  - @PRO Member\n` +
      `Nv. 50  - @Elite Member\n` +
      `Nv. 60  - @Mythic Member\n` +
      `Nv. 70  - @Ascended Member\n` +
      `Nv. 85  - @Legendary Member\n` +
      `Nv. 100 - @Eternal Member\n\n` +
      `*Bonus XP por Boost*\n` +
      `@Booster: +5% XP | @Double Booster: +10% XP\n\n` +
      `_Consulta tu progreso con ${env.BOT_PREFIX}rank y el ranking del servidor con ${env.BOT_PREFIX}leaderboard en nuestro Discord._`,

    roles:
      `*Ruz Records & PhonkList - Roles Oficiales*\n\n` +
      `*Roles de Gestión*\n` +
      `@Founder - Creador oficial del sello y administrador principal del servidor.\n` +
      `@Head Ops - Head of Operations. Responsable de supervisar las operaciones del sello.\n` +
      `@Head A&R - Gestiona y apoya al equipo A&R y asiste en la gestión estratégica del sello.\n` +
      `@A&R - Recluta nuevos talentos para el sello y gestiona las carreras de los artistas.\n` +
      `@Moderator - Modera el servidor, aplica las reglas y apoya a la comunidad.\n\n` +
      `*Roles de Artista (por canciones lanzadas)*\n` +
      `@Hitmarker - Artistas en ascenso con al menos una canción viral en el mes.\n` +
      `@Eternal Artist - 100 canciones. Premio: TBA\n` +
      `@Legendary Artist - 70 canciones. Premio: TBA\n` +
      `@Mythic Artist - 50 canciones. Premio: Un regalo entregado en tu domicilio.\n` +
      `@Ascended Artist - 35 canciones. Premio: TBA\n` +
      `@Heroic Artist - 20 canciones. Premio: Elige una pista para un Ruz Challenge (campaña exclusiva en TikTok con más de 100 editores).\n` +
      `@Epic Artist - 10 canciones. Premio: Acceso gratuito y exclusivo a SUNO de parte de Ruz Records.\n` +
      `@Rare Artist - 5 canciones. Premio: 1 mes de Discord Nitro.\n` +
      `@Uncommon Artist - 1 canción. Premio: Insignia oficial de verificación de artista en todas las plataformas.\n` +
      `@Common Artist - Sin lanzamientos aún.\n\n` +
      `*Comunidad y Soporte*\n` +
      `@Double Booster - Boosteo el servidor dos veces.\n` +
      `@Booster - Boosteo el servidor una vez.\n` +
      `@PRO Editor - Editores de Video y Diseñadores exclusivos del sello.\n` +
      `@Promo Editor - Editores de Promo del sello.\n` +
      `@Exclusive Fan - Fans exclusivos del sello.`,

    promoMessages: {
      spotify_playlist:
        `*Ruz Records - Playlist Oficial*\n\n` +
        `Todos nuestros artistas, todos nuestros lanzamientos - en un solo lugar.\n` +
        `¡Sigue la playlist y no te pierdas ningún estreno!\n\n` +
        `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `*Ruz Records en Spotify*\n\n` +
        `Sigue el perfil oficial de nuestro sello y descubre todos los lanzamientos de nuestros artistas.\n\n` +
        `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `*Ruz Records en YouTube*\n\n` +
        `Suscríbete para ver lanzamientos oficiales, videoclips y contenido del sello.\n\n` +
        `https://www.youtube.com/@RuzRec`,
      instagram:
        `*Ruz Records en Instagram*\n\n` +
        `¡Sigue @ruzrecords para las últimas noticias, anuncios de lanzamientos y momentos exclusivos!\n\n` +
        `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `*Ruz Records en TikTok*\n\n` +
        `¡Síguenos! Sonidos en tendencia, nuevos lanzamientos y clips exclusivos del universo Ruz Records.\n\n` +
        `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `*PhonkList - Promotora Oficial*\n\n` +
        `¡Suscríbete a PhonkList en YouTube - el mayor promotor de Phonk & Brazilian Phonk,\n` +
        `operando en total sinergia con Ruz Records!\n\n` +
        `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `*PhonkList en TikTok*\n\n` +
        `¡Sigue a PhonkList - la promotora oficial de Ruz Records en la plataforma donde vive el Phonk!\n\n` +
        `https://www.tiktok.com/@phonklist_`,
      telegram:
        `*Ruz Records en Telegram*\n\n` +
        `Únete a nuestro canal para actualizaciones globales, anuncios y contacto directo con el sello.\n\n` +
        `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Comandos*\n\n` +
      `*Comandos Públicos*\n` +
      `*${env.BOT_PREFIX}menu* - Lista rápida de comandos. Agrega _us_, _es_ o _br_ para cambiar el idioma.\n` +
      `*${env.BOT_PREFIX}about* - Sobre Ruz Records: quiénes somos y qué hacemos.\n` +
      `*${env.BOT_PREFIX}rules* - Reglas de la comunidad para este grupo.\n` +
      `*${env.BOT_PREFIX}labelrules* - Reglas del contrato: géneros, regalías, plazos.\n` +
      `*${env.BOT_PREFIX}links* - Redes sociales y links oficiales.\n` +
      `*${env.BOT_PREFIX}playlist* - Playlist oficial de Spotify.\n` +
      `*${env.BOT_PREFIX}releases* - Calendario de próximos lanzamientos.\n` +
      `*${env.BOT_PREFIX}ranking* - Ranking de artistas por lanzamientos.\n` +
      `*${env.BOT_PREFIX}levels* - Cómo funciona el sistema XP.\n` +
      `*${env.BOT_PREFIX}roles* - Guía de roles y jerarquía.\n` +
      `*${env.BOT_PREFIX}ping* - Verificar si el bot está en línea.\n` +
      `*${env.BOT_PREFIX}sai* - Chatea con Spectro AI.\n\n` +
      `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `*Comandos Admin*\n` +
      `*${env.BOT_PREFIX}group on/off* - Activar o desactivar el bot en este grupo.\n` +
      `*${env.BOT_PREFIX}welcome on/off* - Activar o desactivar mensajes de bienvenida.\n` +
      `*${env.BOT_PREFIX}menu us/es/br* - Cambiar el idioma del grupo.\n` +
      `*${env.BOT_PREFIX}releases calendar* - Definir el canal oficial de calendario en Discord (dueño).\n` +
      `*${env.BOT_PREFIX}releases update* - Reemplazar el calendario oficial desde WhatsApp o Discord (dueño).\n` +
      `*${env.BOT_PREFIX}addartist* Nombre | cantidad - Agregar/actualizar artista.\n` +
      `*${env.BOT_PREFIX}delartist* Nombre - Eliminar artista del ranking.\n` +
      `*${env.BOT_PREFIX}ai on/off/status* - Gestionar Spectro AI.`,

    feedback: {
      langSet: 'Idioma definido para *Español (ES)*.',
      releaseAdded:
        'Lanzamiento agregado (ID: #{{id}}): *{{title}}* - {{artist}} el {{date}}.',
      releaseAlreadyExists:
        'Este lanzamiento ya existe: *{{title}}* el {{date}}.',
      releaseNotFound: 'Lanzamiento #{{id}} no encontrado.',
      releaseDeleted:
        'Lanzamiento eliminado: *{{title}}* - {{artist}} ({{date}}).',
      releasesCleared: '{{count}} lanzamiento(s) eliminado(s).',
      releasesClearNone: 'No hay lanzamientos para eliminar.',
      releasesMonthCleared:
        '{{count}} lanzamiento(s) eliminado(s) de {{month}}.',
      releasesMonthNone: 'No hay lanzamientos para {{month}}.',
      releaseMultipleFound:
        'Se encontraron varios lanzamientos. Usa el ID:\n{{list}}',
      artistAdded: 'Artista agregado: *{{name}}* - {{count}} lanzamientos.',
      artistUpdated:
        'Artista actualizado: *{{name}}* - {{count}} lanzamientos.',
      artistNotFound: 'Artista no encontrado: {{name}}.',
      artistDeleted: 'Artista eliminado: *{{name}}*.',
      langAlready: 'Este grupo ya está en *Español (ES)*.',
      langNoPermission:
        'Solo los propietarios y administradores del bot pueden cambiar el idioma.',
      groupOn: `Bot activado en este grupo. Escribe ${env.BOT_PREFIX}menu para ver los comandos.`,
      groupOnAlready: 'El bot ya está activo en este grupo.',
      groupOff: 'Bot desactivado en este grupo.',
      groupOffAlready: 'El bot ya está inactivo en este grupo.',
      welcomeOn: 'Mensajes de bienvenida *activados* para este grupo.',
      welcomeOff: 'Mensajes de bienvenida *desactivados* para este grupo.',
      welcomeOnAlready: 'Los mensajes de bienvenida ya están activados.',
      welcomeOffAlready: 'Los mensajes de bienvenida ya están desactivados.',
      welcomeNoPermission:
        'Solo los admins del bot pueden cambiar esta configuración.',
      welcomeMsg: 'Bienvenido/a, @{{mention}}! Nos alegra tenerte aquí.',
      aiStatus:
        '*Spectro AI - Estado*\nEstado: {{state}}\nAPI: {{api}}',
      aiOn: 'Spectro AI *activada*. Los miembros pueden chatear con *{{prefix}}sai*.',
      aiOnAlready: 'Spectro AI ya está activada.',
      aiOff: 'Spectro AI *desactivada*.',
      aiOffAlready: 'Spectro AI ya está desactivada.',
      aiNoApiKey:
        'No se puede activar Spectro AI: no hay ninguna cuenta Gemini Web configurada. Ejecuta `npm.cmd run gemini:login` en el PC o define GEMINI_WEB_COOKIE_PSID.',
      aiSaiActive:
        'Spectro AI está en línea. Escribe *{{prefix}}sai* seguido de tu mensaje.',
      aiSaiInactive:
        'Spectro AI está desactivada. Pide a un propietario que la active con *{{prefix}}ai on*.',
      aiSaiUnavailable:
        'Spectro AI no está disponible en este momento. Inténtalo más tarde.',
      aiRateLimited:
        'Estás enviando mensajes a Spectro AI muy rápido. Espera un minuto.',
      aiError:
        'Spectro AI no pudo responder ahora mismo. Inténtalo de nuevo en un momento.',
      openSaiOn:
        'Modo abierto *activado* para *{{prefix}}sai* con la cuenta *{{account}}*. Cualquier chat privado o grupo puede hablar con Spectro AI.',
      openSaiOnNoAccount:
        'Modo abierto *activado* para *{{prefix}}sai*, pero aún falta configurar una cuenta Gemini. Ejecuta `npm.cmd run gemini:login` en el PC.',
      openSaiAlready: 'El modo abierto para *sai* ya está activado.',
      closeSaiOff:
        'Modo abierto *desactivado*. Spectro AI ahora responde solo en chats autorizados.',
      closeSaiAlready: 'El modo abierto para *sai* ya está desactivado.',
      autoSaiOn:
        'Modo automático *activado* (*on*). Mensajes sin prefijo en privado{{openHint}} (o @menciones en grupos) ahora hablan directo con Spectro AI. Envía *{{prefix}}autossai off* para cancelar.',
      autoSaiAlready: 'El modo automático ya está *activado* (*on*).',
      autoSaiOff:
        'Modo automático *desactivado* (*off*). Spectro AI vuelve a exigir el comando *{{prefix}}sai*.',
      autoSaiOffAlready: 'El modo automático ya está *desactivado* (*off*).',
      autoSaiStatus:
        'Modo automático (*{{prefix}}autossai*): *{{state}}* | Modo abierto (*{{prefix}}opensai*): *{{openState}}*.',
      autoSaiUsage:
        'Uso: *{{prefix}}autossai on*, *{{prefix}}autossai off* o *{{prefix}}autossai status*.',
      aiChatBlocked:
        'Spectro AI está bloqueada para esta conversación. Contacta a un admin de Ruz Records.',
      aiCookieGroupBlocked:
        'Por seguridad, no envíes cookies de Gemini en grupos. Usa `npm.cmd run gemini:login` en el PC o envíalo en chat privado.',
      aiAccountsEmpty:
        'No hay cuentas Gemini guardadas. Ejecuta `npm.cmd run gemini:login <nombre>` o usa *{{prefix}}ai cookie <nombre> <__Secure-1PSID>* en privado.',
      aiAccountsEnvOnly:
        'Usando la cuenta fallback del .env (GEMINI_WEB_COOKIE_PSID). Ejecuta `npm.cmd run gemini:login <nombre>` para guardar cuentas con nombre.',
      aiAccountNotFound: 'Cuenta *{{name}}* no encontrada.',
      aiAccountSwitched: 'Cuenta activa de Gemini cambiada a *{{name}}*.',
      aiAccountDeleted: 'Cuenta Gemini *{{name}}* eliminada.',
      aiAccountSaved:
        'Cuenta *{{name}}* guardada, validada y definida como activa.',
      aiAccountSavedInvalid:
        'Cuenta *{{name}}* guardada, pero Gemini Web rechazó los cookies de sesión. Verifícalos.',
      aiSessionsEmpty: 'Aún no hay sesiones de Spectro AI registradas.',
      aiSessionReset: 'Memoria de Spectro AI reiniciada para *{{target}}*.',
      aiSessionBlocked: 'Spectro AI bloqueada para *{{target}}*.',
      aiSessionUnblocked: 'Spectro AI desbloqueada para *{{target}}*.',
      platformStatus:
        '*{{platform}} - Estado*\nEstado: {{state}} ({{detail}})',
      platformOn: '{{platform}} ahora está *activado* para todos.',
      platformOnAlready: '{{platform}} ya está activado.',
      platformOff:
        '{{platform}} ahora está *desactivado* (respondiendo solo a propietarios y admins autorizados).',
      platformOffAlready: '{{platform}} ya está desactivado.',
      platformNoPermission:
        'Solo los propietarios y administradores autorizados pueden usar este comando.',
      ownerOnly: 'Solo los propietarios del bot pueden usar este comando.',
      adminOnly:
        'Solo los administradores y propietarios del bot pueden usar este comando.',
      banUsage: `Uso: *${env.BOT_PREFIX}ban @usuario* o *${env.BOT_PREFIX}ban +5511912345678*`,
      banSuccess: 'El participante *{{target}}* ha sido eliminado del grupo.',
      banBotNotAdmin:
        'El bot necesita ser administrador de este grupo para eliminar participantes.',
      banTargetNotFound: 'Participante no encontrado en este grupo.',
      banTargetIsAdmin: 'No es posible eliminar a otro administrador del grupo.',
      banTargetIsBotOrOwner:
        'No está permitido expulsar al bot, propietarios o administradores.',
      banSelf: 'No puedes expulsarte a ti mismo.',
      banWhatsAppOnly: 'El comando de expulsión solo está disponible en WhatsApp.',
      banGroupOnly: 'Este comando solo se puede usar dentro de grupos.',
      banError: 'Ocurrió un error al intentar eliminar al participante.',
      ghostsUsage: `Uso: *${env.BOT_PREFIX}ghosts on <1d|7d|30d>* | *off* | *scan* | *clean* | *status*`,
      ghostsInvalidDays:
        'Límite no válido. Elige una de las 3 opciones permitidas: *1d*, *7d* o *30d*.',
      ghostsEnabled:
        'Limpieza de miembros inactivos *activada* (límite de inactividad: *{{days}} días*). La limpieza diaria automática se ejecuta a las 04:00.',
      ghostsDisabled: 'Limpieza de miembros inactivos *desactivada* para este grupo.',
      ghostsStatus:
        '*Limpieza de Miembros Inactivos - Estado*\nEstado: {{status}}\nLímite: {{threshold}}\nTotal de Miembros: {{total}}\nInactivos Elegibles: {{ghosts}}\nEn Período de Gracia: {{grace}}\nMiembros Inmunes: {{immune}}',
      ghostsScanResult: `*Escaneo de Inactivos Completo*\nSe encontraron *{{count}}* miembro(s) inactivo(s) sin mensajes durante {{days}} día(s).\n\nUsa *${env.BOT_PREFIX}ghosts clean* para eliminarlos inmediatamente.`,
      ghostsCleanResult:
        '*Limpieza de Inactivos Completa*\nSe eliminaron *{{removed}}* miembro(s) inactivo(s). {{failed}}',
      ghostsNoneFound:
        '¡No se encontraron miembros inactivos! Todos los miembros elegibles han enviado mensajes en los últimos {{days}} día(s).',
      ghostsWhatsAppOnly:
        'El comando de limpieza de inactivos solo está disponible en grupos de WhatsApp.',
      ghostsGroupOnly: 'Este comando solo se puede usar dentro de grupos.',
      ghostsBotNotAdmin:
        'El bot necesita ser administrador de este grupo para escanear o eliminar miembros.',
      profanityWarning:
        '⚠️ {{target}}, las malas palabras y vocabulario inapropiado no están permitidos aquí. Tu mensaje fue eliminado. (Aviso {{strike}}/{{max}})',
      profanityPunished:
        '⛔ {{target}} ha alcanzado el límite máximo de avisos ({{max}}/{{max}}) y ha recibido una sanción.',
      antiprofaneUsage: `Uso: *${env.BOT_PREFIX}antiprofane on* | *off* | *status*`,
      antiprofaneEnabled:
        'Filtro de malas palabras *activado* para este chat.',
      antiprofaneDisabled:
        'Filtro de malas palabras *desactivado* para este chat.',
      antiprofaneStatus:
        '*Filtro de Malas Palabras - Estado*\nEstado: {{status}}\nAcción: Eliminar y Avisar\nAvisos Máximos: {{max}}\nSanción: {{punishment}}\nPalabras Personalizadas: {{customWords}}',
      badwordsUsage: `Uso: *${env.BOT_PREFIX}badwords add <palabra>* | *del <palabra>* | *list*`,
      badwordAdded: 'Palabra *{{word}}* agregada a la lista de prohibidas.',
      badwordDeleted: 'Palabra *{{word}}* eliminada de la lista de prohibidas.',
      badwordsList: '*Palabras Prohibidas Personalizadas*\n{{list}}',
      badwordsListEmpty:
        'No hay palabras personalizadas aún. (La lista predeterminada está activa)',
      strikesStatus:
        '*Estado de Avisos*\nParticipante: {{target}}\nAvisos Activos: {{strikes}}/{{max}}',
      strikesCleared:
        'Avisos eliminados para el participante {{target}}.',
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
      `*${env.BOT_PREFIX}releases* - Calendário de próximos lançamentos\n` +
      `*${env.BOT_PREFIX}ranking* - Ranking de artistas\n` +
      `*${env.BOT_PREFIX}levels* - Sistema de níveis XP\n` +
      `*${env.BOT_PREFIX}roles* - Cargos e hierarquia\n` +
      `*${env.BOT_PREFIX}help* - Guia completo de comandos\n` +
      `*${env.BOT_PREFIX}ping* - Verificar se o bot está online\n` +
      `*${env.BOT_PREFIX}sai* - Converse com a Spectro AI`,

    adminMenu:
      `*Spectro Bot - Menu de Administração*\n\n` +
      `*Controle do Chat & Moderação*\n` +
      `*${env.BOT_PREFIX}group on/off* - Ativar ou pausar o bot neste grupo\n` +
      `*${env.BOT_PREFIX}welcome on/off* - Ativar/desativar mensagens de boas-vindas\n` +
      `*${env.BOT_PREFIX}ban @user | phone* - Banir participante deste grupo\n` +
      `*${env.BOT_PREFIX}ghosts on 1d|7d|30d / scan / clean / status* - Limpeza de membros inativos (WhatsApp)\n` +
      `*${env.BOT_PREFIX}antiprofane on/off/status* - Filtro moderador anti-palavrão\n` +
      `*${env.BOT_PREFIX}badwords add/del/list* - Gerenciar lista de palavras proibidas\n` +
      `*${env.BOT_PREFIX}strikes / clearstrikes @user* - Ver ou zerar advertências de membro\n` +
      `*${env.BOT_PREFIX}menu us/es/br* - Definir o idioma deste grupo\n\n` +
      `*Promoção & Divulgação*\n` +
      `*${env.BOT_PREFIX}promo list* - Listar itens de divulgação e status no ciclo\n` +
      `*${env.BOT_PREFIX}promo toggle <id>* - Ativar ou desativar um link da rotação\n` +
      `*${env.BOT_PREFIX}promo test* - Pré-visualizar próximo link oficial\n\n` +
      `*Artistas*\n` +
      `*${env.BOT_PREFIX}ranking* - Ver ranking de lançamentos\n` +
      `*${env.BOT_PREFIX}addartist* Nome | count - Adicionar ou atualizar artista\n` +
      `*${env.BOT_PREFIX}delartist* Nome - Remover artista do ranking`,

    ownerMenu:
      `*Spectro Bot - Menu de Dono*\n\n` +
      `*Controle Global de Plataforma*\n` +
      `*${env.BOT_PREFIX}whatsapp on/off/status* - Ligar/desligar o bot em todo o WhatsApp\n` +
      `*${env.BOT_PREFIX}discord on/off/status* - Ligar/desligar o bot em todo o Discord\n\n` +
      `*Calendário Oficial de Lançamentos*\n` +
      `*${env.BOT_PREFIX}releases calendar [canal]* - Configurar canal oficial no Discord\n` +
      `*${env.BOT_PREFIX}releases update <calendario>* - Atualizar e publicar o calendário canônico\n` +
      `*${env.BOT_PREFIX}releases status* - Consultar status do calendário gerenciado\n\n` +
      `*Inteligência Artificial*\n` +
      `*${env.BOT_PREFIX}ai on/off/status* - Gerenciar a Spectro AI globalmente\n` +
      `*${env.BOT_PREFIX}opensai* / *${env.BOT_PREFIX}closesai* - Abrir ou fechar !sai para qualquer chat\n` +
      `*${env.BOT_PREFIX}autossai on/off/status* - Responder sem prefixo no PV e mencoes em grupos\n` +
      `*${env.BOT_PREFIX}ai accounts* / *${env.BOT_PREFIX}ai use <nome>* - Trocar conta Gemini\n` +
      `*${env.BOT_PREFIX}ai sessions* / *reset* / *block* / *unblock* - Administrar chats\n\n` +
      `*Divulgação por DDD no WhatsApp*\n` +
      `*${env.BOT_PREFIX}outreach <ddd> <mensagem>* - Iniciar campanha aleatória por DDD\n` +
      `*${env.BOT_PREFIX}outreach status/count/mode/delay/ddds/stop* - Configurar e monitorar campanhas\n\n` +
      `*Discord - Conteúdo & Menções*\n` +
      `*${env.BOT_PREFIX}contentsource list/set/sync/off* - Sincronizar mensagens oficiais do Discord\n` +
      `*${env.BOT_PREFIX}alias list/set/del/preview* - Mapear cargos, canais e menções\n` +
      `*${env.BOT_PREFIX}groupid* - Exibir IDs técnicos da conversa e do servidor`,

    menuAdminHint:
      `_Admin detectado: digite *${env.BOT_PREFIX}admin* para ver os comandos de moderação._`,

    menuOwnerHint:
      `_Dono detectado: digite *${env.BOT_PREFIX}admin* para moderação ou *${env.BOT_PREFIX}owner* para comandos de dono._`,

    adminOwnerHint:
      `Para comandos exclusivos de dono (globais e do sistema), digite *${env.BOT_PREFIX}owner*.`,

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
      `_Siga e ouça para apoiar o movimento._`,

    releaseNotification:
      `*Novo Lançamento - Ruz Records*\n\n` +
      `*{{title}}*\n` +
      `{{artist}}\n\n` +
      `Disponível agora em todas as plataformas!\n` +
      `_Procura, ouve e compartilha._`,

    releases: {
      header: '*Próximos Lançamentos - Ruz Records*',
      empty: 'Nenhum lançamento agendado nos próximos dias.',
    },

    ranking: {
      header: '*Ranking de Artistas - Ruz Records*',
      empty: 'Nenhum artista no ranking ainda.',
      singular: 'lançamento',
      plural: 'lançamentos',
    },

    levels:
      `*Ruz Records & PhonkList - Níveis XP*\n\n` +
      `Ganhe XP sendo ativo nos canais de voz do nosso Discord.\n` +
      `Você ganha *6 XP por minuto* enquanto estiver sem mudo em voz.\n\n` +
      `*Níveis e Cargos de Prestígio*\n` +
      `Nv. 1   - @Apprentice Member\n` +
      `Nv. 10  - @Aspirant Member\n` +
      `Nv. 20  - @Rare Member\n` +
      `Nv. 30  - @Epic Member\n` +
      `Nv. 40  - @PRO Member\n` +
      `Nv. 50  - @Elite Member\n` +
      `Nv. 60  - @Mythic Member\n` +
      `Nv. 70  - @Ascended Member\n` +
      `Nv. 85  - @Legendary Member\n` +
      `Nv. 100 - @Eternal Member\n\n` +
      `*Bônus de XP por Boost*\n` +
      `@Booster: +5% XP | @Double Booster: +10% XP\n\n` +
      `_Veja seu progresso com ${env.BOT_PREFIX}rank e o ranking do servidor com ${env.BOT_PREFIX}leaderboard no nosso Discord._`,

    roles:
      `*Ruz Records & PhonkList - Cargos Oficiais*\n\n` +
      `*Cargos de Gestão*\n` +
      `@Founder - Criador oficial da gravadora e administrador chefe do servidor.\n` +
      `@Head Ops - Head of Operations. Responsável por supervisionar as operações do selo.\n` +
      `@Head A&R - Gerencia e apoia a equipe A&R e auxilia na gestão estratégica do selo.\n` +
      `@A&R - Recruta novos talentos para a gravadora e gerencia as carreiras dos artistas.\n` +
      `@Moderator - Modera o servidor, aplica as regras e apoia a comunidade.\n\n` +
      `*Cargos de Artista (por músicas lançadas)*\n` +
      `@Hitmarker - Artistas em ascensão com ao menos uma música viral no mês.\n` +
      `@Eternal Artist - 100 músicas. Recompensa: TBA\n` +
      `@Legendary Artist - 70 músicas. Recompensa: TBA\n` +
      `@Mythic Artist - 50 músicas. Recompensa: Um presente entregue na sua casa.\n` +
      `@Ascended Artist - 35 músicas. Recompensa: TBA\n` +
      `@Heroic Artist - 20 músicas. Recompensa: Escolha uma faixa para um Ruz Challenge (campanha exclusiva no TikTok com mais de 100 editores aprovados pelo selo).\n` +
      `@Epic Artist - 10 músicas. Recompensa: Acesso gratuito e exclusivo ao SUNO da parte da Ruz Records.\n` +
      `@Rare Artist - 5 músicas. Recompensa: 1 mês de Discord Nitro.\n` +
      `@Uncommon Artist - 1 música. Recompensa: Verificação oficial de artista em todas as plataformas.\n` +
      `@Common Artist - Sem lançamentos ainda.\n\n` +
      `*Comunidade e Suporte*\n` +
      `@Double Booster - Deu boost no servidor duas vezes.\n` +
      `@Booster - Deu boost no servidor uma vez.\n` +
      `@PRO Editor - Editores de Vídeo e Designers exclusivos do selo.\n` +
      `@Promo Editor - Editores de Promo do selo.\n` +
      `@Exclusive Fan - Fãs exclusivos do selo.`,

    promoMessages: {
      spotify_playlist:
        `*Ruz Records - Playlist Oficial*\n\n` +
        `Todos os nossos artistas, todos os nossos lançamentos - em um só lugar.\n` +
        `Segue a playlist e fica por dentro de cada drop!\n\n` +
        `https://open.spotify.com/playlist/0WIxKjXOVe6eR6yunMyfM3`,
      spotify_label:
        `*Ruz Records no Spotify*\n\n` +
        `Segue o perfil oficial da nossa gravadora e descobre todos os lançamentos do nosso casting.\n\n` +
        `https://open.spotify.com/user/31syarnxagcqd4lnvdkeafikx6zy`,
      youtube_ruz:
        `*Ruz Records no YouTube*\n\n` +
        `Se inscreve para acompanhar lançamentos oficiais, clipes e conteúdos da gravadora.\n\n` +
        `https://www.youtube.com/@RuzRec`,
      instagram:
        `*Ruz Records no Instagram*\n\n` +
        `Segue @ruzrecords para as últimas novidades, anúncios de lançamentos e momentos exclusivos!\n\n` +
        `https://www.instagram.com/ruzrecords`,
      tiktok_ruz:
        `*Ruz Records no TikTok*\n\n` +
        `Segue a gente! Trends, lançamentos e clipes exclusivos do universo Ruz Records.\n\n` +
        `https://www.tiktok.com/@ruzrecords`,
      phonklist_youtube:
        `*PhonkList - Divulgadora Oficial*\n\n` +
        `Se inscreve na PhonkList no YouTube - a maior divulgadora de Phonk & Brazilian Phonk,\n` +
        `operando em total sinergia com a Ruz Records!\n\n` +
        `https://www.youtube.com/@PhonkListYT`,
      phonklist_tiktok:
        `*PhonkList no TikTok*\n\n` +
        `Segue a PhonkList - a divulgadora oficial da Ruz Records na plataforma onde o Phonk vive!\n\n` +
        `https://www.tiktok.com/@phonklist_`,
      telegram:
        `*Ruz Records no Telegram*\n\n` +
        `Entra no nosso canal para novidades globais, comunicados e contato direto com a gravadora.\n\n` +
        `https://t.me/RuzRecords`,
    },

    help:
      `*Spectro Bot - Comandos*\n\n` +
      `*Comandos Públicos*\n` +
      `*${env.BOT_PREFIX}menu* - Lista rápida de comandos. Adicione _us_, _es_ ou _br_ para mudar o idioma.\n` +
      `*${env.BOT_PREFIX}about* - Sobre a Ruz Records: quem somos e o que fazemos.\n` +
      `*${env.BOT_PREFIX}rules* - Regras da comunidade para este grupo.\n` +
      `*${env.BOT_PREFIX}labelrules* - Regras do contrato: gêneros, royalties, prazos.\n` +
      `*${env.BOT_PREFIX}links* - Redes sociais e links oficiais.\n` +
      `*${env.BOT_PREFIX}playlist* - Playlist oficial do Spotify.\n` +
      `*${env.BOT_PREFIX}releases* - Calendário de próximos lançamentos.\n` +
      `*${env.BOT_PREFIX}ranking* - Ranking de artistas por lançamentos.\n` +
      `*${env.BOT_PREFIX}levels* - Como funciona o sistema de XP.\n` +
      `*${env.BOT_PREFIX}roles* - Guia de cargos e hierarquia.\n` +
      `*${env.BOT_PREFIX}ping* - Verificar se o bot está online.\n` +
      `*${env.BOT_PREFIX}sai* - Converse com a Spectro AI (quando ativada).\n\n` +
      `_Type *${env.BOT_PREFIX}help* at any time to see this list._`,

    adminHelp:
      `*Comandos Admin*\n` +
      `*${env.BOT_PREFIX}group on/off* - Ativar ou desativar o bot neste grupo.\n` +
      `*${env.BOT_PREFIX}welcome on/off* - Ativar ou desativar mensagens de boas-vindas.\n` +
      `*${env.BOT_PREFIX}menu us/es/br* - Mudar o idioma do grupo.\n` +
      `*${env.BOT_PREFIX}releases calendar* - Definir o canal oficial do calendário no Discord (dono).\n` +
      `*${env.BOT_PREFIX}releases update* - Substituir o calendário oficial pelo WhatsApp ou Discord (dono).\n` +
      `*${env.BOT_PREFIX}addartist* Nome | quantidade - Adicionar/atualizar artista.\n` +
      `*${env.BOT_PREFIX}delartist* Nome - Remover artista do ranking.\n` +
      `*${env.BOT_PREFIX}ai on/off/status* - Gerenciar a Spectro AI.`,

    feedback: {
      langSet: 'Idioma definido para *Português (BR)*.',
      releaseAdded:
        'Lançamento adicionado (ID: #{{id}}): *{{title}}* - {{artist}} em {{date}}.',
      releaseAlreadyExists:
        'Este lançamento já existe: *{{title}}* em {{date}}.',
      releaseNotFound: 'Lançamento #{{id}} não encontrado.',
      releaseDeleted:
        'Lançamento removido: *{{title}}* - {{artist}} ({{date}}).',
      releasesCleared: '{{count}} lançamento(s) removido(s).',
      releasesClearNone: 'Nenhum lançamento encontrado para remover.',
      releasesMonthCleared: '{{count}} lançamento(s) removido(s) de {{month}}.',
      releasesMonthNone: 'Nenhum lançamento encontrado para {{month}}.',
      releaseMultipleFound:
        'Vários lançamentos encontrados com esse título. Use o ID:\n{{list}}',
      artistAdded: 'Artista adicionado: *{{name}}* - {{count}} lançamentos.',
      artistUpdated: 'Artista atualizado: *{{name}}* - {{count}} lançamentos.',
      artistNotFound: 'Artista não encontrado: {{name}}.',
      artistDeleted: 'Artista removido: *{{name}}*.',
      langAlready: 'Este grupo já está em *Português (BR)*.',
      langNoPermission:
        'Apenas donos e administradores do bot podem alterar o idioma do grupo.',
      groupOn: `Bot ativado neste grupo. Digite ${env.BOT_PREFIX}menu para ver os comandos.`,
      groupOnAlready: 'O bot já está ativo neste grupo.',
      groupOff: 'Bot desativado neste grupo.',
      groupOffAlready: 'O bot já está inativo neste grupo.',
      welcomeOn: 'Mensagens de boas-vindas *ativadas* para este grupo.',
      welcomeOff: 'Mensagens de boas-vindas *desativadas* para este grupo.',
      welcomeOnAlready: 'As mensagens de boas-vindas já estão ativadas.',
      welcomeOffAlready: 'As mensagens de boas-vindas já estão desativadas.',
      welcomeNoPermission:
        'Apenas admins do bot podem alterar essa configuração.',
      welcomeMsg: 'Bem-vindo(a), @{{mention}}! Que bom ter você aqui.',
      aiStatus:
        '*Spectro AI - Status*\nEstado: {{state}}\nAPI: {{api}}',
      aiOn: 'Spectro AI *ativada*. Os membros podem conversar com *{{prefix}}sai*.',
      aiOnAlready: 'Spectro AI já está ativada.',
      aiOff: 'Spectro AI *desativada*.',
      aiOffAlready: 'Spectro AI já está desativada.',
      aiNoApiKey:
        'Não é possível ativar a Spectro AI: nenhuma conta Gemini Web configurada. Rode `npm.cmd run gemini:login` no PC ou defina GEMINI_WEB_COOKIE_PSID.',
      aiSaiActive:
        'Spectro AI está online. Digite *{{prefix}}sai* seguido da sua mensagem.',
      aiSaiInactive:
        'Spectro AI está desativada. Peça a um dono do bot para ativar com *{{prefix}}ai on*.',
      aiSaiUnavailable:
        'Spectro AI não está disponível agora. Tente novamente mais tarde.',
      aiRateLimited:
        'Você está enviando mensagens à Spectro AI rápido demais. Espere um minuto.',
      aiError:
        'Spectro AI não pôde responder agora. Tente novamente em instantes.',
      openSaiOn:
        'Modo aberto *ativado* para *{{prefix}}sai* usando a conta *{{account}}*. Qualquer PV ou grupo pode conversar com a Spectro AI.',
      openSaiOnNoAccount:
        'Modo aberto *ativado* para *{{prefix}}sai*, mas ainda falta configurar uma conta Gemini. Rode `npm.cmd run gemini:login` no PC.',
      openSaiAlready: 'O modo aberto para *sai* já está ativado.',
      closeSaiOff:
        'Modo aberto *desativado*. A Spectro AI agora responde apenas em chats autorizados.',
      closeSaiAlready: 'O modo aberto para *sai* já está desativado.',
      autoSaiOn:
        'Modo automático *ativado* (*on*). Mensagens sem prefixo no PV{{openHint}} (ou @menções em grupos) já conversam direto com a Spectro AI. Envie *{{prefix}}autossai off* a qualquer hora para cancelar.',
      autoSaiAlready: 'O modo automático já está *ativado* (*on*).',
      autoSaiOff:
        'Modo automático *desativado* (*off*). A Spectro AI agora volta a exigir o comando *{{prefix}}sai*.',
      autoSaiOffAlready: 'O modo automático já está *desativado* (*off*).',
      autoSaiStatus:
        'Modo automático (*{{prefix}}autossai*): *{{state}}* | Modo aberto (*{{prefix}}opensai*): *{{openState}}*.',
      autoSaiUsage:
        'Uso: *{{prefix}}autossai on*, *{{prefix}}autossai off* ou *{{prefix}}autossai status*.',
      aiChatBlocked:
        'A Spectro AI está bloqueada para esta conversa. Procure um admin da Ruz Records.',
      aiCookieGroupBlocked:
        'Por segurança, não envie cookies do Gemini em grupos. Use `npm.cmd run gemini:login` no PC ou envie no PV privado.',
      aiAccountsEmpty:
        'Nenhuma conta Gemini salva ainda. Rode `npm.cmd run gemini:login <nome>` no PC ou envie *{{prefix}}ai cookie <nome> <__Secure-1PSID>* no PV.',
      aiAccountsEnvOnly:
        'Usando a conta fallback do .env (GEMINI_WEB_COOKIE_PSID). Rode `npm.cmd run gemini:login <nome>` para salvar contas nomeadas.',
      aiAccountNotFound: 'Conta *{{name}}* não encontrada.',
      aiAccountSwitched: 'Conta ativa do Gemini trocada para *{{name}}*.',
      aiAccountDeleted: 'Conta Gemini *{{name}}* removida.',
      aiAccountSaved:
        'Conta *{{name}}* salva, validada e definida como ativa.',
      aiAccountSavedInvalid:
        'Conta *{{name}}* salva, mas o Gemini Web recusou os cookies de sessão. Confira os valores.',
      aiSessionsEmpty: 'Nenhuma sessão da Spectro AI registrada ainda.',
      aiSessionReset: 'Memória da Spectro AI limpa para *{{target}}*.',
      aiSessionBlocked: 'Spectro AI bloqueada para *{{target}}*.',
      aiSessionUnblocked: 'Spectro AI desbloqueada para *{{target}}*.',
      platformStatus:
        '*{{platform}} - Status*\nEstado: {{state}} ({{detail}})',
      platformOn: '{{platform}} agora está *ativado* para todos.',
      platformOnAlready: '{{platform}} já está ativado.',
      platformOff:
        '{{platform}} agora está *desativado* (respondendo apenas a donos e admins autorizados).',
      platformOffAlready: '{{platform}} já está desativado.',
      platformNoPermission:
        'Apenas donos e administradores autorizados podem usar este comando.',
      ownerOnly: 'Apenas donos do bot podem usar este comando.',
      adminOnly:
        'Apenas donos e administradores autorizados podem usar este comando.',
      banUsage: `Uso: *${env.BOT_PREFIX}ban @usuario* ou *${env.BOT_PREFIX}ban +5511912345678*`,
      banSuccess: 'Participante *{{target}}* removido do grupo.',
      banBotNotAdmin:
        'O bot precisa ser administrador deste grupo para remover participantes.',
      banTargetNotFound: 'Participante não encontrado neste grupo.',
      banTargetIsAdmin: 'Não é possível remover outro administrador do grupo.',
      banTargetIsBotOrOwner:
        'Não é permitido banir o bot, donos ou administradores.',
      banSelf: 'Você não pode banir a si mesmo.',
      banWhatsAppOnly: 'O comando de banimento está disponível apenas no WhatsApp.',
      banGroupOnly: 'Este comando só pode ser utilizado dentro de grupos.',
      banError: 'Ocorreu um erro ao tentar remover o participante.',
      ghostsUsage: `Uso: *${env.BOT_PREFIX}ghosts on <1d|7d|30d>* | *off* | *scan* | *clean* | *status*`,
      ghostsInvalidDays:
        'Prazo inválido. Escolha uma das 3 opções permitidas: *1d*, *7d* ou *30d*.',
      ghostsEnabled:
        'Limpeza de membros inativos *ativada* (prazo de inatividade: *{{days}} dias*). A limpeza automática diária roda às 04:00.',
      ghostsDisabled: 'Limpeza de membros inativos *desativada* para este grupo.',
      ghostsStatus:
        '*Limpeza de Membros Fantasmas - Status*\nStatus: {{status}}\nPrazo Limite: {{threshold}}\nTotal de Membros: {{total}}\nFantasmas Elegíveis: {{ghosts}}\nEm Período de Carência: {{grace}}\nImunes (Admins/Donos): {{immune}}',
      ghostsScanResult: `*Varredura de Fantasmas Concluída*\nForam encontrados *{{count}}* membro(s) inativo(s) sem mensagens há {{days}} dia(s).\n\nUse *${env.BOT_PREFIX}ghosts clean* para removê-los imediatamente.`,
      ghostsCleanResult:
        '*Limpeza de Fantasmas Concluída*\nRemovidos *{{removed}}* membro(s) inativo(s). {{failed}}',
      ghostsNoneFound:
        'Nenhum membro fantasma encontrado! Todos os membros elegíveis enviaram mensagens nos últimos {{days}} dia(s).',
      ghostsWhatsAppOnly:
        'O comando de limpeza de fantasmas está disponível apenas em grupos do WhatsApp.',
      ghostsGroupOnly: 'Este comando só pode ser utilizado dentro de grupos.',
      ghostsBotNotAdmin:
        'O bot precisa ser administrador deste grupo para verificar ou remover membros.',
      profanityWarning:
        '⚠️ {{target}}, palavras de baixo calão não são permitidas aqui. Sua mensagem foi removida. (Aviso {{strike}}/{{max}})',
      profanityPunished:
        '⛔ {{target}} atingiu o limite máximo de advertências ({{max}}/{{max}}) e recebeu uma punição da moderação.',
      antiprofaneUsage: `Uso: *${env.BOT_PREFIX}antiprofane on* | *off* | *status*`,
      antiprofaneEnabled:
        'Filtro anti-palavrão *ativado* para este chat.',
      antiprofaneDisabled:
        'Filtro anti-palavrão *desativado* para este chat.',
      antiprofaneStatus:
        '*Filtro Anti-Palavrão - Status*\nStatus: {{status}}\nAção: Deletar e Avisar\nAvisos Máximos: {{max}}\nPunição: {{punishment}}\nPalavras Customizadas: {{customWords}}',
      badwordsUsage: `Uso: *${env.BOT_PREFIX}badwords add <palavra>* | *del <palavra>* | *list*`,
      badwordAdded: 'Palavra *{{word}}* adicionada à lista de palavras proibidas.',
      badwordDeleted: 'Palavra *{{word}}* removida da lista de palavras proibidas.',
      badwordsList: '*Palavras Prohibidas Personalizadas*\n{{list}}',
      badwordsListEmpty:
        'Nenhuma palavra personalizada adicionada ainda. (A lista padrão embutida está ativa)',
      strikesStatus:
        '*Status de Advertências*\nParticipante: {{target}}\nAvisos Ativos: {{strikes}}/{{max}}',
      strikesCleared:
        'Advertências zeradas para o participante {{target}}.',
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
