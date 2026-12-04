// Everything the site says about Noppakun and the work. Edit text here.
// Facts come from the PDF portfolio and from text visible in the artwork.
(function (root) {
  var owner = {
    name: "Noppakun Khunrach",
    nickname: "Nop",
    role: "Character Designer",
    city: "Bangkok",
    email: "noppakun.gem@gmail.com",
    year: 2026,
  };

  var categories = [
    { id: "character", label: "Character Design" },
    { id: "key-visual", label: "Key Visual" },
    { id: "social-media", label: "Social Media" },
    { id: "illustration", label: "Illustration" },
    { id: "storyboard", label: "Storyboard" },
  ];

  function art(img, caption, full) {
    var item = { img: img, caption: caption };
    if (full) item.full = full;
    return item;
  }

  function page(layout, items, heading) {
    var result = { layout: layout, items: items };
    if (heading) result.heading = heading;
    return result;
  }

  function frames(name, count, label) {
    var list = [];
    for (var i = 1; i <= count; i++) list.push(art(name + "-" + i, label + ", frame " + i));
    return list;
  }

  // The order here is the order of the 2-row grid.
  var books = [
    {
      id: "osca",
      title: "Osca is an Orca",
      category: "character",
      kicker: "Character Design",
      theme: "osca",
      coverTitle: "Osca is\nan Orca",
      coverSub: "A little orca with a big world to see",
      coverArt: ["osca-cutout", "osca-logo"],
      hero: "osca-cutout",
      facts: [
        { value: "1st", label: "place, licensing workshop" },
        { value: "Hong Kong", label: "licensing show" },
        { value: "Thailand", label: "represented" },
      ],
      summary: "A little orca who sees the world with optimism.",
      description:
        "Osca is a little orca who sees the world with optimism and is friendly to other animals. Osca travels with a little chick buddy to swap cultures with animals all over the world. The dream is to reach every corner of the planet, on land or in the water. The character won 1st place in a Character Licensing Workshop. Then I represented Thailand to showcase it at the Hong Kong International Licensing Show.",
      pages: [
        page("single", [art("osca-sheet", "Character sheet with color chart and front, side and back views")]),
        page("duo", [art("osca-booth", "At my Osca booth"), art("osca-merch", "Osca stationery and standees")]),
        page("duo", [
          art("osca-hktdc", "Hong Kong International Licensing Show"),
          art("osca-hall", "The licensing show floor"),
        ]),
        page("quad", [
          art("ga-scarf", "Osca in a red scarf"),
          art("ga-float", "Osca floating on a swim ring"),
          art("ga-sunset", "Osca on a rooftop at sunset"),
          art("ga-rainbow", "Osca under a rainbow"),
        ]),
      ],
    },
    {
      id: "nawa",
      title: "Nawa Nawa",
      category: "character",
      kicker: "Character Design",
      theme: "ghost",
      coverTitle: "Nawa\nNawa",
      coverSub: "Unleashing the Art of Thai Ghosts",
      coverArt: ["ghost-hero"],
      hero: "ghost-hero",
      facts: [
        { value: "1 of 10", label: "winners from Thailand" },
        { value: "Japan", label: "shared Thai ghost characters" },
      ],
      summary: "A guardian spirit for boats and for anyone who feels lost.",
      description:
        "Thai boat crews have long believed that a sacred spirit called Mae Ya Nang lives in every boat and protects it. I drew on that belief to create Nawa Nawa as a new kind of guardian. Nawa Nawa also guides people who feel lost back toward light and hope. For Unleashing the Art of Thai Ghosts, I was selected as 1 of 10 representatives from Thailand to share insights on Thai ghost characters in Japan.",
      pages: [
        page("duo", [
          art("ghost-turnaround", "Front, side and back views of Nawa Nawa"),
          art("ga-ghost-swim", "Nawa Nawa swimming at sea"),
        ]),
        page("single", [art("ghost-group", "With the Unleashing the Art of Thai Ghosts group")]),
        page("duo", [
          art("ghost-table", "At my display table"),
          art("ghost-merch", "Nawa Nawa standees, cup and concept boards"),
        ]),
        page("single", [art("ghost-booth", "Beside the Idea Story exhibit")]),
      ],
    },
    {
      id: "mascot",
      title: "WorldSkills ASEAN Mascot",
      category: "character",
      kicker: "Mascot Design",
      theme: "mascot",
      coverTitle: "ASEAN\nMascot",
      coverSub: "WorldSkills Bangkok 2018",
      coverArt: ["mascot-elephant"],
      hero: "mascot-elephant",
      facts: [
        { value: "1st", label: "place, mascot contest" },
        { value: "2018", label: "WorldSkills ASEAN Bangkok" },
        { value: "12th", label: "ASEAN Skills Competition" },
      ],
      summary: "An elephant mascot for Bangkok 2018.",
      description:
        "I designed a mascot based on an elephant because the elephant is Thailand's national animal. The design won 1st place in the mascot design contest for WorldSkills ASEAN Bangkok 2018. The contest sheet shows the mascot on shirts, a cup and cards.",
      pages: [
        page("single", [art("mascot-sheet", "Contest sheet with the mascot and mockups")]),
        page("single", [art("mascot-ceremony", "Award ceremony for the mascot design contest")]),
        page("duo", [
          art("mascot-elephant", "The elephant mascot in motion"),
          art("mascot-goods", "Mockups on shirts, a cup and cards"),
        ]),
      ],
    },
    {
      id: "friends",
      title: "Osca and Friends",
      category: "illustration",
      kicker: "Illustration",
      theme: "gallery",
      coverTitle: "Osca &\nFriends",
      coverSub: "Illustration gallery",
      coverArt: [
        "ga-newyear", "ga-orange", "ga-whaleshark",
        "ga-dragon", "ga-scarf", "ga-halloween",
        "ga-sunset", "ga-supper", "ga-float",
      ],
      hero: "ga-chick",
      facts: [
        { value: "17", label: "illustrations" },
        { value: "Nop", label: "signature" },
      ],
      summary: "Greetings, holidays and quiet days with Osca.",
      description:
        "A gallery of my illustrations of Osca and friends. It moves from Christmas and New Year greetings to Halloween, International Whale Shark Day and a long day at the laptop.",
      pages: [
        page("quad", [
          art("ga-christmas", "Osca with a Christmas tree hat and a gift"),
          art("ga-newyear", "Happy New Year 2022 with Osca"),
          art("ga-halloween", "Happy Halloween"),
          art("ga-whaleshark", "International Whale Shark Day, August 30"),
        ]),
        page("quad", [
          art("ga-dragon", "Osca dressed as a dragon beside an oarfish"),
          art("ga-orange", "Osca as an orange"),
          art("ga-boot", "Osca nibbling a boot"),
          art("ga-goodboy", "Good boy, with a baby shark"),
        ]),
        page("quad", [
          art("ga-green", "A green Osca"),
          art("ga-hearts", "Osca on a swing with hearts and clownfish"),
          art("ga-treasure", "Osca carrying a box of treats"),
          art("ga-icecream", "Osca with an ice cream hat"),
        ]),
        page("quad", [
          art("ga-flamingo", "Two Oscas on swim rings"),
          art("ga-laptop", "Osca working on a laptop"),
          art("ga-watermelon", "Osca with watermelon and vegetable friends"),
          art("ga-supper", "A long table supper with animal friends"),
        ]),
      ],
    },
    {
      id: "greetings",
      title: "Maps and Greetings",
      category: "illustration",
      kicker: "Illustration",
      theme: "yell",
      coverTitle: "Maps &\nGreetings",
      coverSub: "Handbook, maps, banners and cards",
      coverArt: ["il-yell-handbook"],
      hero: "il-yell-handbook",
      facts: [
        { value: "8", label: "pieces" },
        { value: "2022 to 2024", label: "greeting cards" },
      ],
      summary: "Isometric maps, a handbook and greeting cards.",
      description:
        "Illustrations for a Yell handbook and office guide, an isometric location map for KOMEHYO at Central Department Store, an underwater banner and greeting cards for New Year 2022 to 2024 and the 2023 Moon Festival.",
      pages: [
        page("duo", [
          art("il-yell-office", "Yell office guide: On Ground Office"),
          art("il-central-map", "KOMEHYO location map at Central Department Store, centralwOrld"),
        ]),
        page("stack", [
          art("il-ocean-1", "Underwater world banner, left part", "il-ocean"),
          art("il-ocean-2", "Underwater world banner, middle part", "il-ocean"),
          art("il-ocean-3", "Underwater world banner, right part", "il-ocean"),
        ], "Underwater world"),
        page("quad", [
          art("il-ny2024", "Happy New Year 2024, the Golden Dragon Year"),
          art("il-ny2023", "Happy 2023: New Journey Awaits"),
          art("il-ny2022", "Happy New Year 2022"),
          art("il-moon", "Moon Festival 2023"),
        ]),
        page("single", [art("il-yell-handbook", "Yell handbook cover")]),
      ],
    },
    {
      id: "portraits",
      title: "Portrait Paintings",
      category: "illustration",
      kicker: "Illustration",
      theme: "portraits",
      coverTitle: "Portrait\nPaintings",
      coverSub: "Portrait studies",
      coverArt: ["pt-car"],
      hero: "pt-car",
      facts: [
        { value: "5", label: "portraits" },
        { value: "Nop", label: "signature" },
      ],
      summary: "Portrait studies signed Nop.",
      description:
        "Portrait paintings signed Nop. The set includes studies inspired by Call Me by Your Name and One Piece.",
      pages: [
        page("single", [art("pt-car", "Portrait of a young man at a car window")]),
        page("single", [art("pt-lace", "Portrait in an open lace shirt")]),
        page("single", [art("pt-blue", "Portrait in a blue suit")]),
        page("single", [art("pt-hair", "Portrait with long black hair")]),
        page("single", [art("ga-portrait", "Portrait in a patterned jacket")]),
      ],
    },
    {
      id: "food",
      title: "Key Visuals: Food and Drink",
      category: "key-visual",
      kicker: "Key Visual",
      theme: "kvfood",
      coverTitle: "Food &\nDrink",
      coverSub: "Key visuals, volume 1",
      coverArt: ["kv-cp-tomyum"],
      hero: "kv-cp-tomyum",
      facts: [
        { value: "5", label: "key visuals" },
        { value: "5", label: "brands" },
      ],
      summary: "Coconut water, noodles and beer, ready to shelve.",
      description:
        "Key visuals for Chabaa Coco coconut water, CP shrimp wonton noodles, the CP and MK suki soup bowl, Chang Classic beer and Namkhong. My portfolio lists this work under branding, visual identity and social media.",
      pages: [
        page("single", [art("kv-chabaa", "Chabaa Coco coconut water")]),
        page("single", [art("kv-cp-tomyum", "CP shrimp wonton noodles, tom yum flavor")]),
        page("single", [art("kv-cp-mk", "CP and MK shrimp wonton noodles in suki soup")]),
        page("duo", [art("kv-chang", "Chang Classic: Symphony No. 30"), art("kv-namkhong", "Namkhong")]),
      ],
    },
    {
      id: "campaigns",
      title: "Key Visuals: Campaigns",
      category: "key-visual",
      kicker: "Key Visual",
      theme: "kvcampaign",
      coverTitle: "Big\nCampaigns",
      coverSub: "Key visuals, volume 2",
      coverArt: ["kv-terminal21"],
      hero: "kv-terminal21",
      facts: [
        { value: "7", label: "key visuals" },
        { value: "2023", label: "Steps for the Future" },
      ],
      summary: "Sales, insurance, care and concerts.",
      description:
        "Campaign visuals for the Terminal 21 mid year sale, a PTT cooking gas Gold Seal QR promotion, Biosafety toothbrushes, FWD and SCB insurance, the Steps for the Future showcase and concert, eau de BLUE deodorant and Siang Pure herbal lozenges.",
      pages: [
        page("single", [art("kv-terminal21", "Terminal 21 Mid Year Sale: Bite the price")]),
        page("single", [art("kv-ptt-gold", "PTT cooking gas Gold Seal QR promotion")]),
        page("single", [art("kv-fwd-scb", "FWD and SCB insurance")]),
        page("duo", [
          art("kv-biosafety", "Biosafety toothbrushes"),
          art("kv-siangpure", "Siang Pure herbal lozenges"),
        ]),
        page("single", [art("kv-steps", "Steps for the Future showcase and concert, November 25, 2023")]),
        page("single", [art("kv-eaude", "eau de BLUE roll-on deodorant")]),
      ],
    },
    {
      id: "wellness",
      title: "Social Media: Health and Wellness",
      category: "social-media",
      kicker: "Social Media",
      theme: "health",
      coverTitle: "Feel\nGood\nPosts",
      coverSub: "Health and wellness",
      coverArt: ["sm-bio-energy"],
      hero: "sm-bio-energy",
      facts: [
        { value: "4", label: "posts" },
        { value: "3", label: "brands" },
      ],
      summary: "Posts that make a healthy habit easy to read.",
      description:
        "Social media posts for Biosafety, Angoon soybean oil and CP FI-IT. They range from new year wellbeing tips to a fitness guide for the Bangsaen21 run.",
      pages: [
        page("single", [art("sm-bio-newyear", "Biosafety: Happy New Year, Happy New Me")]),
        page("single", [art("sm-bio-energy", "Biosafety: an energy boost for tired days")]),
        page("single", [art("sm-angoon-fats", "Angoon soybean oil: the good fats")]),
        page("single", [art("sm-cpfiit", "CP FI-IT: how to get fit for the Bangsaen21 run")]),
      ],
    },
    {
      id: "living",
      title: "Social Media: Food and Living",
      category: "social-media",
      kicker: "Social Media",
      theme: "living",
      coverTitle: "Fresh\nFinds",
      coverSub: "Food and living",
      coverArt: ["sm-granola"],
      hero: "sm-granola",
      facts: [
        { value: "5", label: "visuals" },
        { value: "3", label: "brands" },
      ],
      summary: "Fruit guides, coffee points and kitchen fortunes.",
      description:
        "Social media visuals for Lotus's Privé fruit and granola guides, Café Amazon Fair Points and an Angoon soybean oil fortune post.",
      pages: [
        page("single", [art("sm-lotus-tips", "Lotus's Privé: 3 fruits imported from New Zealand")]),
        page("quad", [
          art("sm-apple", "Lotus's Privé: apple guide"),
          art("sm-persimmon", "Lotus's Privé: persimmon guide"),
          art("sm-kiwi", "Lotus's Privé: kiwi guide"),
        ], "Pick 3 fruits"),
        page("single", [art("sm-granola", "Lotus's Privé: granola berry bowl")]),
        page("single", [art("sm-amazon", "Café Amazon: collect Fair Points")]),
        page("single", [art("sm-angoon-fortune", "Angoon: your fortune from your favorite dish")]),
      ],
    },
    {
      id: "energy",
      title: "Social Media: Energy and Fuel",
      category: "social-media",
      kicker: "Social Media",
      theme: "energy",
      coverTitle: "Fuel &\nFortune",
      coverSub: "Energy and fuel",
      coverArt: ["sm-tarot-world"],
      hero: "sm-wallpapers",
      facts: [
        { value: "7", label: "visuals" },
        { value: "PTT", label: "stations and cooking gas" },
      ],
      summary: "Tarot wallpapers, fuel cards and a street food campaign.",
      description:
        "Campaign and social media visuals for PTT Station, the OR Fill and Go card, a fuel privilege card and PTT cooking gas. The set also holds phone wallpapers and the Wok of Mouth street food campaign.",
      pages: [
        page("single", [art("sm-wok", "Wok of Mouth: saving street food through word of mouth")]),
        page("single", [art("sm-wallpapers", "PTT cooking gas phone wallpaper giveaway")]),
        page("pair", [
          art("sm-tarot-magician", "The Magician wallpaper"),
          art("sm-tarot-world", "The World wallpaper"),
        ]),
        page("single", [art("sm-fillgo", "OR Fill and Go card with KBank")]),
        page("single", [art("sm-privilege", "Privilege fuel gift card")]),
        page("single", [art("sm-pttstation", "PTT Station questions and answers")]),
      ],
    },
    {
      id: "storyboards",
      title: "Storyboards",
      category: "storyboard",
      kicker: "Storyboard",
      theme: "storyboard",
      coverTitle: "Storyboards",
      coverSub: "Frame by frame",
      coverArt: ["sb-circus-2", "sb-herbal-2", "sb-friends-4"],
      hero: "sb-circus-4",
      facts: [
        { value: "4", label: "storyboards" },
        { value: "21", label: "frames" },
      ],
      summary: "Planning a film one frame at a time.",
      description:
        "Frames from 4 storyboards: a circus performance, a floor plan story, a herbal product spot and a story among friends. I studied film and digital media, and storyboarding is part of my design work.",
      pages: [
        page("six", frames("sb-circus", 5, "Circus storyboard"), "Circus"),
        page("six", frames("sb-designer", 5, "Floor plan storyboard"), "Floor plans"),
        page("six", frames("sb-herbal", 6, "Herbal product storyboard"), "Herbal product"),
        page("six", frames("sb-friends", 5, "Friends storyboard"), "Friends"),
      ],
    },
  ];

  // The order of the books around the oval, chosen so that neighboring covers differ in color.
  var orbitOrder = [
    "osca", "food", "portraits", "wellness", "storyboards", "mascot",
    "nawa", "greetings", "energy", "friends", "campaigns", "living",
  ];

  var about = {
    id: "about",
    title: "Hello, I'm Noppakun",
    kicker: "About",
    theme: "about",
    coverTitle: "Hello,\nI'm Nop",
    coverSub: "Character Designer",
    coverArt: ["me-sky"],
    hero: "me-sky",
    facts: [
      { value: "2018", label: "designing since" },
      { value: "3", label: "awards" },
      { value: "KMITL", label: "film and digital media" },
    ],
    summary: "Character designer in Bangkok.",
    description:
      "I am a character designer in Bangkok. I also work across visual design, storyboards, illustration and editing. I studied film and digital media at King Mongkut's Institute of Technology Ladkrabang, and I have designed at Yell BKK since 2021.",
    pages: [
      page("single", [art("me-city", "Noppakun with a city skyline")]),
      {
        layout: "note",
        heading: "Experience",
        rows: [
          {
            when: "2021 to now",
            what: "Graphic Designer, Yell BKK",
            detail: "Digital media, print and character design, brand identity, visual concepts and storyboards, with clients and teams.",
          },
          { when: "2020 to 2021", what: "Freelancer" },
          {
            when: "2019 to 2020",
            what: "Graphic Designer, Tower Tactic Games",
            detail: "Digital media, print design and content creation.",
          },
          { when: "2018", what: "Graphic Designer, Chatstick", detail: "Digital media, print and character design." },
        ],
      },
      {
        layout: "note",
        heading: "Education and skills",
        rows: [
          {
            when: "2012 to 2015",
            what: "Film and Digital Media",
            detail: "King Mongkut's Institute of Technology Ladkrabang (KMITL)",
          },
        ],
        groups: [
          { label: "Expertise", tags: ["Character Design", "Visual Design", "Storyboard", "Illustration", "Editing"] },
          { label: "Interests", tags: ["Drawing", "Reading", "Writing", "Film", "Animation"] },
        ],
      },
      {
        layout: "note",
        heading: "Awards",
        rows: [
          { when: "1st place", what: "Character Licensing Workshop", detail: "Osca is an Orca, shown in Hong Kong." },
          { when: "1st place", what: "Mascot Design Contest", detail: "WorldSkills ASEAN Bangkok 2018." },
          { when: "1 of 10", what: "Unleashing the Art of Thai Ghosts", detail: "Shared Thai ghost characters in Japan." },
        ],
      },
      {
        layout: "note",
        heading: "Say hello",
        text: "Email me about characters, campaigns, illustration or storyboards.",
        contact: true,
      },
    ],
  };

  var data = { owner: owner, categories: categories, books: books, orbitOrder: orbitOrder, about: about };
  root.NK = root.NK || {};
  root.NK.data = data;
  if (typeof module !== "undefined") module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
