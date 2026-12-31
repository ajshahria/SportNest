import { ObjectId } from "mongodb";
import { ACTIVE_STATUSES, bookings, facilities } from "./db.js";
import { slotsFrom, timeRange, venueNow } from "./slots.js";

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&h=800&q=75`;

// The first two belong to the visitor. The third belongs to a made-up owner, so the
// visitor's own bookings are at someone else's place.
const turf = {
  name: "Demo Turf",
  facility_type: "Football",
  image: photo("1701277050203-eabfa03e64eb"),
  location: "Mohammadpur, Dhaka",
  price_per_hour: 2000,
  capacity: 12,
  available_slots: [...slotsFrom("06:00", 5), ...slotsFrom("15:00", 8)],
  description:
    "A sample five-a-side turf that belongs to your demo account. Change its details, book an hour yourself, or delete it. Nobody else can see it.",
};
const hall = {
  name: "Demo Badminton Hall",
  facility_type: "Badminton",
  image: photo("1775993167393-f2add1f8eec2"),
  location: "Dhanmondi 8, Dhaka",
  price_per_hour: 600,
  capacity: 4,
  available_slots: slotsFrom("07:00", 15),
  description:
    "A sample indoor court that belongs to your demo account. Change its details, book an hour yourself, or delete it. Nobody else can see it.",
};
const tennis = {
  name: "Northside Tennis (demo)",
  facility_type: "Tennis",
  image: photo("1567220720374-a67f33b2a6b9"),
  location: "Uttara Sector 4, Dhaka",
  price_per_hour: 1200,
  capacity: 4,
  available_slots: [...slotsFrom("06:00", 5), ...slotsFrom("15:00", 6)],
  description:
    "A sample hard court run by a made-up owner, so you can try booking someone else's place. Nobody else can see it.",
};

const player = (user_name) => ({
  user_name,
  user_email: `${user_name.toLowerCase().replace(" ", ".")}@player.example`,
});
const nusrat = player("Nusrat Jahan");
const tanvir = player("Tanvir Hasan");
const sadia = player("Sadia Islam");
const farhan = player("Farhan Ahmed");

/** Today at the venues plus `days`, as YYYY-MM-DD. */
function dayFromToday(days) {
  const date = new Date(`${venueNow().date}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Fills a new demo account. `demo` is what auth.api.startDemo() returned. */
export async function createDemoData({ email, demo_expires_at }) {
  const marks = { demo_user: email, demo_expires_at };
  const visitor = { user_email: email };
  const created_at = new Date();

  const addFacility = (details, owner_email) => ({
    _id: new ObjectId(),
    ...details,
    owner_email,
    booking_count: 0,
    created_at,
    ...marks,
  });
  const myTurf = addFacility(turf, email);
  const myHall = addFacility(hall, email);
  const northside = addFacility(tennis, "northside@venue.example");

  // Nothing is planned for today, so no booking has already started.
  const allBookings = [
    [myTurf, nusrat, 1, "18:00", 2, "pending"],
    [myHall, tanvir, 2, "19:00", 1, "pending"],
    [myTurf, sadia, 3, "20:00", 1, "pending"],
    [myTurf, farhan, 2, "17:00", 2, "confirmed"],
    [myHall, nusrat, -3, "18:00", 1, "confirmed"],
    [northside, visitor, 2, "16:00", 1, "confirmed"],
    [northside, visitor, 5, "17:00", 2, "pending"],
    [northside, visitor, -4, "07:00", 1, "confirmed"],
  ].map(([facility, who, days, start, hours, status]) => ({
    facility_id: facility._id,
    facility_name: facility.name,
    facility_type: facility.facility_type,
    facility_image: facility.image,
    facility_location: facility.location,
    ...who,
    booking_date: dayFromToday(days),
    time_slot: timeRange(start, hours),
    slots: slotsFrom(start, hours),
    hours,
    total_price: facility.price_per_hour * hours,
    status,
    created_at,
    ...marks,
  }));
  for (const { facility_id, status } of allBookings) {
    const facility = [myTurf, myHall, northside].find(({ _id }) => _id === facility_id);
    if (ACTIVE_STATUSES.includes(status)) facility.booking_count += 1;
  }

  await facilities.insertMany([myHall, myTurf, northside]);
  await bookings.insertMany(allBookings);
}
