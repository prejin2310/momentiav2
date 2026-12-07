/** Fictional demonstration wedding. Existing generated demo portraits are reused,
 * not portraits of real customers. All customer content remains local. */
export const defaultContent = {
  metadata: {
    title: "Divine Heritage · A temple wedding invitation",
    description:
      "A South Indian wedding invitation in blue skies, carved temple arches and antique gold.",
    frameTitle: "Divine Heritage wedding invitation",
  },
  couple: {
    bride: {
      name: "Ananya",
      fullName: "Ananya Srinivasan",
      parents: "Lakshmi & Srinivasan",
      family: "With the love of the Srinivasan family",
    },
    groom: {
      name: "Karthik",
      fullName: "Karthik Raman",
      parents: "Meenakshi & Raman",
      family: "With the blessings of the Raman family",
    },
    conjunction: "and",
  },
  wedding: {
    date: "2027-12-12",
    time: "10:30",
    utcOffset: "+05:30",
    timeZone: "Asia/Kolkata",
    dateTime: "2027-12-12T10:30:00+05:30",
  },
  introduction: {
    eyebrow: "Together, with the blessings of our families",
    announcement: "We are getting married",
    scroll: "Scroll to our celebration",
    skip: "Skip to the invitation",
  },
  invitation: {
    eyebrow: "An auspicious beginning",
    symbol: "ॐ",
    blessing: "May love, light and blessings guide our new beginning.",
    title: "You are warmly invited",
    message:
      "With joyful hearts and the blessings of our families, we invite you to celebrate our wedding.",
    parentsLabel: "Beloved child of",
    familyDetailsLabel: "Family blessings",
    closing: "Your presence will make our celebration complete.",
  },
  events: {
    eyebrow: "A celebration, in many beautiful moments",
    title: "The wedding festivities",
    mapLabel: "Open in Google Maps",
    dateLabel: "Date",
    timeLabel: "Time",
    venueLabel: "Venue",
    items: [
      {
        id: "mehendi",
        kind: "mehendi",
        artwork: "mehendi",
        hidden: false,
        title: "Mehendi afternoon",
        description:
          "Henna, jasmine and the people we love. Join us for a relaxed afternoon before the celebrations begin.",
        date: "2027-12-10",
        time: "16:00",
        venue: "The family courtyard",
        mapsUrl: "",
      },
      {
        id: "sangeet",
        kind: "sangeet",
        artwork: "sangeet",
        hidden: false,
        title: "An evening of music",
        description:
          "A little dancing, a few familiar songs, and a whole lot of celebration.",
        date: "2027-12-11",
        time: "18:30",
        venue: "The garden pavilion",
        mapsUrl: "",
      },
      {
        id: "haldi",
        kind: "haldi",
        artwork: "haldi",
        hidden: false,
        title: "The haldi ceremony",
        description:
          "A morning painted in turmeric, laughter and golden light.",
        date: "2027-12-12",
        time: "07:30",
        venue: "The family courtyard",
        mapsUrl: "",
      },
      {
        id: "wedding",
        kind: "wedding",
        artwork: "wedding",
        hidden: false,
        title: "Our wedding ceremony",
        description:
          "As two families become one, we would be honoured to have you by our side.",
        date: "2027-12-12",
        time: "10:30",
        venue: "The temple wedding pavilion",
        mapsUrl: "",
      },
      {
        id: "reception",
        kind: "reception",
        artwork: "reception",
        hidden: false,
        title: "An evening together",
        description:
          "Stay for dinner, stories and the first memories of our new beginning.",
        date: "2027-12-12",
        time: "18:00",
        venue: "The celebration hall",
        mapsUrl: "",
      },
    ],
  },
  ceremony: {
    eyebrow: "With every blessing",
    title: "Two hearts. One sacred promise.",
    description:
      "Surrounded by those we love, beneath a sky full of possibility.",
  },
  story: {
    eyebrow: "Our story",
    title: "Some beginnings feel like coming home.",
    description:
      "What began as a conversation grew into a friendship, then into a lifetime we could imagine together. We cannot wait to begin that lifetime with you beside us.",
  },
  images: {
    bride: {
      src: "/invitations/royal-kerala/bride.webp",
      alt: "Generated demonstration wedding portrait",
      position: "50% 35%",
    },
    groom: {
      src: "/invitations/royal-kerala/groom.webp",
      alt: "Generated demonstration wedding portrait",
      position: "50% 35%",
    },
    gallery: [
      {
        src: "/invitations/royal-kerala/together.webp",
        alt: "Generated demonstration portrait of a couple celebrating together",
        position: "50% 50%",
      },
      {
        src: "/invitations/royal-kerala/ritual.webp",
        alt: "Generated demonstration of traditional wedding details",
        position: "50% 50%",
      },
    ],
  },
  portraits: {
    title: "The two of us",
    brideLabel: "The bride",
    groomLabel: "The groom",
  },
  gallery: {
    eyebrow: "A few moments, held close",
    title: "Before our forever",
  },
  countdown: {
    eyebrow: "Until we begin",
    title: "Counting the days",
    labels: {
      days: "Days",
      hours: "Hours",
      minutes: "Minutes",
      seconds: "Seconds",
    },
    complete: "Our celebration has begun.",
    celebrate: "Shower us with flowers",
    celebrating: "Flowers, with love",
    reduced: "Sending flowers, with love.",
  },
  closing: {
    eyebrow: "From our hearts to yours",
    title: "Come for the wedding. Stay in our memories.",
    message:
      "Thank you for being part of our story. We look forward to celebrating with you.",
    contactLabel: "Get in touch",
    email: "",
    phone: "",
    brand: "An invitation by Momentia",
    homeLabel: "Visit Momentia",
  },
  music: {
    src: "",
    title: "Wedding music",
    volume: 0.25,
    playLabel: "Play wedding music",
    pauseLabel: "Pause wedding music",
    emptyLabel: "Music not selected",
    errorMessage: "The music could not be played. Please try again.",
  },
  controls: {
    label: "Invitation controls",
    pause: "Pause animations",
    resume: "Resume animations",
    palette: "Colour theme",
    backToTop: "Back to the beginning",
  },
};
