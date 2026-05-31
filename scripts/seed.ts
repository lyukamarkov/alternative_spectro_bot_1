/**
 * Script de seed -- scripts/seed.ts
 *
 * Popula o banco com os dados iniciais da Ruz Records.
 * Uso: npx tsx scripts/seed.ts
 * Seguro para re-rodar: usa onConflictDoNothing.
 */

import '../src/db/index.js'
import { db } from '../src/db/index.js'
import { releases, artists } from '../src/db/schema.js'

const now = new Date()

const juneReleases = [
  { date: '2026-06-01', title: 'HYPERSONIC FUNK',         artist: 'FNYX' },
  { date: '2026-06-02', title: 'RITMO MANDELA CATALOG',   artist: 'KRKVMA, DJ RXSTH, Mc Dobella' },
  { date: '2026-06-04', title: 'MONTAGEM LAVENDERTOWN',   artist: 'DJ BLK, Ruz, Mc Estellar' },
  { date: '2026-06-05', title: 'SO PAIXAO',               artist: 'Ruz' },
  { date: '2026-06-06', title: 'VOLKANO FUNK',            artist: 'mrgqee, SPHINX' },
  { date: '2026-06-07', title: 'MONTAGEM SINGULARIDADE',  artist: 'FNYX, QUISSAK' },
  { date: '2026-06-08', title: 'POKER FUNK',              artist: 'Dariusz, Ruz' },
  { date: '2026-06-09', title: 'TRANSGENDER FUNK',        artist: 'KRKVMA' },
  { date: '2026-06-11', title: 'BRIZA NO OLHAR',          artist: 'FNYX, Drip no Beat' },
  { date: '2026-06-12', title: 'MONTAGEM XXX',            artist: 'SPHINX' },
  { date: '2026-06-13', title: 'MONTAGEM EUCARIS THYNUS', artist: 'DJ EVTN 7 & DJ BABAPIRO' },
  { date: '2026-06-14', title: 'SO BOTADAO',              artist: 'Dariusz, Drip no Beat, MC Lyc4n' },
]

for (const r of juneReleases) {
  db.insert(releases).values({ ...r, createdAt: now, updatedAt: now }).onConflictDoNothing().run()
}
console.log(`Releases: ${juneReleases.length} inseridos`)

const artistList = [
  { name: 'Ruz',          releasesCount: 30 },
  { name: 'FNYX',         releasesCount: 12 },
  { name: 'SPHINX',       releasesCount: 11 },
  { name: 'KRKVMA',       releasesCount: 7  },
  { name: 'Dariusz',      releasesCount: 5  },
  { name: 'DJ BLK',       releasesCount: 5  },
  { name: 'Drip no Beat', releasesCount: 4  },
  { name: 'DJ EVTN 7',    releasesCount: 4  },
  { name: 'DJ BABAPIRO',  releasesCount: 3  },
  { name: 'QUISSAK',      releasesCount: 3  },
  { name: 'mrgqee',       releasesCount: 2  },
  { name: 'Mc Estellar',  releasesCount: 2  },
  { name: 'DJ RXSTH',     releasesCount: 2  },
  { name: 'MC Lyc4n',     releasesCount: 2  },
  { name: 'Mc Dobella',   releasesCount: 1  },
  { name: 'FR3ST',        releasesCount: 1  },
  { name: 'Mc BF',        releasesCount: 1  },
]

for (const a of artistList) {
  db.insert(artists).values({ ...a, createdAt: now, updatedAt: now }).onConflictDoNothing().run()
}
console.log(`Artists: ${artistList.length} inseridos`)
console.log('Seed concluido.')
