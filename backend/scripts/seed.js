require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");

const User = require("../src/models/user.model");
const Client = require("../src/models/client.model");
const Project = require("../src/models/project.model");
const Task = require("../src/models/task.model");
const Quotation = require("../src/models/quotation.model");
const ActivityLog = require("../src/models/activityLog.model");
const Expense = require("../src/models/expense.model");

const DAY = 24 * 60 * 60 * 1000;

const daysFromNow = (days) => {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(11, 0, 0, 0);
  return date;
};

const between = (start, end, fraction) => new Date(start.getTime() + (end.getTime() - start.getTime()) * fraction);

const roundTo = (value, step) => Math.round(value / step) * step;

const PAYMENT_TERMS =
  "Payment: 50% advance, 40% on completion of carpentry, 10% on handover. Prices include material, labour and transport. Valid for 15 days.";

const TEAM = [
  { name: "Ananya Kapoor", email: "admin@studio.com", password: "admin123", designation: "Principal Designer", phone: "9820012345" },
  { name: "Rohan Desai", email: "rohan@studio.com", password: "designer123", designation: "Senior Interior Designer", phone: "9820067890" },
  { name: "Sneha Kulkarni", email: "sneha@studio.com", password: "designer123", designation: "Site Supervisor", phone: "9819045523" },
  { name: "Imran Shaikh", email: "imran@studio.com", password: "designer123", designation: "3D Visualiser", phone: "9867234410" },
  { name: "Pooja Menon", email: "pooja@studio.com", password: "designer123", designation: "Project Manager", phone: "9833561278" },
  { name: "Vikram Patil", email: "vikram@studio.com", password: "designer123", designation: "Procurement and Accounts", phone: "9892340016" },
];

const CLIENTS = [
  { key: "mehta", name: "Rajesh Mehta", email: "rajesh.mehta@gmail.com", phone: "9867012345", address: { street: "Flat 1202, Tower B, Lodha Splendora, Ghodbunder Road", city: "Thane", state: "Maharashtra", pincode: "400615" } },
  { key: "shah", name: "Karan Shah", email: "karan.shah@shahexports.in", phone: "9820456712", address: { street: "12, Gulmohar Road, JVPD Scheme, Juhu", city: "Mumbai", state: "Maharashtra", pincode: "400049" } },
  { key: "iyer", name: "Dr. Lakshmi Iyer", email: "dr.lakshmi@smileclinic.in", phone: "9833218840", address: { street: "Shop 4, Glen Heights, Hiranandani Gardens, Powai", city: "Mumbai", state: "Maharashtra", pincode: "400076" } },
  { key: "bansal", name: "Nikhil Bansal (Brewbean Cafe)", email: "nikhil@brewbean.in", phone: "9930177264", address: { street: "Unit 3, Kamala Mills Compound, Senapati Bapat Marg, Lower Parel", city: "Mumbai", state: "Maharashtra", pincode: "400013" } },
  { key: "nair", name: "Priya Nair (Finlytics Advisors)", email: "priya.nair@finlytics.co.in", phone: "9821563390", address: { street: "5th Floor, The Capital, G Block, Bandra Kurla Complex", city: "Mumbai", state: "Maharashtra", pincode: "400051" } },
  { key: "joshi", name: "Amit Joshi", email: "amit.joshi@outlook.com", phone: "9822340871", address: { street: "Villa 7, Palm Grove, Varsoli Beach Road", city: "Alibaug", state: "Maharashtra", pincode: "402201" } },
  { key: "kulkarni", name: "Meera Kulkarni", email: "meera.kulkarni@gmail.com", phone: "9890234567", address: { street: "B-604, Kumar Primavera, Baner Road", city: "Pune", state: "Maharashtra", pincode: "411045" } },
  { key: "fernandes", name: "Clive Fernandes", email: "clive.fernandes@yahoo.com", phone: "9819923456", address: { street: "Fernandes Villa, 22 Chapel Road, Bandra West", city: "Mumbai", state: "Maharashtra", pincode: "400050" } },
  { key: "sahyadri", name: "Suresh Pawar (Hotel Sahyadri Retreat)", email: "gm@sahyadriretreat.com", phone: "9822011223", address: { street: "Old Mumbai-Pune Highway, Tungarli", city: "Lonavala", state: "Maharashtra", pincode: "410403" } },
  { key: "kapoor", name: "Aditya Kapoor", email: "aditya@kapoorholdings.com", phone: "9821100456", address: { street: "Penthouse 41, Three Sixty West, Annie Besant Road, Worli", city: "Mumbai", state: "Maharashtra", pincode: "400030" } },
  { key: "ivory", name: "Tanya Malhotra (Ivory Boutique)", email: "tanya@ivoryboutique.in", phone: "9930456781", address: { street: "Shop 9, Linking Road, Bandra West", city: "Mumbai", state: "Maharashtra", pincode: "400050" } },
  { key: "desai", name: "Kunal Desai", email: "kunal.desai@gmail.com", phone: "9769012233", address: { street: "Flat 304, Sai Krupa CHS, Four Bungalows, Andheri West", city: "Mumbai", state: "Maharashtra", pincode: "400053" } },
  { key: "agarwal", name: "Rakesh Agarwal", email: "rakesh.agarwal@agarwalsteel.in", phone: "9820877654", address: { street: "Plot 18, Sector 20, Kharghar", city: "Navi Mumbai", state: "Maharashtra", pincode: "410210" } },
  { key: "spice", name: "Farhan Qureshi (Spice Route)", email: "farhan@spiceroute.co.in", phone: "9867554321", address: { street: "Ground Floor, Satra Plaza, Sector 19D, Vashi", city: "Navi Mumbai", state: "Maharashtra", pincode: "400703" } },
  { key: "rao", name: "Venkat Rao", email: "venkat.rao@rediffmail.com", phone: "9821345098", address: { street: "Flat 9B, Godrej Central, RC Marg, Chembur", city: "Mumbai", state: "Maharashtra", pincode: "400071" } },
  { key: "gupta", name: "Neha Gupta", email: "neha.gupta@gmail.com", phone: "9004561230", address: { street: "Flat 1801, Runwal Greens, Mulund West", city: "Mumbai", state: "Maharashtra", pincode: "400080" } },
];

