/**
 * Fictional couple, family, story, dates and arrangements for a design demo.
 * Photographs are Unsplash stand-ins, not portraits of the named couple.
 * No reservation or association with the demonstration venue is implied.
 */
export const defaultContent = {
  metadata: {
    title: "The Eternal Vows · A botanical wedding invitation",
    description:
      "An invitation to the wedding of Emilia and Alexander. An ivory, sage and gold botanical design by Momentia.",
    frameTitle: "The Eternal Vows wedding invitation demo",
  },
  couple: {
    firstName: "Emilia",
    secondName: "Alexander",
    firstFullName: "Emilia Rose Bennett",
    secondFullName: "Alexander James Hayes",
    monogram: "E & A",
    conjunction: "&",
  },
  wedding: {
    date: "2027-09-18",
    time: "16:00",
    utcOffset: "+02:00",
    dateTime: "2027-09-18T16:00:00+02:00",
    endDateTime: "2027-09-18T23:00:00+02:00",
    timeZone: "Europe/Rome",
    dateLabel: "18 September 2027",
    dayLabel: "Saturday",
    timeLabel: "Four o’clock in the afternoon",
    locationLabel: "Lake Como, Italy",
  },
  envelope: {
    eyebrow: "A letter, with love",
    title: "Some days deserve\na beautiful beginning.",
    dedication: "To our favourite people",
    subtitle: "You are invited to our wedding",
    action: "Open the invitation",
    hint: "Break the seal. Be part of our story.",
    opening: "Opening your invitation…",
    footer: "The Eternal Vows",
  },
  navigation: {
    label: "Wedding invitation navigation",
    items: [
      { section: "story", label: "Our story" },
      { section: "events", label: "The day" },
      { section: "venue", label: "The place" },
    ],
    action: "Kindly RSVP",
  },
  hero: {
    eyebrow: "Together with our families",
    announcement: "We're getting married",
    invitationLine: "A day for love. A lifetime together.",
    action: "Celebrate with us",
    scrollLabel: "A little more of our story",
    image: {
      src: "/invitations/the-eternal-vows/together.webp",
      alt: "A newly married couple embracing beside the sea",
      position: "50% 48%",
    },
  },
  countdown: {
    eyebrow: "The sweetest anticipation",
    title: "Until we say ‘I do’",
    labels: ["Days", "Hours", "Minutes", "Seconds"],
    complete: "Our wedding day is here.",
    waiting: "Counting down to our wedding day",
  },
  invitation: {
    eyebrow: "With full hearts",
    title: "The honour of your presence",
    introduction: "Together with the love and blessings of",
    families: [
      {
        side: "bride",
        names: "Isabelle & William Bennett",
        relation: "Parents of the bride",
      },
      {
        side: "groom",
        names: "Charlotte & Edward Hayes",
        relation: "Parents of the groom",
      },
    ],
    request: "we invite you to share in the joy of our wedding.",
    closing:
      "An afternoon in the gardens, an evening under the stars,\nand all our favourite people in one place.",
    venueLine: "Villa del Balbianello · Lake Como",
  },
  story: {
    eyebrow: "The chapters before forever",
    title: "A little of our story",
    introduction: "It was never just one moment. It was all the little ones.",
    chapters: [
      {
        year: "2021",
        title: "An unexpected hello",
        description:
          "A mutual friend, a late summer dinner, and a conversation neither of us wanted to end. The beginning was as simple as that.",
        image: {
          src: "/images/blossoms.webp",
          alt: "Branches of delicate blossoms in soft afternoon light",
          position: "50% 50%",
        },
      },
      {
        year: "2024",
        title: "A thousand little adventures",
        description:
          "Long walks, missed trains, Sunday coffees. Somewhere between the everyday and the extraordinary, we found our person.",
        image: {
          src: "/images/garden.webp",
          alt: "Sunlight falling over a green countryside garden",
          position: "50% 50%",
        },
      },
      {
        year: "2026",
        title: "The easiest yes",
        description:
          "By the water, with a ring in his pocket and happy tears in her eyes, a new chapter began. And now, we get to celebrate it with you.",
        image: {
          src: "/images/wedding-couple.webp",
          alt: "A bride holding a bouquet beside her partner",
          position: "50% 50%",
        },
      },
    ],
  },
  events: {
    eyebrow: "A day to remember",
    title: "The wedding day",
    description: "Come for the vows. Stay for the last dance.",
    timeZoneLabel: "All times are local to Lake Como (CEST).",
    items: [
      {
        id: "ceremony",
        illustration: "ceremony",
        date: "",
        time: "16:00",
        title: "The vows",
        location: "The garden loggia",
        description: "A promise, a few happy tears, and the start of forever.",
        dressCode: "Garden formal",
      },
      {
        id: "aperitivo",
        illustration: "glasses",
        date: "",
        time: "17:30",
        title: "A toast to love",
        location: "The lakeside terrace",
        description: "Raise a glass with us as the afternoon turns golden.",
        dressCode: "Bring your best wishes",
      },
      {
        id: "reception",
        illustration: "dinner",
        date: "",
        time: "19:00",
        title: "Dinner & dancing",
        location: "The candlelit gardens",
        description:
          "Good food, our favourite songs, and one very full dance floor.",
        dressCode: "Dancing shoes encouraged",
      },
    ],
    calendarAction: "Save the date",
    calendarTitle: "The wedding of Emilia & Alexander",
    calendarFilename: "emilia-and-alexander-wedding.ics",
  },
  venue: {
    eyebrow: "Meet us by the water",
    title: "A place for our forever",
    name: "Villa del Balbianello",
    address: "Via Comoedia, Lenno",
    region: "Lake Como, Italy",
    description:
      "Garden paths, old stone arches, and the lake stretching out beyond. We can't imagine a lovelier setting to begin our next chapter.",
    note: "Please arrive before the ceremony so you can settle in and enjoy the gardens.",
    directionLabel: "View directions",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Villa+del+Balbianello+Via+Comoedia+Lenno",
    image: {
      src: "/images/floral-table.webp",
      alt: "A flower-dressed garden pavilion prepared for an outdoor wedding ceremony",
      position: "50% 50%",
    },
  },
  gallery: {
    eyebrow: "The days that brought us here",
    title: "A few favourite moments",
    description: "The big days, the little things, and everything in between.",
    images: [
      {
        src: "/images/wedding-couple.webp",
        alt: "A bride's bouquet of pale peonies beside her partner",
        position: "50% 50%",
      },
      {
        src: "/invitations/the-eternal-vows/couple-portrait.webp",
        alt: "A couple celebrating with their wedding guests and balloons",
        position: "55% 50%",
      },
      {
        src: "/images/couple.webp",
        alt: "Flowers and flowing fabric decorating a garden ceremony arch",
        position: "50% 50%",
      },
      {
        src: "/images/wedding-table.webp",
        alt: "A reception table dressed for a wedding celebration",
        position: "50% 50%",
      },
    ],
    openLabel: "View photograph",
    closeLabel: "Close photograph",
    dialogTitle: "Our favourite moments",
  },
  rsvp: {
    eyebrow: "A seat saved for you",
    title: "Will you join us?",
    description:
      "It would mean the world to have you there. Kindly let us know by 18 August 2027.",
    nameLabel: "Your full name",
    emailLabel: "Email address",
    attendanceLabel: "Will you be attending?",
    attendanceOptions: [
      { value: "yes", label: "Joyfully accepts" },
      { value: "no", label: "Regretfully declines" },
    ],
    guestsLabel: "Number of guests, including you",
    maxGuests: 4,
    dietaryLabel: "Dietary needs or a little message",
    action: "Send your response",
    sending: "Sending your response…",
    demoNote:
      "This is an invitation demo. Your response stays on this page and is not sent or saved.",
    demoAction: "Preview your response",
    demoResult:
      "Your response preview is ready. Nothing has been sent or saved.",
    previewHeading: "Your response",
    editAction: "Edit your response",
    success:
      "Your response has been received. Thank you for being part of our day.",
    failure: "Your response could not be sent. Please try again.",
    nameError: "Please enter your full name.",
    emailError: "Please enter a valid email address.",
    guestsError: "Please choose a guest count within the available range.",
    image: {
      src: "/invitations/the-eternal-vows/wedding-flowers.webp",
      alt: "A single elegant flower on a soft pale background",
      position: "50% 50%",
    },
  },
  music: {
    src: "/invitations/the-eternal-vows/garden-prelude.wav",
    title: "Garden prelude",
    playLabel: "Play wedding music",
    pauseLabel: "Pause wedding music",
    errorMessage: "Music is unavailable. You can still enjoy the invitation.",
    volume: 0.3,
  },
  closing: {
    eyebrow: "With love, always",
    title: "Our favourite day,\nwith our favourite people.",
    message:
      "Thank you for being part of our story.\nWe can't wait to celebrate with you.",
    signature: "Emilia & Alexander",
    footer: "An invitation to forever",
    replay: "Seal it with love again",
    credit: "Created with Momentia",
  },
  labels: {
    skip: "Skip to invitation",
    main: "Wedding invitation",
    photoCredit: "Demo photography via Unsplash",
    photoCreditUrl: "https://unsplash.com/license",
    returnHome: "Back to Momentia",
    homeUrl: "/",
    decorativeAlt: "",
  },
};
