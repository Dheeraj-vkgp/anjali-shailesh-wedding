/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ANJALI & SHAILESH — WEDDING INVITATION CONTENT (English only)
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every name, date, place, message, photo and song on the site comes from
 *  this file. Nothing personal is hard-coded inside the components.
 *
 *  All details below come from the family's printed invitation, translated
 *  into English. Names are kept in English transliteration.
 *
 *  Photos / music: drop the files into  /public/media/  and point to them
 *  here as  "media/your-file.jpg". Leave a photo as `null` to show the
 *  built-in elegant placeholder frame.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const config = {
  /** Shown in the browser tab and when the link is shared. */
  siteTitle: 'Anjali & Shailesh | Wedding Invitation',
  siteName: 'Anjali & Shailesh Wedding Invitation',

  /** Names appear bride first, as on the printed invitation. */
  couple: {
    bride: {
      firstName: 'Anjali',
      fullName: 'Anjali Humne',
      formalName: 'Miss Anjali Humne',
      nickname: 'Sonu',
      relation: 'Elder Daughter of',
      parents: ['Mr. Chandan Humne', 'and Mrs. Durga Humne'],
      address: '36 Pada, Kharagpur',
    },
    groom: {
      firstName: 'Shailesh',
      fullName: 'Shailesh Bhimkar',
      formalName: 'Mr. Shailesh Bhimkar',
      nickname: 'Tillu',
      relation: 'Fifth Son of',
      parents: ['Late Mr. Shiv Das Bhimkar', 'and Mrs. Krishnakala Bhimkar'],
      address: 'Ambedkar Chowk, Tilda, Chhattisgarh',
    },
    /** Letters used in the gold monogram (bride, groom). */
    monogram: ['A', 'S'] as [string, string],
  },

  event: {
    /** Small caps line on the opening doors. */
    ceremonyName: 'A Joyous Wedding',
    /** Title under the names on the main card. */
    traditionalTitle: 'A Joyous Wedding',
    englishTitle: 'Wedding Invitation',
    /** Section kicker above the date card. */
    kicker: 'The Wedding Day',

    /**
     * Wedding & reception: Friday 4 December 2026, 7:00 PM onwards (IST).
     * Drives the date card, weekday, countdown and calendar buttons.
     */
    dateTime: '2026-12-04T19:00:00+05:30',
    timeZone: 'Asia/Kolkata',
    durationHours: 5,
    timeNote: 'Onwards, until your arrival',
  },

  /** The three days of celebrations, in order. */
  ceremonies: [
    { date: '2026-12-02', title: 'Mandap Decoration, Haldi and Oil Ceremony' },
    { date: '2026-12-03', title: 'Mehendi and Musical Evening' },
    { date: '2026-12-04', title: 'Wedding Procession and Wedding Ceremony' },
  ],

  invitation: {
    /** Top of the main card. */
    blessingLines: ['With the Blessings of', 'Lord Ganesha'],
    blessingSubline: 'We offer our first invitation to You',
    promiseTitle: ['Seven Vows,', 'One Destiny.'],
    promiseLine: 'The bond of sindoor between two hearts is sacred.',
    promiseBlessing: ['Through the seven wedding vows,', 'two souls are united by destiny.'],

    familiesKicker: 'By the grace of the Almighty',
    familiesTitle: 'Bride & Groom',
    familiesIntro: 'We cordially invite you to the auspicious wedding ceremony of',
    familiesClosing: ['Please grace this joyous occasion with your presence', 'and bless the bride and groom with your love and good wishes.'],

    gratitudeKicker: 'A moment made complete by you',
    gratitudeTitle: 'With Grateful Hearts',
    gratitudeSalutation: 'Dear Family and Friends',
    gratitudeMessage:
      'With the infinite blessings and grace of the Almighty, we cordially invite you to the auspicious wedding ceremony of Anjali Humne (Sonu) and Shailesh Bhimkar (Tillu). Please grace this joyous occasion with your presence and bless the bride and groom with your love and good wishes. Your presence will make our celebration truly memorable.',

    traditionKicker: 'With the Blessings of Lord Ganesha',
    /** Ganesha mantra in English letters (no Devanagari), one line each. */
    traditionMantra: ['Vakratunda Mahakaya', 'Suryakoti Samaprabha', 'Nirvighnam Kuru Me Deva', 'Sarva-Karyeshu Sarvada'],
    traditionMeaning:
      'O Lord with the curved trunk and mighty form, whose brilliance is equal to millions of suns, please remove all obstacles from our endeavours, always.',
  },

  venue: {
    name: ['Geetanjali', 'Community Hall'], // [main line, script line]
    details: ['Old Settlement', 'Kharagpur'],
    tagline: ['Wedding and Reception', 'Friday, 4 December 2026 · from 7:00 PM onwards'],
    addressTitle: 'Geetanjali Community Hall',
    addressLines: ['Near Giri Maidan Railway Station, Old Settlement', 'Kharagpur, West Bengal 721301', 'Plus Code: 88R5+789'],
    /** The exact location shared by the family. Used for "View Venue on Google Maps". */
    mapsLink: 'https://maps.app.goo.gl/2T7GonDUo783xaYE6',
    /** Same point as a Plus Code, used for directions and the map preview. */
    mapQuery: '88R5+789 Kharagpur, West Bengal 721301',
    journeyNote: 'Your journey to our celebration',
    /** The background plate is decorative, not a photograph of the hall. */
    plateCaption: 'Décor shown for illustration',
  },

  rsvp: {
    kicker: 'A celebration made complete by you',
    message: ['Your presence will make our celebration truly memorable.', 'Please let us know if you can join us, and leave a wish for the couple.'],
    footnote: 'A little reply means so much to us.',
    maxGuestsButtons: 5, // the last button reads "5+"
    /**
     * Where responses go. Leave empty ('') to keep the built-in mode
     * (responses are saved on the guest's device, and guests can send them on WhatsApp).
     * Works with any endpoint that accepts a JSON POST: Google Apps Script web app,
     * Formspree (https://formspree.io/f/xxxx), your own API, etc.
     */
    endpoint: '',
    /** Replies can be sent on WhatsApp to Mr. Chandan Humne (country code + digits). */
    whatsappNumber: '919064365265',
    contactLine: 'Questions? Call Mr. Chandan Humne',
  },

  family: {
    greetingKicker: 'With love and warm wishes from',
    greetingFrom: 'The Entire Humne Family',
    invitedByKicker: 'Cordially invited by',
    invitedBy: 'Mr. Chandan Humne',
    poem: [
      'The stars are shining in a beautiful row,',
      'The flowers are blooming wherever you go.',
      "At my dear aunt's wedding celebration,",
      'We are eagerly waiting for your presence.',
    ],
    poemFrom: 'Rani, Pari, Khushi, Mitti, Hetal, Chirag and Charan',
    contact: {
      name: 'Mr. Chandan Humne',
      address: ['Ward No. 17, 36 Pada', 'Shankar Temple', 'Rajapur, Paschim Medinipur'],
      phones: ['9064365265', '8967940380', '7908564653'],
    },
  },

  closing: {
    kicker: 'With love & gratitude',
    message: ['Your presence will make our celebration', 'truly memorable.'],
    signoff: 'With love,',
  },

  photos: {
    /** Large photo behind "With Grateful Hearts". Portrait works best (e.g. 1080×1600). */
    gratitude: null as string | null, // e.g. 'media/couple-1.jpg'
    /** Photo on the final thank-you screen. Portrait, couple centred. */
    thankYou: null as string | null, // e.g. 'media/couple-2.jpg'
  },

  music: {
    /**
     * "Mangal Rang" (Ramayana: Part One, A. R. Rahman; Arijit Singh & Shreya Ghoshal).
     * Put the licensed audio file at public/media/mangal-rang.mp3 and set:
     *   src: 'media/mangal-rang.mp3'
     * Until then no music plays and the music button stays hidden.
     * No other song is substituted.
     */
    src: 'media/mangal-rang.mp3' as string | null,
    volume: 0.6,
    /** Seconds into the track to begin, if the recording has silence at the start. */
    startAt: 0,
    /** The song swells in over the doors opening and the card arriving. */
    fadeInMs: 3500,
  },
}

export type Config = typeof config