const CATALOG = {
  residential: (p) => [
    ["Modular kitchen, BWP ply with acrylic shutters and quartz top", "Kitchen", "rft", Math.round(14 + p.areaSqft / 250), 4200],
    ["Sliding wardrobes with laminate finish and loft", "Bedrooms", "sqft", p.bedrooms * 60, 1650],
    ["TV unit with fluted panel and back lighting", "Living room", "set", 1, roundTo(60000 + p.areaSqft * 25, 5000)],
    ["Gypsum false ceiling with cove lighting", "All rooms", "sqft", roundTo(p.areaSqft * 0.7, 10), 145],
    ["Electrical rewiring, switches and light fixtures", "All rooms", "lumpsum", 1, roundTo(p.areaSqft * 140, 5000)],
    ["Wall painting, Asian Paints Royale Luxury Emulsion", "All rooms", "sqft", roundTo(p.areaSqft * 3, 50), 34],
    ["Loose furniture: sofa set, dining set and beds", "All rooms", "lumpsum", 1, roundTo(p.areaSqft * 230, 5000)],
    ["Curtains, sheers and roller blinds", "All rooms", "lumpsum", 1, roundTo(p.areaSqft * 50, 1000)],
    ["Design fee and site supervision", "", "lumpsum", 1, roundTo(p.areaSqft * 160, 5000)],
  ],
  office: (p) => [
    ["Linear workstations with storage pedestals", "Open office", "piece", Math.round(p.areaSqft / 65), 38000],
    ["Toughened glass partitions for cabins", "Cabins", "sqft", roundTo(p.areaSqft * 0.15, 10), 1150],
    ["Conference table with 12 ergonomic chairs", "Conference room", "set", 1, 245000],
    ["Grid false ceiling with acoustic tiles", "All areas", "sqft", roundTo(p.areaSqft * 0.9, 10), 125],
    ["Carpet tiles, Interface collection", "Open office", "sqft", roundTo(p.areaSqft * 0.75, 10), 95],
    ["Electrical, data cabling and LED panels", "All areas", "lumpsum", 1, roundTo(p.areaSqft * 190, 5000)],
    ["Pantry counter with tall storage", "Pantry", "set", 1, 185000],
    ["Design fee and project management", "", "lumpsum", 1, roundTo(p.areaSqft * 130, 5000)],
  ],
  restaurant: (p) => [
    ["Bar counter with stone top and back bar shelving", "Bar", "rft", 24, 9500],
    ["Seating: booths, chairs and tables", "Dining area", "set", Math.round(p.areaSqft / 18), 9800],
    ["Kitchen exhaust hood and ducting", "Kitchen", "lumpsum", 1, roundTo(p.areaSqft * 160, 5000)],
    ["Feature wall cladding, exposed brick and wood", "Dining area", "sqft", roundTo(p.areaSqft * 0.3, 10), 650],
    ["Decorative and track lighting", "All areas", "lumpsum", 1, roundTo(p.areaSqft * 260, 5000)],
    ["Vitrified flooring, matte finish", "All areas", "sqft", roundTo(p.areaSqft, 10), 210],
    ["Facade and signage", "Entrance", "lumpsum", 1, 95000],
    ["Design fee and site supervision", "", "lumpsum", 1, roundTo(p.areaSqft * 140, 5000)],
  ],
  hotel: (p) => [
    ["Guest room refurbishment package (bed, wardrobe, desk, lights)", "Guest rooms", "set", 12, 420000],
    ["Lobby and reception refurbishment", "Lobby", "lumpsum", 1, 950000],
    ["Corridor carpets with underlay", "Corridors", "sqft", roundTo(p.areaSqft * 0.2, 10), 185],
    ["Bathroom vanity and sanitaryware upgrade", "Guest rooms", "set", 12, 95000],
    ["Wall painting and texture finish", "All areas", "sqft", roundTo(p.areaSqft * 2.5, 50), 36],
    ["Design fee and project management", "", "lumpsum", 1, roundTo(p.areaSqft * 90, 5000)],
  ],
  retail: (p) => [
    ["Display shelving with brass trims", "Shop floor", "rft", Math.round(p.areaSqft / 14), 6500],
    ["Cash counter with storage", "Shop floor", "set", 1, 115000],
    ["Trial rooms with mirrors and lighting", "Trial rooms", "set", 2, 68000],
    ["Track and accent lighting", "Shop floor", "lumpsum", 1, roundTo(p.areaSqft * 310, 5000)],
    ["Engineered wood flooring", "Shop floor", "sqft", roundTo(p.areaSqft, 10), 240],
    ["Facade and illuminated signage", "Entrance", "lumpsum", 1, 175000],
    ["Design fee and site supervision", "", "lumpsum", 1, roundTo(p.areaSqft * 150, 5000)],
  ],
  clinic: (p) => [
    ["Reception desk with Corian top", "Reception", "set", 1, 145000],
    ["Treatment cabins with glass partitions", "Treatment rooms", "set", 3, 185000],
    ["Waiting area seating", "Waiting area", "set", 1, 95000],
    ["Anti-bacterial vinyl flooring", "All areas", "sqft", roundTo(p.areaSqft, 10), 260],
    ["False ceiling and clinical lighting", "All areas", "sqft", roundTo(p.areaSqft * 0.9, 10), 210],
    ["Plumbing for dental chairs and sterilisation room", "Treatment rooms", "lumpsum", 1, 160000],
    ["Design fee and site supervision", "", "lumpsum", 1, roundTo(p.areaSqft * 170, 5000)],
  ],
};

