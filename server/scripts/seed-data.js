const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&h=800&q=75`;

const range = (from, to) =>
  Array.from({ length: to - from }, (_, i) => `${String(from + i).padStart(2, "0")}:00`);

export const seedFacilities = [
  {
    name: "Greenline Turf",
    facility_type: "Football",
    image: photo("1701277050203-eabfa03e64eb"),
    location: "Mirpur 11, Dhaka",
    price_per_hour: 2200,
    capacity: 14,
    available_slots: [...range(6, 11), ...range(15, 24)],
    description:
      "A fenced five-a-side turf with a fresh infill top-up every season, so the ball rolls true and your knees survive a slide. Floodlit from sunset. Bibs and one match ball come with every booking.",
  },
  {
    name: "Shuttle House",
    facility_type: "Badminton",
    image: photo("1783266503722-973f579d9b5a"),
    location: "Banani Road 17, Dhaka",
    price_per_hour: 650,
    capacity: 4,
    available_slots: [...range(6, 12), ...range(16, 23)],
    description:
      "Cushioned blue mats, dark walls and side lighting, so you never lose the shuttle in the glare. Racket hire and restringing at the front desk. Non-marking shoes only, please.",
  },
  {
    name: "Lakeside Lanes",
    facility_type: "Swimming",
    image: photo("1560090964-cc7c8bfb293e"),
    location: "Gulshan 2, Dhaka",
    price_per_hour: 900,
    capacity: 6,
    available_slots: [...range(6, 10), ...range(16, 21)],
    description:
      "One reserved 25-metre lane in a filtered outdoor pool. Share it with your training group or have it to yourself. A lifeguard is on deck at all times. Lockers and hot showers included.",
  },
  {
    name: "Baseline Tennis Club",
    facility_type: "Tennis",
    image: photo("1567220720374-a67f33b2a6b9"),
    location: "Ramna, Dhaka",
    price_per_hour: 1200,
    capacity: 4,
    available_slots: [...range(6, 11), ...range(15, 21)],
    description:
      "A medium-pace acrylic hard court with a windscreen on the long side. Quiet in the mornings, floodlit in the evenings. A ball machine can be booked at reception.",
  },
  {
    name: "Rim & Glass Gym",
    facility_type: "Basketball",
    image: photo("1531124042451-f3ba1765072c"),
    location: "Lalmatia, Dhaka",
    price_per_hour: 1800,
    capacity: 12,
    available_slots: [...range(8, 12), ...range(14, 22)],
    description:
      "An indoor hardwood floor with glass backboards and breakaway rims. Tall windows keep it bright by day. There is a scoreboard for proper games and bench seating for a small crowd.",
  },
  {
    name: "Twenty-Two Yards",
    facility_type: "Cricket",
    image: photo("1761757106344-441482b56693"),
    location: "Uttara Sector 7, Dhaka",
    price_per_hour: 800,
    capacity: 8,
    available_slots: [...range(7, 12), ...range(15, 21)],
    description:
      "A full-length practice strip on artificial turf that takes spin and gives honest bounce. Bring your own bats. Stumps, a sidearm thrower and a bucket of balls are provided.",
  },
  {
    name: "Floodlight Field",
    facility_type: "Football",
    image: photo("1711447395363-5595964fd7ab"),
    location: "Bashundhara R/A, Dhaka",
    price_per_hour: 3500,
    capacity: 22,
    available_slots: range(16, 24),
    description:
      "A full-size natural grass pitch for eleven-a-side evenings. Four floodlight towers, two covered dugouts and parking for forty cars. The groundsman closes it after heavy rain.",
  },
  {
    name: "Bluewall Badminton",
    facility_type: "Badminton",
    image: photo("1775993167393-f2add1f8eec2"),
    location: "Dhanmondi 27, Dhaka",
    price_per_hour: 500,
    capacity: 4,
    available_slots: range(7, 22),
    description:
      "A roomy hall with a high ceiling, so your clears never touch a beam. Good for beginners and regular doubles groups. Drinking water and a changing room are on the same floor.",
  },
  {
    name: "Riverlight Pool",
    facility_type: "Swimming",
    image: photo("1782958995190-75701221aab4"),
    location: "Baridhara, Dhaka",
    price_per_hour: 1100,
    capacity: 6,
    available_slots: [...range(6, 11), ...range(17, 22)],
    description:
      "An indoor lane kept at 27 degrees all year, with daylight along one side. Kickboards and pull buoys are free to borrow. Women-only hours run every morning until eight.",
  },
  {
    name: "Red Clay Courts",
    facility_type: "Tennis",
    image: photo("1554068865-24cecd4e34b8"),
    location: "Gulshan 1, Dhaka",
    price_per_hour: 1500,
    capacity: 4,
    available_slots: [...range(6, 10), ...range(16, 19)],
    description:
      "One of the few clay courts in the city, brushed and watered before each session. Slower bounce, longer rallies, easier on the joints. Clay-court shoes are recommended.",
  },
  {
    name: "Skyline Court",
    facility_type: "Basketball",
    image: photo("1774599467191-04e2c399a117"),
    location: "Tejgaon, Dhaka",
    price_per_hour: 1400,
    capacity: 10,
    available_slots: [...range(6, 10), ...range(16, 22)],
    description:
      "A rooftop court with a view across the city and a tall fence, so nobody has to fetch the ball from the street. Best after four, when the building shades half the floor.",
  },
  {
    name: "Middle Stump Nets",
    facility_type: "Cricket",
    image: photo("1759733841123-b8e1d75ee45c"),
    location: "Mirpur 2, Dhaka",
    price_per_hour: 1000,
    capacity: 10,
    available_slots: [...range(8, 12), ...range(14, 18)],
    description:
      "Natural turf practice wickets, rolled every morning. Book one for your whole squad and rotate batters. A bowling machine is available on request.",
  },
];
