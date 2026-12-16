/* ============================================================
   ENGLISH SITE DATA — Vietnamese Evangelical Church (Singapore)
   Scripture quotations: New International Version (NIV)
   ============================================================ */

window.VEC_DATA = {
  sheet: { url: "" },

  church: {
    name: "Vietnamese Evangelical Church (Singapore)",
    nameEn: "Vietnamese Evangelical Church (Singapore)",
    founded: 1999,
    email: "info@vec.church",
    phone: "+65 9068 3275",
    whatsapp: "",
    facebook: "",
    youtube: "",
    zalo: "",
  },

  location: {
    name: "Vietnamese Evangelical Church (Singapore)",
    address: "Queenstown Baptist Church, 495 Margaret Drive, Singapore 149305",
    floor: "Level 3 (Hall of Hope)",
    note: "Near Queenstown MRT (EW19). Take the lift to Level 3; on-site parking is available.",
    mapUrl: "https://maps.app.goo.gl/NK8UqSdqmQAh9buQ9",
    mapQuery: "Hội Thánh Tin Lành Việt Nam (Singapore), 495 Margaret Dr, Level 3 Hall of Hope, Singapore 149305",
  },

  services: [
    {
      title: "Sunday Worship",
      weekday: 0,
      time: "17:15",
      timeLabel: "5:15 PM",
      durationMin: 120,
      where: "Queenstown Baptist Church — Level 3 (Hall of Hope)",
      heroWhere: "Queenstown Baptist Church",
      desc: "Worship in song, prayer, and preaching of God’s Word in Vietnamese every Sunday afternoon. Live interpretation in English and Mandarin is always available for international guests.",
      icon: "church",
      primary: true,
      overrides: [
        {
          date: "2026-12-20",
          time: "18:00",
          timeLabel: "6:00 PM",
          durationMin: 150,
          where: "Queenstown Baptist Church — Level 4",
          heroWhere: "Queenstown Baptist Church",
          note: "On Sunday 20 December we gather at 6:00 PM (instead of 5:15 PM) — together with the Christmas Sacred Music Night on Level 4.",
        },
      ],
      tag: "Weekly",
    },
    {
      title: "Bible Study",
      weekday: 4,
      time: "20:00",
      timeLabel: "8:00 PM",
      durationMin: 90,
      where: "Online via Zoom",
      desc: "Studying Scripture and praying together every Thursday evening on Zoom.",
      icon: "book",
      primary: false,
      tag: "Weekly",
    },
  ],

  announcements: [],
  events: [
    {
      title: "Christmas Sacred Music Night",
      date: "2026-12-20",
      time: "6:00 – 8:30 PM",
      where: "Queenstown Baptist Church, 495 Margaret Drive, Level 4",
      image: "/uploads/thanh-nhac-giang-sinh-2026.jpg",
      desc: "An evening of Christmas worship hosted by the Vietnamese Evangelical Church (Singapore). This Sunday 20 December we gather at 6:00 PM (instead of the usual 5:15 PM) on Level 4 — everyone is warmly welcome to join us for fellowship, God's Word, and songs of praise this Christmas season.",
    },
  ],
  sermons: [],
  studies: [],
  ministries: [],

  // Daily rotating verses (New International Version — NIV)
  verses: [
    {
      text: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
      ref: "John 3:16",
    },
    {
      text: "Come to me, all you who are weary and burdened, and I will give you rest.",
      ref: "Matthew 11:28",
    },
  ],
};