const RESIDENTIAL_TASKS = [
  ["Site measurement and photographs", "Measure all rooms, note beams, windows and plumbing points."],
  ["Requirement meeting with client", "Discuss family needs, storage, budget and preferred style."],
  ["Space planning and furniture layout", "Prepare 2D layout options for all rooms."],
  ["Mood board and material palette", "Shortlist laminates, fabrics, tiles and colour scheme."],
  ["3D renders for client approval", "Render living, kitchen and master bedroom views."],
  ["Final working drawings and BOQ", "Issue carpentry, electrical and ceiling drawings to site."],
  ["Civil, plumbing and electrical changes", "Shift points as per approved layout."],
  ["False ceiling and cove lighting", "Gypsum ceiling with profile lights in living and bedrooms."],
  ["Modular kitchen installation", "Carcass, shutters, hardware and countertop fixing."],
  ["Wardrobes and TV unit carpentry", "Check finish, edge banding and hardware alignment."],
  ["Painting and wall finishes", "Two coats of emulsion after putty and primer."],
  ["Curtains, rugs and decor styling", "Install curtain tracks and place decor items."],
  ["Deep cleaning and snag list", "Walk through every room and close all snags."],
  ["Handover walkthrough with client", "Hand over keys, warranty cards and maintenance guide."],
];

