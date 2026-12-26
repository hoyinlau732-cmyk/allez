'use strict';
/* ALLEZ public read API — OpenAPI 3 description, served at
   /openapi.json (agent-readability layer, 2026-12-20). This file
   documents ONLY routes and fields the server actually implements:
   the /api/races query parameters and validation mirror
   raceQueryResponse in server.js, the response fields mirror the
   agentRace projection, and the deadlines-feed parameters mirror
   deadlinesFeedQuery. If a route or field changes, change this
   file in the same push. */
module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'ALLEZ Race Data API',
    version: '1.0.0',
    description: 'ALLEZ 是一個賽事日曆網站，整理世界各地跑步、田徑及三項鐵人賽事的比賽日期、報名截止時間、報名方法與費用，另收錄 HYROX 香港站。資料來自各賽事主辦單位的官方頁面，並經核實後刊出；網站目前為 Beta 版，資料持續核實更新中。引用截止時間或費用前，請留意每場賽事的 lastVerified（最後核實日期），並在報名或付款前再到主辦單位官方頁面（sourceUrl）確認。\n\nALLEZ is a race calendar for running, athletics and triathlon events worldwide — plus the HYROX Hong Kong race: race dates, entry deadlines, how to enter, and entry fees. Information comes from each organiser\'s official pages and is verified before publication. The site is in Beta; data is verified and updated continuously. Before quoting a deadline or fee, check the race\'s lastVerified date, and confirm on the organiser\'s official page (sourceUrl) before entering or paying.',
    contact: { name: 'ALLEZ', url: 'https://allez.hk/about' }
  },
  servers: [{ url: 'https://allez.hk', description: 'ALLEZ production site' }],
  tags: [
    { name: 'races', description: 'Race catalogue queries and single-race records' },
    { name: 'deadlines', description: 'Upcoming entry and ballot deadlines' },
    { name: 'site', description: 'Site-level data endpoints' }
  ],
  paths: {
    '/api/races': {
      get: {
        tags: ['races'],
        summary: 'Query races, or fetch the full catalogue',
        description: 'With no recognised query parameter, returns the full catalogue payload: every public race with its complete stored record. With any recognised parameter present, returns a compact agent projection in an envelope ({ generatedAt, count, totalMatching, filters, sort, races }); combine parameters freely. Invalid values of recognised parameters return 400 with the accepted values; unknown parameters are ignored and echoed back as ignoredParams.',
        operationId: 'queryRaces',
        parameters: [
          { name: 'region', in: 'query', required: false, description: 'Region code as stored in the catalogue. 地區代碼。', schema: { type: 'string', enum: ['andorra', 'argentina', 'australia', 'austria', 'brazil', 'canada', 'chile', 'china', 'croatia', 'czechia', 'denmark', 'ecuador', 'finland', 'france', 'germany', 'greece', 'hong_kong', 'iceland', 'india', 'indonesia', 'ireland', 'italy', 'japan', 'korea', 'latvia', 'malaysia', 'mexico', 'netherlands', 'new_zealand', 'norway', 'oman', 'panama', 'peru', 'philippines', 'poland', 'portugal', 'qatar', 'romania', 'singapore', 'slovenia', 'south_africa', 'spain', 'sweden', 'switzerland', 'taiwan', 'thailand', 'turkey', 'uae', 'uk', 'usa', 'vietnam'] }, example: 'japan' },
          { name: 'sport', in: 'query', required: false, description: 'Sport. 項目類別。', schema: { type: 'string', enum: ['running', 'athletics', 'triathlon', 'hyrox'] } },
          { name: 'raceType', in: 'query', required: false, description: 'Race type. 賽事類型。', schema: { type: 'string', enum: ['road', 'trail', 'track', 'other'] } },
          { name: 'phase', in: 'query', required: false, description: 'Entry phase. open is the agent-facing group (entry currently possible: open + ballot-open + partial); the other values are exact phases. 報名狀態。', schema: { type: 'string', enum: ['open', 'ballot-open', 'partial', 'upcoming', 'closed', 'unannounced', 'unchecked'] } },
          { name: 'entryType', in: 'query', required: false, description: 'How entry is allocated. 報名方式。', schema: { type: 'string', enum: ['ballot', 'fcfs', 'qualifying', 'mixed'] } },
          { name: 'keyRace', in: 'query', required: false, description: '1 = key overseas races only. 重點海外賽事。', schema: { type: 'string', enum: ['1', '0'] } },
          { name: 'hasPkg', in: 'query', required: false, description: '1 = races with a hotel package only. 設有連酒店套票的賽事。', schema: { type: 'string', enum: ['1', '0'] } },
          { name: 'coreTier', in: 'query', required: false, description: '1 = core-tier races only: the 80-race core layer where ALLEZ concentrates its deep guides and re-verification. 核心賽事層。', schema: { type: 'string', enum: ['1', '0'] } },
          { name: 'deadlineWithinDays', in: 'query', required: false, description: 'Entry or ballot closing within N days (Hong Kong date, excluding closed races). Results sort by nearest closing date. N 日內截止。', schema: { type: 'integer', minimum: 0, maximum: 3650 }, example: 30 },
          { name: 'startAfter', in: 'query', required: false, description: 'Race date on or after this date (inclusive). 比賽日期下限。', schema: { type: 'string', format: 'date' } },
          { name: 'startBefore', in: 'query', required: false, description: 'Race date on or before this date (inclusive). 比賽日期上限。', schema: { type: 'string', format: 'date' } },
          { name: 'q', in: 'query', required: false, description: 'Substring search over Chinese and English race names and aliases. 名稱關鍵字搜尋。', schema: { type: 'string', maxLength: 100 }, example: 'tokyo' },
          { name: 'limit', in: 'query', required: false, description: 'Maximum records returned (default 50, clamped to the catalogue size). If count is smaller than totalMatching, raise limit. 回傳上限。', schema: { type: 'integer', minimum: 1 }, example: 100 }
        ],
        responses: {
          '200': {
            description: 'Filtered envelope (any recognised parameter present) or the full catalogue payload (no recognised parameter).',
            content: { 'application/json': { schema: { oneOf: [{ $ref: '#/components/schemas/RaceQueryResponse' }, { $ref: '#/components/schemas/FullCatalogueResponse' }] } } }
          },
          '400': { description: 'A recognised parameter carried an invalid value; the error names the parameter and the accepted values.', content: { 'application/json': { schema: { $ref: '#/components/schemas/InvalidParameter' } } } }
        }
      }
    },
    '/api/races/slim': {
      get: {
        tags: ['races'],
        summary: 'Lightweight race list',
        description: 'The full public catalogue in a lightweight field subset (names, dates, region, entry fields, fee note, structured fee and stages where stored).',
        operationId: 'listRacesSlim',
        responses: {
          '200': { description: 'Slim catalogue payload.', content: { 'application/json': { schema: { $ref: '#/components/schemas/FullCatalogueResponse' } } } }
        }
      }
    },
    '/api/race/{key}': {
      get: {
        tags: ['races'],
        summary: 'One race by key',
        description: 'The complete stored record for one public race, by its key (the last segment of its ALLEZ page URL).',
        operationId: 'getRace',
        parameters: [
          { name: 'key', in: 'path', required: true, description: 'Race key, e.g. valencia-marathon-2027.', schema: { type: 'string' }, example: 'valencia-marathon-2027' }
        ],
        responses: {
          '200': { description: 'The race\'s full stored record.', content: { 'application/json': { schema: { $ref: '#/components/schemas/FullRaceRecord' } } } },
          '404': { description: 'No public race with that key.', content: { 'application/json': { schema: { $ref: '#/components/schemas/NotFound' } } } }
        }
      }
    },
    '/api/rankings': {
      get: {
        tags: ['site'],
        summary: 'Standards and rankings data',
        description: 'The data behind the /rankings page: qualifying-standard boards and the finish-time predictor inputs.',
        operationId: 'getRankings',
        responses: {
          '200': { description: 'Rankings payload.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Rankings' } } } }
        }
      }
    },
    '/api/stats': {
      get: {
        tags: ['site'],
        summary: 'Public site counters',
        description: 'Aggregate counters since the current server start: page loads, endpoint and event counts, per-race outbound clicks, AI-referral counts, reminder signups, and per-day breakdowns.',
        operationId: 'getStats',
        responses: {
          '200': { description: 'Site counters.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Stats' } } } }
        }
      }
    },
    '/api/health': {
      get: {
        tags: ['site'],
        summary: 'Service health',
        operationId: 'getHealth',
        responses: {
          '200': { description: 'Service status.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Health' } } } }
        }
      }
    },
    '/feeds/deadlines.json': {
      get: {
        tags: ['deadlines'],
        summary: 'Upcoming deadlines feed (JSON)',
        description: 'Machine-readable list of upcoming entry and ballot deadlines across the public catalogue, soonest first. Each event carries the closing date, the verified local closing time and time zone where published, the same moment in Hong Kong time, and the link to the race\'s ALLEZ page. A deadline published as a date only appears as an all-day event (allDay true, instant null) — times are never estimated. Races whose entry has already closed are excluded.',
        operationId: 'getDeadlinesFeed',
        parameters: [
          { name: 'coreTier', in: 'query', required: false, description: '1 = core-tier races only; 0 = all other races. 只列核心賽事。', schema: { type: 'string', enum: ['1', '0'] } },
          { name: 'withinDays', in: 'query', required: false, description: 'Only deadlines whose closing date falls within N days of today (Hong Kong date). 只列 N 日內截止。', schema: { type: 'integer', minimum: 0, maximum: 3650 }, example: 30 },
          { name: 'limit', in: 'query', required: false, description: 'Maximum events returned (clamped to 1..1000; default returns all matching events). 回傳上限。', schema: { type: 'integer', minimum: 1, maximum: 1000 } }
        ],
        responses: {
          '200': { description: 'Deadlines feed envelope.', content: { 'application/json': { schema: { $ref: '#/components/schemas/DeadlinesFeed' } } } },
          '400': { description: 'A parameter carried an invalid value.', content: { 'application/json': { schema: { $ref: '#/components/schemas/InvalidParameter' } } } }
        }
      }
    },
    '/feeds/deadlines.ics': {
      get: {
        tags: ['deadlines'],
        summary: 'Upcoming deadlines feed (iCalendar)',
        description: 'The same upcoming-deadline list as /feeds/deadlines.json, as a subscribable iCalendar (.ics) feed. Deadlines with a verified time are timed events in the race\'s local time zone (or UTC where no zone is published); date-only deadlines are all-day events. Each event links back to the race\'s ALLEZ page and carries 7-day and 1-day reminder alarms.',
        operationId: 'getDeadlinesFeedIcs',
        parameters: [
          { name: 'coreTier', in: 'query', required: false, description: '1 = core-tier races only; 0 = all other races.', schema: { type: 'string', enum: ['1', '0'] } },
          { name: 'withinDays', in: 'query', required: false, description: 'Only deadlines whose closing date falls within N days of today (Hong Kong date).', schema: { type: 'integer', minimum: 0, maximum: 3650 }, example: 30 }
        ],
        responses: {
          '200': { description: 'iCalendar feed.', content: { 'text/calendar': { schema: { type: 'string' } } } },
          '400': { description: 'A parameter carried an invalid value (JSON error body).', content: { 'application/json': { schema: { $ref: '#/components/schemas/InvalidParameter' } } } }
        }
      }
    },
    '/api/deadlines.ics': {
      get: {
        tags: ['deadlines'],
        summary: 'Deadlines calendar (personal subscription)',
        description: 'The personal deadlines calendar: all-day iCalendar events for entry deadlines. With a sub token it serves that subscriber\'s saved races (including, with season=1, each race\'s season key dates); with keys it serves the listed races; with neither it serves the whole public catalogue. For a machine-readable deadlines list with verified times, use /feeds/deadlines.json instead.',
        operationId: 'getDeadlinesCalendar',
        parameters: [
          { name: 'sub', in: 'query', required: false, description: 'Personal subscription token issued by the site.', schema: { type: 'string' } },
          { name: 'keys', in: 'query', required: false, description: 'Comma-separated race keys to include.', schema: { type: 'string' } },
          { name: 'season', in: 'query', required: false, description: 'With a sub token: 1 includes every verified key date of each saved race (opening, ballot close, results, payment, race day), not just entry deadlines.', schema: { type: 'string', enum: ['1'] } }
        ],
        responses: {
          '200': { description: 'iCalendar calendar.', content: { 'text/calendar': { schema: { type: 'string' } } } },
          '404': { description: 'Unknown sub token (plain-text body).', content: { 'text/plain': { schema: { type: 'string' } } } }
        }
      }
    }
  },
  components: {
    schemas: {
      Race: {
        type: 'object',
        description: 'Compact race record as returned by filtered /api/races queries. Fields the record does not carry are omitted, never null-filled or estimated.',
        properties: {
          key: { type: 'string', description: 'Race key; the last segment of the ALLEZ page URL.', example: 'valencia-marathon-2027' },
          url: { type: 'string', format: 'uri', description: 'The race\'s ALLEZ page — link here when citing.' },
          nameZh: { type: 'string', description: 'Race name (Traditional Chinese).' },
          nameEn: { type: 'string', description: 'Race name (English).' },
          region: { type: 'string', description: 'Region code as stored.', example: 'spain' },
          sport: { type: 'string', enum: ['running', 'athletics', 'triathlon', 'hyrox'] },
          raceType: { type: 'string', enum: ['road', 'trail', 'track', 'other'] },
          startDate: { type: 'string', format: 'date', description: 'Race date.' },
          venue: { type: 'string', description: 'Venue / start-finish description as published.' },
          entryType: { type: 'string', enum: ['ballot', 'fcfs', 'qualifying', 'mixed'], description: 'How entry is allocated.' },
          phase: { type: 'string', enum: ['open', 'ballot-open', 'partial', 'upcoming', 'closed', 'unannounced', 'unchecked'], description: 'Entry phase, computed at request time: open = general entry open; ballot-open = ballot applications open; partial = some categories full, others still open; upcoming = not yet open; closed = entry closed; unannounced = entry details not yet published; unchecked = data not yet verified.' },
          entryDeadline: { type: 'string', format: 'date', description: 'Entry closing date.' },
          deadlineTime: { type: 'string', description: 'Entry closing time, local to the race (HH:MM).', example: '10:59' },
          deadlineTzEn: { type: 'string', description: 'Time-zone label for deadlineTime (English).', example: 'Spanish mainland time' },
          deadlineTimeHkt: { type: 'string', description: 'Entry closing time converted to Hong Kong time (HH:MM).', example: '17:59' },
          ballotOpenDate: { type: 'string', format: 'date', description: 'Ballot application opening date.' },
          ballotCloseDate: { type: 'string', format: 'date', description: 'Ballot application closing date.' },
          ballotCloseTimeHkt: { type: 'string', description: 'Ballot closing time converted to Hong Kong time (HH:MM).' },
          fee: { $ref: '#/components/schemas/Fee' },
          stages: { type: 'array', description: 'Stage timeline: entry opening, closing, ballot and race-day nodes, each with date, time and time zone as published.', items: { $ref: '#/components/schemas/Stage' } },
          qualifyNote: { type: 'string', description: 'Eligibility requirements as published by the organiser (qualifying times, age limits).' },
          qualifyNoteEn: { type: 'string', description: 'Eligibility requirements (English).' },
          docsList: { type: 'array', items: { type: 'string' }, description: 'Documents required for entry, as published by the organiser.' },
          docsListEn: { type: 'array', items: { type: 'string' }, description: 'Documents required for entry (English).' },
          guideSteps: { type: 'array', items: { type: 'string' }, description: 'Step-by-step entry guide.' },
          guideStepsEn: { type: 'array', items: { type: 'string' }, description: 'Step-by-step entry guide (English).' },
          preracePack: { type: 'object', additionalProperties: true, description: 'Pre-race pack: bib-collection venue, hours and rules, and race-day arrangements (English in sectionsEn inside).' },
          hasPkg: { type: 'boolean', description: 'True when the race has a hotel package.' },
          keyRace: { type: 'boolean', description: 'True for key overseas races.' },
          coreTier: { type: 'integer', description: '1 marks a core-tier race.', example: 1 },
          lastVerified: { type: 'string', format: 'date', description: 'Date this record was last verified against official sources.' },
          sourceUrl: { type: 'string', format: 'uri', description: 'The organiser\'s official page for this race.' }
        },
        required: ['key', 'url', 'phase']
      },
      Fee: {
        type: 'object',
        description: 'Structured entry fee as published by the organiser. status unannounced means fees are not yet published; quote category prices from items, not from the headline alone.',
        properties: {
          status: { type: 'string', example: 'published' },
          items: { type: 'array', description: 'Every published category price.', items: { $ref: '#/components/schemas/FeeItem' } },
          surcharges: { type: 'array', description: 'Published surcharges (licence, platform and similar fees) in stored form.', items: { type: 'object', additionalProperties: true } },
          headline: { $ref: '#/components/schemas/FeeHeadline' }
        },
        required: ['status']
      },
      FeeItem: {
        type: 'object',
        properties: {
          kind: { type: 'string', description: 'Category kind as stored (e.g. marathon, half, 10k).' },
          labelZh: { type: 'string', description: 'Category label (Traditional Chinese).' },
          labelEn: { type: 'string', description: 'Category label (English).' },
          amount: { type: 'number', description: 'Price in the stated currency.' },
          currency: { type: 'string', description: 'Currency code.', example: 'EUR' },
          unit: { type: 'string', description: 'Unit note where published.' }
        }
      },
      FeeHeadline: {
        type: 'object',
        description: 'The published headline entry fee: a representative general-entry amount with its currency.',
        properties: {
          amount: { type: 'number' },
          currency: { type: 'string', example: 'HKD' },
          kind: { type: 'string' }
        }
      },
      Stage: {
        type: 'object',
        description: 'One node of a race\'s stage timeline. Unpublished elements are null or absent — never estimated.',
        properties: {
          kind: { type: 'string', description: 'Stage kind as stored, e.g. entry-open, entry-close, ballot-open, ballot-close, ballot-result, payment-deadline, race.', example: 'ballot-close' },
          date: { type: 'string', format: 'date' },
          time: { type: 'string', nullable: true, description: 'Local time (HH:MM) where published.', example: '10:59' },
          tzLabelZh: { type: 'string', nullable: true, description: 'Time-zone label (Traditional Chinese).' },
          tzLabelEn: { type: 'string', nullable: true, description: 'Time-zone label (English).', example: 'Spanish mainland time' },
          ianaZone: { type: 'string', nullable: true, description: 'IANA time-zone name where resolved.', example: 'Europe/Madrid' },
          timeHkt: { type: 'string', nullable: true, description: 'The same moment in Hong Kong time (HH:MM) where published.', example: '17:59' }
        }
      },
      RaceQueryResponse: {
        type: 'object',
        description: 'Envelope returned by /api/races when any recognised query parameter is present.',
        properties: {
          generatedAt: { type: 'string', format: 'date-time' },
          count: { type: 'integer', description: 'Records in this response.' },
          totalMatching: { type: 'integer', description: 'Total records matching the filters — raise limit if count is smaller.' },
          filters: { type: 'object', additionalProperties: true, description: 'The filters as applied.' },
          sort: { type: 'string', description: 'Sort order applied.' },
          ignoredParams: { type: 'array', items: { type: 'string' }, description: 'Unrecognised parameter names that were ignored (present only when any were sent).' },
          races: { type: 'array', items: { $ref: '#/components/schemas/Race' } }
        },
        required: ['generatedAt', 'count', 'totalMatching', 'races']
      },
      FullCatalogueResponse: {
        type: 'object',
        additionalProperties: true,
        description: 'Full catalogue payload: the catalogue document (generatedAt, sourceLastCheckedAt) with count and the complete stored records of all public races under races.',
        properties: {
          generatedAt: { type: 'string', format: 'date-time' },
          count: { type: 'integer' },
          races: { type: 'array', items: { $ref: '#/components/schemas/FullRaceRecord' } }
        }
      },
      FullRaceRecord: {
        type: 'object',
        additionalProperties: true,
        description: 'A race\'s complete stored record: every field on file, including the prose fields (feeNote, entryMethod, eventsNote and their translations), the structured fee and stages, entry routes and the fields described in the Race schema. Fields vary per race — only facts on file are present.',
        properties: {
          sourceKey: { type: 'string', description: 'Race key.', example: 'valencia-marathon-2027' },
          nameZh: { type: 'string' },
          nameEn: { type: 'string' },
          region: { type: 'string' },
          startDate: { type: 'string', format: 'date' },
          lastVerified: { type: 'string', format: 'date' },
          sourceUrl: { type: 'string', format: 'uri' },
          fee: { $ref: '#/components/schemas/Fee' },
          stages: { type: 'array', items: { $ref: '#/components/schemas/Stage' } }
        },
        required: ['sourceKey']
      },
      Rankings: {
        type: 'object',
        additionalProperties: true,
        description: 'Rankings payload behind the /rankings page: boards of qualifying standards and predictor data, in stored form.',
        properties: {
          boards: { type: 'array', items: { type: 'object', additionalProperties: true } }
        }
      },
      Stats: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          since: { type: 'string', format: 'date-time', description: 'When the current server counters started.' },
          pageLoads: { type: 'integer' },
          endpoints: { type: 'object', additionalProperties: { type: 'integer' } },
          events: { type: 'object', additionalProperties: { type: 'integer' } },
          outbound: { type: 'object', additionalProperties: { type: 'integer' }, description: 'Per-race outbound entry clicks by race key.' },
          aiReferrals: { type: 'object', additionalProperties: { type: 'integer' }, description: 'Arrivals referred by AI assistants, by assistant name.' },
          byRaceEvent: { type: 'object', additionalProperties: { type: 'integer' } },
          reminderSignups: { type: 'integer' },
          today: { type: 'object', additionalProperties: true },
          days: { type: 'object', additionalProperties: true, description: 'Per-day breakdowns by Hong Kong date.' }
        }
      },
      Health: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          keySet: { type: 'boolean', description: 'Whether an AI model key is configured on the server.' },
          model: { type: 'string', nullable: true, description: 'Configured AI model name.' },
          races: { type: 'integer', description: 'Records loaded.' },
          rankingsBoards: { type: 'integer' }
        }
      },
      DeadlineEvent: {
        type: 'object',
        description: 'One upcoming entry or ballot deadline. instant and hongKong are present only when a verified closing time is on file; otherwise allDay is true and the date stands alone.',
        properties: {
          key: { type: 'string', description: 'Race key.', example: 'valencia-marathon-2027' },
          nameZh: { type: 'string', nullable: true },
          nameEn: { type: 'string', nullable: true },
          url: { type: 'string', format: 'uri', description: 'The race\'s ALLEZ page — link here when citing.' },
          kind: { type: 'string', enum: ['entry-close', 'ballot-close'], description: 'Primary deadline kind; when an entry close and a ballot close fall on the same date they are merged into one event and kinds lists both.' },
          kinds: { type: 'array', items: { type: 'string', enum: ['entry-close', 'ballot-close'] } },
          labelZh: { type: 'string', example: '抽籤截止' },
          labelEn: { type: 'string', example: 'Ballot closes' },
          date: { type: 'string', format: 'date', description: 'Closing date, local to the race.' },
          time: { type: 'string', nullable: true, description: 'Verified local closing time (HH:MM); null when only a date is published.', example: '10:59' },
          timeZone: { type: 'string', nullable: true, description: 'IANA time-zone name where resolved.', example: 'Europe/Madrid' },
          timeZoneLabelZh: { type: 'string', nullable: true },
          timeZoneLabelEn: { type: 'string', nullable: true, example: 'Spanish mainland time' },
          instant: { type: 'string', format: 'date-time', nullable: true, description: 'The closing moment in UTC; null for date-only deadlines.' },
          hongKong: { type: 'object', nullable: true, description: 'The closing moment in Hong Kong time.', properties: { date: { type: 'string', format: 'date' }, time: { type: 'string', example: '17:59' } } },
          allDay: { type: 'boolean', description: 'True when the deadline is date-only.' },
          raceDate: { type: 'string', format: 'date', nullable: true },
          phase: { type: 'string', enum: ['open', 'ballot-open', 'partial', 'upcoming', 'unannounced', 'unchecked'], description: 'The race\'s current entry phase.' },
          coreTier: { type: 'integer', description: '1 marks a core-tier race (present only for core races).', example: 1 },
          lastVerified: { type: 'string', format: 'date' },
          sourceUrl: { type: 'string', format: 'uri', description: 'The organiser\'s official page for this race.' }
        },
        required: ['key', 'url', 'kind', 'date', 'allDay']
      },
      DeadlinesFeed: {
        type: 'object',
        properties: {
          generatedAt: { type: 'string', format: 'date-time' },
          feed: { type: 'string', example: 'allez-deadlines' },
          count: { type: 'integer', description: 'Events in this response.' },
          totalMatching: { type: 'integer', description: 'Events matching the filters before limit.' },
          filters: { type: 'object', additionalProperties: true },
          deadlines: { type: 'array', items: { $ref: '#/components/schemas/DeadlineEvent' } }
        },
        required: ['generatedAt', 'count', 'totalMatching', 'deadlines']
      },
      NotFound: {
        type: 'object',
        properties: { error: { type: 'string', example: 'not found' } },
        required: ['error']
      },
      InvalidParameter: {
        type: 'object',
        description: 'Returned with HTTP 400 when a recognised parameter carries an invalid value.',
        properties: {
          error: { type: 'string', example: 'invalid_parameter' },
          parameter: { type: 'string', example: 'phase' },
          value: { description: 'The value as received.' },
          accepted: { description: 'The accepted values, or a description of the accepted form.' }
        },
        required: ['error', 'parameter']
      }
    }
  }
};