const COMMERCIAL_TASKS = [
  ["Site survey and existing condition report", "Survey MEP services, ceiling height and structure."],
  ["Brief and workflow study with client team", "Understand headcount, zones and brand guidelines."],
  ["Zoning plan and furniture layout", "Plan circulation, seating and service areas."],
  ["Brand-aligned concept and material board", "Present concept, finishes and lighting direction."],
  ["3D walkthrough for approval", "Render key areas for management sign-off."],
  ["Society and landlord approvals", "Submit drawings and get NOC before work starts."],
  ["Working drawings and BOQ", "Issue tender drawings and finalise vendors."],
  ["MEP, HVAC and data cabling", "Coordinate electrical, AC and network contractors."],
  ["Ceiling, flooring and partitions", "Execute ceiling grid, flooring and glass partitions."],
  ["Furniture and fixture installation", "Install counters, seating and custom joinery."],
  ["Lighting, signage and branding", "Fix lighting, facade signage and graphics."],
  ["Snag list and final cleaning", "Close snags with each contractor."],
  ["Handover and as-built drawings", "Share as-built drawings and warranties."],
];

const EXPENSES = [
  [0.3, "material", "Plywood and laminates", "Century Ply dealer, Kurla", 0.13],
  [0.32, "labour", "Civil and tiling labour", "Ganesh Constructions", 0.06],
  [0.35, "material", "Electrical wires, switches and conduits", "Shree Electricals, Lamington Road", 0.05],
  [0.42, "services", "False ceiling work (Gyproc)", "Saint-Gobain Gyproc applicator", 0.05],
  [0.45, "transport", "Material transport to site", "Tempo hire", 0.01],
  [0.5, "labour", "Carpenter labour, first running bill", "Ramesh Suthar and team", 0.07],
  [0.55, "material", "Hardware and fittings", "Hettich dealer, Andheri", 0.04],
  [0.62, "material", "Countertops and stone", "Kishangarh Marble House", 0.04],
  [0.7, "labour", "Carpenter labour, second running bill", "Ramesh Suthar and team", 0.06],
  [0.75, "material", "Paint and putty", "Asian Paints dealer", 0.03],
  [0.8, "furniture", "Loose furniture order", "Urban Ladder Business", 0.12],
  [0.85, "labour", "Painting labour", "Shinde Painting Works", 0.03],
  [0.9, "furniture", "Curtains and soft furnishings", "D'Decor studio", 0.04],
  [0.95, "services", "Deep cleaning before handover", "Helpling cleaning services", 0.005],
  [0.97, "other", "Site miscellaneous and petty cash", "Site petty cash", 0.006],
];

const PROJECTS = [
  { key: "mehtaHome", client: "mehta", designer: 1, title: "Mehta 3BHK, Thane", catalog: "residential", bedrooms: 3, propertyType: "apartment", style: "contemporary", status: "in_progress", priority: "high", areaSqft: 1250, start: -45, end: 45, spendFactor: 1.35, location: "Lodha Splendora, Thane", rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Kids bedroom", "Guest bedroom"], description: "Complete interiors for a new 3BHK: modular kitchen, wardrobes, false ceiling, TV unit and painting." },
  { key: "shahHome", client: "shah", designer: 0, title: "Shah Residence, Juhu", catalog: "residential", bedrooms: 2, propertyType: "bungalow", style: "modern", status: "design", priority: "medium", areaSqft: 1800, start: -12, end: 80, spendFactor: 1.3, location: "JVPD Scheme, Juhu", rooms: ["Living room", "Dining", "Foyer", "Master bedroom", "Guest bedroom"], description: "Renovation of the ground floor: Italian marble flooring, feature TV wall, cove lighting and new dining unit." },
  { key: "clinic", client: "iyer", designer: 4, title: "Smile Dental Clinic, Powai", catalog: "clinic", propertyType: "other", style: "minimalist", status: "completed", priority: "medium", areaSqft: 900, start: -150, end: -30, spendFactor: 1.4, location: "Hiranandani Gardens, Powai", rooms: ["Reception", "Waiting area", "Treatment rooms", "Sterilisation room", "Doctor cabin"], description: "Clean, calm dental clinic with three treatment cabins, sterilisation room and a bright waiting area." },
  { key: "cafe", client: "bansal", designer: 0, title: "Brewbean Cafe, Lower Parel", catalog: "restaurant", propertyType: "restaurant", style: "industrial", status: "approved", priority: "high", areaSqft: 1400, start: -25, end: 60, spendFactor: 1.3, location: "Kamala Mills, Lower Parel", rooms: ["Dining area", "Bar", "Kitchen", "Washrooms"], description: "Industrial style specialty coffee cafe with exposed brick, bar counter and 50 covers." },
  { key: "office", client: "nair", designer: 1, title: "Finlytics Office, BKC", catalog: "office", propertyType: "office", style: "minimalist", status: "in_progress", priority: "high", areaSqft: 4200, start: -60, end: 30, spendFactor: 1.38, location: "The Capital, Bandra Kurla Complex", rooms: ["Reception", "Open office", "Cabins", "Conference room", "Pantry"], description: "60-seat office fit-out for a financial advisory firm with 4 cabins, a boardroom and a pantry." },
  { key: "villa", client: "joshi", designer: 0, title: "Joshi Villa, Alibaug", catalog: "residential", bedrooms: 5, propertyType: "villa", style: "luxury", status: "design", priority: "medium", areaSqft: 4800, start: -6, end: 150, spendFactor: 1.3, location: "Varsoli Beach Road, Alibaug", rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Guest bedroom", "Kids bedroom", "Deck", "Home theatre"], description: "Weekend villa with a tropical luxury feel: teak ceilings, deck furniture and a home theatre." },
  { key: "kulkarniHome", client: "kulkarni", designer: 1, title: "Kulkarni 2BHK, Baner", catalog: "residential", bedrooms: 2, propertyType: "apartment", style: "scandinavian", status: "completed", priority: "low", areaSqft: 980, start: -200, end: -110, spendFactor: 1.36, location: "Kumar Primavera, Baner, Pune", rooms: ["Living room", "Kitchen", "Master bedroom", "Study"], description: "Light Scandinavian interiors with oak finishes, white kitchen and a compact work-from-home study." },
  { key: "fernandesHome", client: "fernandes", designer: 0, title: "Fernandes Bungalow, Bandra", catalog: "residential", bedrooms: 4, propertyType: "bungalow", style: "traditional", status: "on_hold", priority: "medium", areaSqft: 2600, start: -90, end: 60, spendFactor: 1.6, location: "Chapel Road, Bandra West", rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Guest bedroom", "Pooja room", "Balcony"], description: "Restoration of a 1960s Bandra bungalow keeping the original teak doors and Goan tiles. On hold for BMC repair permission." },
  { key: "hotel", client: "sahyadri", designer: 4, title: "Hotel Sahyadri Retreat, Lonavala", catalog: "hotel", propertyType: "hotel", style: "contemporary", status: "in_progress", priority: "high", areaSqft: 9500, start: -70, end: 75, spendFactor: 1.32, location: "Tungarli, Lonavala", rooms: ["Lobby", "Guest rooms", "Corridors", "Restaurant"], description: "Phase 1 refurbishment of 12 guest rooms and the lobby before the monsoon season." },
  { key: "penthouse", client: "kapoor", designer: 0, title: "Kapoor Penthouse, Worli", catalog: "residential", bedrooms: 4, propertyType: "apartment", style: "luxury", status: "approved", priority: "high", areaSqft: 3600, start: -20, end: 120, spendFactor: 1.3, location: "Three Sixty West, Worli", rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Guest bedroom", "Bar lounge", "Study"], description: "Sea-facing penthouse with a bar lounge, walk-in wardrobes and automated lighting." },
  { key: "boutique", client: "ivory", designer: 1, title: "Ivory Boutique, Linking Road", catalog: "retail", propertyType: "retail", style: "bohemian", status: "completed", priority: "medium", areaSqft: 850, start: -120, end: -45, spendFactor: 1.35, location: "Linking Road, Bandra West", rooms: ["Shop floor", "Trial rooms", "Store room"], description: "Boho-style women's fashion boutique with cane shelving, arches and warm lighting." },
  { key: "desaiFlat", client: "desai", designer: 3, title: "Desai 1BHK makeover, Andheri", catalog: "residential", bedrooms: 1, propertyType: "apartment", style: "minimalist", status: "enquiry", priority: "low", areaSqft: 520, start: 10, end: 50, spendFactor: 1.3, location: "Four Bungalows, Andheri West", rooms: ["Living room", "Kitchen", "Bedroom"], description: "Budget makeover of a rental 1BHK: storage, lighting and paint before the new tenant moves in." },
  { key: "duplex", client: "agarwal", designer: 0, title: "Agarwal Duplex, Kharghar", catalog: "residential", bedrooms: 4, propertyType: "apartment", style: "modern", status: "enquiry", priority: "medium", areaSqft: 2400, start: 20, end: 140, spendFactor: 1.3, location: "Sector 20, Kharghar", rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Kids bedroom", "Guest bedroom", "Terrace"], description: "Double-height duplex with a feature staircase, terrace garden and four bedrooms." },
  { key: "restaurant", client: "spice", designer: 1, title: "Spice Route Restaurant, Vashi", catalog: "restaurant", propertyType: "restaurant", style: "traditional", status: "cancelled", priority: "low", areaSqft: 2000, start: -100, end: -10, spendFactor: 1.3, location: "Satra Plaza, Vashi", rooms: ["Dining area", "Bar", "Kitchen", "Private dining"], description: "Coastal cuisine restaurant. Cancelled by the client after the lease fell through." },
  { key: "raoHome", client: "rao", designer: 1, title: "Rao Family Home, Chembur", catalog: "residential", bedrooms: 3, propertyType: "apartment", style: "contemporary", status: "in_progress", priority: "medium", areaSqft: 1450, start: -30, end: 60, spendFactor: 1.34, location: "Godrej Central, Chembur", rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Kids bedroom", "Pooja room"], description: "3BHK for a family of five with a pooja unit, study corner and senior-friendly bathrooms." },
];

const STATUS_PROGRESS = { enquiry: 0.05, design: 0.25, approved: 0.3, on_hold: 0.48, completed: 1, cancelled: 0.2 };

const progressOf = (p) => {
  if (p.status !== "in_progress") return STATUS_PROGRESS[p.status];
  const elapsed = -p.start / (p.end - p.start);
  return Math.min(0.9, Math.max(0.45, elapsed));
};

const QUOTE_STATUS = { enquiry: "draft", design: "sent", approved: "accepted", in_progress: "accepted", on_hold: "accepted", completed: "accepted", cancelled: "rejected" };

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to ${mongoose.connection.name}. Clearing old data...`);
  await mongoose.connection.dropDatabase();
  await Promise.all([User, Client, Project, Task, Quotation, ActivityLog, Expense].map((Model) => Model.syncIndexes()));

  const team = [];
  for (const member of TEAM) team.push(await User.create(member));
  const admin = team[0];
  const by = { createdBy: admin._id };
  const logs = [];
  const log = (user, action, entity, doc, label, date) =>
    logs.push({ user: user._id, action, entity, entityId: doc._id, message: `${user.name} ${action} ${entity.toLowerCase()} "${label}"`, createdAt: date, updatedAt: date });
  const backdate = (Model, doc, date) => Model.collection.updateOne({ _id: doc._id }, { $set: { createdAt: date, updatedAt: date } });

  const clients = {};
  for (const data of CLIENTS) {
    const { key, ...fields } = data;
    clients[key] = await Client.create({ ...fields, ...by });
  }

  const counts = { projects: 0, tasks: 0, expenses: 0, quotations: 0 };

  for (const p of PROJECTS) {
    const client = clients[p.client];
    const designer = team[p.designer];
    const startDate = daysFromNow(p.start);
    const endDate = daysFromNow(p.end);
    const createdAt = daysFromNow(Math.min(p.start, 0) - 8);
    const progress = progressOf(p);

    const items = CATALOG[p.catalog](p).map(([description, room, unit, quantity, rate]) => ({ description, room, unit, quantity, rate }));
    const quotation = new Quotation({
      title: `${p.title.split(",")[0]} - ${p.catalog === "residential" ? "complete interiors" : "fit-out"}`,
      client: client._id,
      items,
      discountPercent: p.areaSqft > 3000 ? 5 : p.status === "enquiry" ? 0 : 3,
      taxRate: 18,
      status: QUOTE_STATUS[p.status],
      issueDate: daysFromNow(Math.min(p.start, 0) - 4),
      notes: PAYMENT_TERMS,
      ...by,
    });
    const quoteTotal = items.reduce((sum, item) => sum + item.quantity * item.rate, 0) * 1.18;
    const budget = roundTo(quoteTotal * 1.02, 50000);

    const doneMilestones = (fraction) => progress >= fraction;
    const project = await Project.create({
      title: p.title,
      description: p.description,
      client: client._id,
      designer: designer._id,
      propertyType: p.propertyType,
      style: p.style,
      rooms: p.rooms,
      location: p.location,
      areaSqft: p.areaSqft,
      budget,
      status: p.status,
      priority: p.priority,
      startDate,
      endDate,
      milestones: [
        { title: "Site measurement and brief", dueDate: between(startDate, endDate, 0.05), completed: doneMilestones(0.08) },
        { title: "Design and 3D approval", dueDate: between(startDate, endDate, 0.25), completed: doneMilestones(0.3) },
        { title: "Civil, electrical and ceiling work", dueDate: between(startDate, endDate, 0.55), completed: doneMilestones(0.6) },
        { title: "Furniture and finishing", dueDate: between(startDate, endDate, 0.85), completed: doneMilestones(0.9) },
        { title: "Handover", dueDate: endDate, completed: progress >= 1 },
      ],
      ...by,
    });
    await backdate(Project, project, createdAt);
    await backdate(Client, client, daysFromNow(Math.min(p.start, 0) - 15));
    log(admin, "added", "Client", client, client.name, daysFromNow(Math.min(p.start, 0) - 15));
    log(designer, "created", "Project", project, project.title, createdAt);
    counts.projects++;

    if (p.status !== "enquiry" || p.key === "duplex") {
      quotation.project = project._id;
      await quotation.save();
      await backdate(Quotation, quotation, quotation.issueDate);
      log(designer, "created", "Quotation", quotation, quotation.title, quotation.issueDate);
      if (quotation.status !== "draft") {
        log(admin, "updated", "Quotation", quotation, quotation.title, new Date(quotation.issueDate.getTime() + 5 * DAY));
      }
      counts.quotations++;
    }

    if (p.key === "cafe") {
      const firstDraft = new Quotation({
        title: "Brewbean Cafe - fit-out (v1)",
        project: project._id,
        client: client._id,
        items: items.map((item) => ({ ...item, rate: Math.round(item.rate * 1.12) })),
        discountPercent: 0,
        taxRate: 18,
        status: "rejected",
        issueDate: daysFromNow(p.start - 14),
        notes: "First estimate. Client asked to reduce the bar counter and lighting budget.",
        ...by,
      });
      await firstDraft.save();
      await backdate(Quotation, firstDraft, firstDraft.issueDate);
      counts.quotations++;
    }

    const templates = p.catalog === "residential" ? RESIDENTIAL_TASKS : COMMERCIAL_TASKS;
    const visible = p.status === "enquiry" ? 3 : p.status === "cancelled" ? 2 : templates.length;
    const tasks = templates.slice(0, visible).map(([title, description], index) => {
      const point = (index + 1) / templates.length;
      const dueDate = between(startDate, endDate, point);
      let status = "not_started";
      if (progress >= 1 || point <= progress - 0.04) status = "done";
      else if (point <= progress + 0.12 && !["on_hold", "cancelled"].includes(p.status)) status = "in_progress";
      const soon = status !== "done" && dueDate - Date.now() < 10 * DAY;
      return {
        project: project._id,
        title,
        description,
        status,
        priority: soon ? "high" : index % 3 === 0 ? "low" : "medium",
        dueDate,
        ...by,
      };
    });
    if (p.key === "mehtaHome") {
      tasks.push({ project: project._id, title: "Client visit to approve kitchen shutter sample", description: "Mr. Mehta to confirm acrylic shade before order.", status: "not_started", priority: "high", dueDate: daysFromNow(-2), ...by });
    }
    if (p.key === "office") {
      tasks.push({ project: project._id, title: "Fire NOC inspection with building management", description: "Sprinkler drop positions to be checked after ceiling.", status: "not_started", priority: "high", dueDate: daysFromNow(-3), ...by });
    }
    const createdTasks = await Task.create(tasks);
    for (const task of createdTasks) {
      await backdate(Task, task, new Date(Math.min(task.dueDate.getTime() - 12 * DAY, Date.now())));
      if (task.status === "done") log(team[2], "updated", "Task", task, task.title, new Date(Math.min(task.dueDate.getTime(), Date.now())));
    }
    counts.tasks += createdTasks.length;

    const expenseRows = (p.status === "enquiry" ? [] : EXPENSES.filter(([phase]) => phase <= progress + 0.02)).map(([phase, category, title, vendor, share], index, list) => {
        const date = new Date(Math.min(between(startDate, endDate, phase).getTime(), Date.now() - DAY));
        return {
          project: project._id,
          title,
          category,
          vendor,
          amount: roundTo(budget * share * p.spendFactor, 500),
          date,
          paid: p.status === "completed" || index < list.length - 2,
          notes: index === list.length - 1 && p.status !== "completed" ? "Invoice received, payment due this week." : undefined,
          ...by,
        };
      });
    if (expenseRows.length) {
      const createdExpenses = await Expense.create(expenseRows);
      for (const expense of createdExpenses) {
        await backdate(Expense, expense, expense.date);
        log(team[5], "created", "Expense", expense, expense.title, expense.date);
      }
      counts.expenses += createdExpenses.length;
    }
  }

  logs.push({
    user: admin._id,
    action: "added",
    entity: "Client",
    entityId: clients.gupta._id,
    message: `${admin.name} added client "${clients.gupta.name}"`,
    createdAt: daysFromNow(-1),
    updatedAt: daysFromNow(-1),
  });
  await ActivityLog.collection.insertMany(logs.filter((entry) => entry.createdAt <= new Date()));

  console.log(`
Sample data created: ${team.length} users, ${CLIENTS.length} clients, ${counts.projects} projects,
${counts.tasks} tasks, ${counts.expenses} expenses, ${counts.quotations} quotations.

  admin@studio.com / admin123
  rohan@studio.com / designer123
`);
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error("Seeding failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
