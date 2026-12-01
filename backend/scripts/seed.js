require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");

const User = require("../src/models/user.model");
const Client = require("../src/models/client.model");
const Project = require("../src/models/project.model");
const Task = require("../src/models/task.model");
const Quotation = require("../src/models/quotation.model");
const ActivityLog = require("../src/models/activityLog.model");
const Expense = require("../src/models/expense.model");

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(11, 0, 0, 0);
  return date;
};

const PAYMENT_TERMS =
  "Payment: 50% advance, 40% on completion of carpentry, 10% on handover. Prices include material, labour and transport. Valid for 15 days.";

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to ${mongoose.connection.name}. Clearing old data...`);
  await mongoose.connection.dropDatabase();
  await Promise.all([User, Client, Project, Task, Quotation, ActivityLog, Expense].map((Model) => Model.syncIndexes()));

  // Team
  const admin = await User.create({ name: "Ananya Kapoor", email: "admin@studio.com", password: "admin123", designation: "Principal Designer", phone: "9820012345" });
  const rohan = await User.create({ name: "Rohan Desai", email: "rohan@studio.com", password: "designer123", designation: "Interior Designer", phone: "9820067890" });
  const sneha = await User.create({ name: "Sneha Kulkarni", email: "sneha@studio.com", password: "designer123", designation: "Site Supervisor", phone: "9819045523" });
  const by = { createdBy: admin._id };

  // Clients
  const [mehta, shah, iyer, bansal, nair, joshi] = await Client.create([
    {
      name: "Rajesh Mehta",
      email: "rajesh.mehta@gmail.com",
      phone: "9867012345",
      address: { street: "Flat 1202, Tower B, Lodha Splendora, Ghodbunder Road", city: "Thane", state: "Maharashtra", pincode: "400615" },
      ...by,
    },
    {
      name: "Karan Shah",
      email: "karan.shah@shahexports.in",
      phone: "9820456712",
      address: { street: "12, Gulmohar Road, JVPD Scheme, Juhu", city: "Mumbai", state: "Maharashtra", pincode: "400049" },
      ...by,
    },
    {
      name: "Dr. Lakshmi Iyer",
      email: "dr.lakshmi@smileclinic.in",
      phone: "9833218840",
      address: { street: "Shop 4, Glen Heights, Hiranandani Gardens, Powai", city: "Mumbai", state: "Maharashtra", pincode: "400076" },
      ...by,
    },
    {
      name: "Nikhil Bansal (Brewbean Cafe)",
      email: "nikhil@brewbean.in",
      phone: "9930177264",
      address: { street: "Unit 3, Kamala Mills Compound, Senapati Bapat Marg, Lower Parel", city: "Mumbai", state: "Maharashtra", pincode: "400013" },
      ...by,
    },
    {
      name: "Priya Nair (Finlytics Advisors)",
      email: "priya.nair@finlytics.co.in",
      phone: "9821563390",
      address: { street: "5th Floor, The Capital, G Block, Bandra Kurla Complex", city: "Mumbai", state: "Maharashtra", pincode: "400051" },
      ...by,
    },
    {
      name: "Amit Joshi",
      email: "amit.joshi@outlook.com",
      phone: "9822340871",
      address: { street: "Villa 7, Palm Grove, Varsoli Beach Road", city: "Alibaug", state: "Maharashtra", pincode: "402201" },
      ...by,
    },
  ]);

  // Projects
  const mehtaHome = await Project.create({
    title: "Mehta 3BHK, Thane",
    description: "Complete interiors for a new 3BHK: modular kitchen, wardrobes, false ceiling, TV unit and painting.",
    client: mehta._id,
    designer: rohan._id,
    propertyType: "apartment",
    style: "contemporary",
    rooms: ["Living room", "Dining", "Kitchen", "Master bedroom", "Kids bedroom", "Guest bedroom"],
    location: "Lodha Splendora, Thane",
    areaSqft: 1250,
    budget: 1500000,
    status: "in_progress",
    priority: "high",
    startDate: daysFromNow(-45),
    endDate: daysFromNow(45),
    milestones: [
      { title: "Site measurement and layout", dueDate: daysFromNow(-40), completed: true },
      { title: "Design and 3D approval", dueDate: daysFromNow(-28), completed: true },
      { title: "Carpentry and false ceiling", dueDate: daysFromNow(15), completed: false },
      { title: "Painting, cleaning and handover", dueDate: daysFromNow(45), completed: false },
    ],
    ...by,
  });

  const shahHome = await Project.create({
    title: "Shah Residence, Juhu",
    description: "Renovation of living and dining: Italian marble flooring, feature TV wall, cove lighting and new dining unit.",
    client: shah._id,
    designer: admin._id,
    propertyType: "bungalow",
    style: "modern",
    rooms: ["Living room", "Dining", "Foyer"],
    location: "JVPD Scheme, Juhu",
    areaSqft: 700,
    budget: 1100000,
    status: "design",
    priority: "medium",
    startDate: daysFromNow(-12),
    endDate: daysFromNow(80),
    milestones: [
      { title: "Concept and mood board", dueDate: daysFromNow(-5), completed: true },
      { title: "3D views and material selection", dueDate: daysFromNow(6), completed: false },
      { title: "Final working drawings", dueDate: daysFromNow(18), completed: false },
    ],
    ...by,
  });

  const clinic = await Project.create({
    title: "Smile Dental Clinic, Powai",
    description: "Clinic fit-out: reception, two treatment rooms, consultation cabin and sterilisation area.",
    client: iyer._id,
    designer: rohan._id,
    propertyType: "office",
    style: "minimalist",
    rooms: ["Reception", "Treatment room 1", "Treatment room 2", "Consultation", "Sterilisation"],
    location: "Hiranandani Gardens, Powai",
    areaSqft: 650,
    budget: 750000,
    status: "completed",
    priority: "medium",
    startDate: daysFromNow(-130),
    endDate: daysFromNow(-30),
    milestones: [
      { title: "Civil, plumbing and electrical", dueDate: daysFromNow(-100), completed: true },
      { title: "Flooring and false ceiling", dueDate: daysFromNow(-70), completed: true },
      { title: "Furniture and fittings", dueDate: daysFromNow(-45), completed: true },
      { title: "Handover", dueDate: daysFromNow(-30), completed: true },
    ],
    ...by,
  });

  const cafe = await Project.create({
    title: "Brewbean Cafe, Lower Parel",
    description: "40-seater cafe with an industrial look: bar counter, booth seating, exposed ceiling and feature lighting.",
    client: bansal._id,
    designer: admin._id,
    propertyType: "restaurant",
    style: "industrial",
    rooms: ["Seating area", "Bar counter", "Kitchen", "Washroom"],
    location: "Kamala Mills, Lower Parel",
    areaSqft: 1100,
    budget: 1800000,
    status: "on_hold",
    priority: "medium",
    startDate: daysFromNow(-25),
    endDate: daysFromNow(60),
    milestones: [
      { title: "Layout and kitchen planning", dueDate: daysFromNow(-15), completed: true },
      { title: "Revised quotation approval", dueDate: daysFromNow(10), completed: false },
    ],
    ...by,
  });

  const office = await Project.create({
    title: "Finlytics Office, BKC",
    description: "Office for 24 people: open workstations, 2 cabins, conference room, pantry and reception.",
    client: nair._id,
    designer: rohan._id,
    propertyType: "office",
    style: "modern",
    rooms: ["Reception", "Workstations", "Cabins", "Conference room", "Pantry"],
    location: "The Capital, BKC",
    areaSqft: 2400,
    budget: 3000000,
    status: "in_progress",
    priority: "high",
    startDate: daysFromNow(-30),
    endDate: daysFromNow(30),
    milestones: [
      { title: "Layout approval", dueDate: daysFromNow(-24), completed: true },
      { title: "Glass partitions and ceiling", dueDate: daysFromNow(-3), completed: true },
      { title: "Workstations installation", dueDate: daysFromNow(12), completed: false },
      { title: "Handover", dueDate: daysFromNow(30), completed: false },
    ],
    ...by,
  });

  const villa = await Project.create({
    title: "Joshi Villa, Alibaug",
    description: "Weekend villa: living, 3 bedrooms and a deck. Luxury finishes with teak and natural stone.",
    client: joshi._id,
    designer: admin._id,
    propertyType: "villa",
    style: "luxury",
    rooms: ["Living room", "Dining", "Master bedroom", "Guest bedroom", "Kids bedroom", "Deck"],
    location: "Varsoli, Alibaug",
    areaSqft: 3200,
    budget: 3200000,
    status: "approved",
    priority: "low",
    startDate: daysFromNow(10),
    endDate: daysFromNow(130),
    milestones: [
      { title: "Site visit and measurement", dueDate: daysFromNow(-8), completed: true },
      { title: "Advance received", dueDate: daysFromNow(-2), completed: true },
      { title: "Work start", dueDate: daysFromNow(10), completed: false },
    ],
    ...by,
  });

  // Tasks
  await Task.create([
    { project: mehtaHome._id, title: "Confirm kitchen shutter colour with client", description: "Show acrylic samples: white gloss and sage green.", status: "done", priority: "high", dueDate: daysFromNow(-20), ...by },
    { project: mehtaHome._id, title: "Check wardrobe carcass at site", description: "Verify sizes before shutters are pressed.", status: "in_progress", priority: "high", dueDate: daysFromNow(2), ...by },
    { project: mehtaHome._id, title: "Order quartz countertop", description: "22 rft, Kalinga Stone, colour Calacatta.", status: "not_started", priority: "medium", dueDate: daysFromNow(6), ...by },
    { project: mehtaHome._id, title: "Electrical point marking for TV wall", status: "not_started", priority: "medium", dueDate: daysFromNow(-1), ...by },

    { project: shahHome._id, title: "Prepare 3D views of the TV wall", description: "Two options: fluted panels and marble cladding.", status: "in_progress", priority: "high", dueDate: daysFromNow(4), ...by },
    { project: shahHome._id, title: "Shortlist Italian marble slabs", description: "Visit Kishangarh dealer gallery with client.", status: "not_started", priority: "medium", dueDate: daysFromNow(9), ...by },

    { project: clinic._id, title: "Final site inspection and snag list", status: "done", priority: "high", dueDate: daysFromNow(-32), ...by },
    { project: clinic._id, title: "Collect final payment", status: "done", priority: "medium", dueDate: daysFromNow(-25), ...by },

    { project: cafe._id, title: "Revise quotation within client budget", description: "Swap solid wood seating for engineered wood, reduce lighting count.", status: "done", priority: "high", dueDate: daysFromNow(-6), ...by },
    { project: cafe._id, title: "Follow up on revised quotation", status: "not_started", priority: "medium", dueDate: daysFromNow(3), ...by },

    { project: office._id, title: "Workstation delivery coordination", description: "Featherlite delivery after 8 pm as per building rules.", status: "in_progress", priority: "high", dueDate: daysFromNow(5), ...by },
    { project: office._id, title: "Carpet tile installation", status: "not_started", priority: "medium", dueDate: daysFromNow(15), ...by },
    { project: office._id, title: "Get fire NOC drawings approved", status: "done", priority: "high", dueDate: daysFromNow(-10), ...by },

    { project: villa._id, title: "Prepare teak wood sample board", status: "not_started", priority: "low", dueDate: daysFromNow(8), ...by },
  ]);

  // Expenses
  await Expense.create([
    { project: mehtaHome._id, title: "BWP plywood 18mm and 6mm", category: "material", vendor: "Greenply Traders, Thane", amount: 168000, date: daysFromNow(-26), paid: true, ...by },
    { project: mehtaHome._id, title: "Hettich hinges, channels and handles", category: "material", vendor: "Hettich Dealer, Andheri", amount: 54000, date: daysFromNow(-22), paid: true, ...by },
    { project: mehtaHome._id, title: "Laminates and acrylic sheets", category: "material", vendor: "Merino Laminates, Bhiwandi", amount: 92000, date: daysFromNow(-20), paid: true, ...by },
    { project: mehtaHome._id, title: "Gypsum board and channels", category: "material", vendor: "Saint-Gobain Gyproc Dealer", amount: 61000, date: daysFromNow(-12), paid: true, ...by },
    { project: mehtaHome._id, title: "Carpenter team, weeks 1-4", category: "labour", vendor: "Ramesh Carpentry Works", amount: 185000, date: daysFromNow(-5), paid: false, ...by },
    { project: mehtaHome._id, title: "Material transport", category: "transport", vendor: "City Tempo Services", amount: 9500, date: daysFromNow(-24), paid: true, ...by },

    { project: shahHome._id, title: "3D rendering", category: "services", vendor: "Pixel Render Studio", amount: 18000, date: daysFromNow(-4), paid: true, ...by },

    { project: clinic._id, title: "Corian reception counter top", category: "furniture", vendor: "Corian Studio, Kurla", amount: 72000, date: daysFromNow(-80), paid: true, ...by },
    { project: clinic._id, title: "Vinyl flooring supply and laying", category: "material", vendor: "FloorPro India", amount: 70000, date: daysFromNow(-72), paid: true, ...by },
    { project: clinic._id, title: "Storage cabinets and doors", category: "furniture", vendor: "Ramesh Carpentry Works", amount: 165000, date: daysFromNow(-55), paid: true, ...by },
    { project: clinic._id, title: "Electrical and lighting", category: "labour", vendor: "Shree Electricals", amount: 88000, date: daysFromNow(-60), paid: true, ...by },
    { project: clinic._id, title: "False ceiling and painting", category: "labour", vendor: "Om Sai Contractors", amount: 96000, date: daysFromNow(-50), paid: true, ...by },
    { project: clinic._id, title: "Glass partitions", category: "material", vendor: "Saint-Gobain Glass Dealer", amount: 58000, date: daysFromNow(-48), paid: true, ...by },

    { project: cafe._id, title: "Kitchen layout consultant", category: "services", vendor: "ChefWorks Kitchen Planning", amount: 25000, date: daysFromNow(-16), paid: true, ...by },

    { project: office._id, title: "Glass partitions and doors", category: "material", vendor: "Saint-Gobain Glass Dealer", amount: 310000, date: daysFromNow(-12), paid: true, ...by },
    { project: office._id, title: "Grid ceiling and lights", category: "material", vendor: "Armstrong Ceilings Dealer", amount: 168000, date: daysFromNow(-9), paid: true, ...by },
    { project: office._id, title: "Workstations advance (24 seats)", category: "furniture", vendor: "Featherlite Office Furniture", amount: 340000, date: daysFromNow(-7), paid: true, ...by },
    { project: office._id, title: "Electrical and data cabling", category: "labour", vendor: "Shree Electricals", amount: 145000, date: daysFromNow(-3), paid: false, ...by },
    { project: office._id, title: "Night shift material transport", category: "transport", vendor: "City Tempo Services", amount: 14000, date: daysFromNow(-6), paid: true, ...by },

    { project: villa._id, title: "Site visit travel and ferry", category: "transport", vendor: "PNP Ferry, Gateway", amount: 4800, date: daysFromNow(-8), paid: true, ...by },
  ]);

  // Quotations
  const createQuote = (data) => new Quotation({ notes: PAYMENT_TERMS, taxRate: 18, ...data, ...by }).save();
  const item = (description, room, quantity, unit, rate) => ({ description, room, quantity, unit, rate });

  const mehtaQuote = await createQuote({
    title: "Mehta 3BHK - complete interiors",
    project: mehtaHome._id,
    client: mehta._id,
    status: "accepted",
    issueDate: daysFromNow(-30),
    discountPercent: 5,
    items: [
      item("Modular kitchen base and wall units (BWP ply, acrylic shutters, Hettich soft-close)", "Kitchen", 22, "rft", 16500),
      item("Quartz countertop with backsplash", "Kitchen", 22, "rft", 3200),
      item("Sliding wardrobe with loft (BWR ply, laminate finish)", "Master bedroom", 72, "sqft", 1650),
      item("Hinged wardrobe with loft (BWR ply, laminate finish)", "Kids bedroom", 56, "sqft", 1450),
      item("Hinged wardrobe with loft (BWR ply, laminate finish)", "Guest bedroom", 48, "sqft", 1450),
      item("Queen bed with hydraulic storage", "Master bedroom", 1, "piece", 68000),
      item("TV unit with fluted panel and back-lit shelves", "Living room", 1, "piece", 85000),
      item("Crockery unit with glass shutters", "Dining", 1, "piece", 62000),
      item("Shoe rack and foyer console", "Foyer", 1, "piece", 34000),
      item("Gypsum false ceiling with cove", "All rooms", 900, "sqft", 145),
      item("Wall painting, Asian Paints Royale (putty, primer, 2 coats)", "All rooms", 3200, "sqft", 32),
      item("Design and site supervision", "", 1, "lumpsum", 125000),
    ],
  });

  await createQuote({
    title: "Shah Residence - living and dining renovation",
    project: shahHome._id,
    client: shah._id,
    status: "sent",
    issueDate: daysFromNow(-3),
    items: [
      item("Italian marble flooring, Statuario (supply and laying)", "Living room", 520, "sqft", 650),
      item("Marble polishing and sealing", "Living room", 520, "sqft", 45),
      item("Feature TV wall with fluted panels and storage", "Living room", 1, "piece", 145000),
      item("Dining sideboard in veneer finish", "Dining", 1, "piece", 78000),
      item("Gypsum false ceiling with cove", "Living room", 520, "sqft", 165),
      item("Cove lighting, LED strip with driver", "Living room", 140, "rft", 280),
      item("Foyer wall cladding, natural stone", "Foyer", 90, "sqft", 450),
      item("Design fee", "", 1, "lumpsum", 85000),
    ],
  });

  await createQuote({
    title: "Smile Dental Clinic - fit-out",
    project: clinic._id,
    client: iyer._id,
    status: "accepted",
    issueDate: daysFromNow(-125),
    discountPercent: 3,
    items: [
      item("Reception counter with Corian top", "Reception", 1, "piece", 95000),
      item("Vinyl flooring, hospital grade (supply and laying)", "All areas", 650, "sqft", 115),
      item("Storage cabinets with laminate finish", "Treatment rooms", 90, "sqft", 1350),
      item("Glass partition with frosted film", "Consultation", 120, "sqft", 520),
      item("Grid false ceiling with LED panels", "All areas", 650, "sqft", 135),
      item("Electrical rewiring, per point", "All areas", 48, "piece", 1250),
      item("Painting, washable emulsion", "All areas", 1800, "sqft", 28),
      item("Design fee", "", 1, "lumpsum", 60000),
    ],
  });

  await createQuote({
    title: "Brewbean Cafe - fit-out (v1)",
    project: cafe._id,
    client: bansal._id,
    status: "rejected",
    issueDate: daysFromNow(-18),
    items: [
      item("Bar counter, solid wood with stone top", "Bar counter", 18, "rft", 22000),
      item("Booth seating, solid wood with upholstery", "Seating area", 36, "rft", 9500),
      item("Loose tables and chairs (40 covers)", "Seating area", 10, "set", 38000),
      item("Exposed ceiling, black paint and ducting cover", "Seating area", 1100, "sqft", 95),
      item("Feature pendant lights", "Seating area", 24, "piece", 6500),
      item("Brick cladding wall", "Seating area", 380, "sqft", 320),
      item("Washroom fit-out with CP fittings", "Washroom", 1, "lumpsum", 145000),
      item("Design fee", "", 1, "lumpsum", 150000),
    ],
  });

  await createQuote({
    title: "Brewbean Cafe - fit-out (v2, revised)",
    project: cafe._id,
    client: bansal._id,
    status: "sent",
    issueDate: daysFromNow(-6),
    items: [
      item("Bar counter, engineered wood with stone top", "Bar counter", 18, "rft", 16000),
      item("Booth seating, engineered wood with upholstery", "Seating area", 36, "rft", 7200),
      item("Loose tables and chairs (40 covers)", "Seating area", 10, "set", 32000),
      item("Exposed ceiling, black paint and ducting cover", "Seating area", 1100, "sqft", 95),
      item("Feature pendant lights", "Seating area", 16, "piece", 5200),
      item("Brick tile cladding wall", "Seating area", 380, "sqft", 240),
      item("Washroom fit-out with CP fittings", "Washroom", 1, "lumpsum", 120000),
      item("Design fee", "", 1, "lumpsum", 130000),
    ],
  });

  await createQuote({
    title: "Finlytics Office - turnkey interiors",
    project: office._id,
    client: nair._id,
    status: "accepted",
    issueDate: daysFromNow(-27),
    discountPercent: 4,
    items: [
      item("Linear workstations with pedestals", "Workstations", 24, "piece", 28500),
      item("Cabin desk with side storage", "Cabins", 2, "set", 85000),
      item("Conference table for 10 with power box", "Conference room", 1, "piece", 120000),
      item("Toughened glass partitions with doors", "Cabins", 420, "sqft", 650),
      item("Grid ceiling with LED panels", "All areas", 2400, "sqft", 120),
      item("Carpet tiles (supply and laying)", "Workstations", 1600, "sqft", 135),
      item("Acoustic wall panels", "Conference room", 180, "sqft", 450),
      item("Pantry counter with storage", "Pantry", 12, "rft", 14500),
      item("Electrical and data points", "All areas", 110, "piece", 1400),
      item("Reception desk with logo wall", "Reception", 1, "set", 165000),
      item("Design and project management", "", 1, "lumpsum", 180000),
    ],
  });

  await createQuote({
    title: "Joshi Villa - complete interiors",
    project: villa._id,
    client: joshi._id,
    status: "accepted",
    issueDate: daysFromNow(-6),
    discountPercent: 5,
    items: [
      item("Teak wood wardrobes with loft", "Bedrooms", 180, "sqft", 2800),
      item("King beds in teak with upholstered headboard", "Bedrooms", 3, "piece", 125000),
      item("Living room TV wall in natural stone", "Living room", 1, "piece", 220000),
      item("Dining table for 8 with chairs, solid wood", "Dining", 1, "set", 260000),
      item("Deck furniture, outdoor grade teak", "Deck", 1, "set", 340000),
      item("Wooden ceiling rafters", "Living room", 600, "sqft", 380),
      item("Curtains and blinds", "All rooms", 1, "lumpsum", 240000),
      item("Wall painting, Asian Paints Royale Luxury", "All rooms", 7000, "sqft", 38),
      item("Design fee and site visits", "", 1, "lumpsum", 350000),
    ],
  });

  // Activity log
  await ActivityLog.create([
    { user: sneha._id, action: "completed", entity: "Project", entityId: clinic._id, message: 'Sneha Kulkarni completed project "Smile Dental Clinic, Powai"', createdAt: daysFromNow(-30) },
    { user: rohan._id, action: "created", entity: "Quotation", entityId: mehtaQuote._id, message: `Rohan Desai created quotation "${mehtaQuote.title}"`, createdAt: daysFromNow(-30) },
    { user: rohan._id, action: "created", entity: "Project", entityId: office._id, message: 'Rohan Desai created project "Finlytics Office, BKC"', createdAt: daysFromNow(-30) },
    { user: admin._id, action: "created", entity: "Project", entityId: cafe._id, message: 'Ananya Kapoor created project "Brewbean Cafe, Lower Parel"', createdAt: daysFromNow(-25) },
    { user: admin._id, action: "added", entity: "Client", entityId: shah._id, message: 'Ananya Kapoor added client "Karan Shah"', createdAt: daysFromNow(-13) },
    { user: admin._id, action: "created", entity: "Project", entityId: shahHome._id, message: 'Ananya Kapoor created project "Shah Residence, Juhu"', createdAt: daysFromNow(-12) },
    { user: admin._id, action: "added", entity: "Client", entityId: joshi._id, message: 'Ananya Kapoor added client "Amit Joshi"', createdAt: daysFromNow(-10) },
    { user: sneha._id, action: "added", entity: "Expense", entityId: office._id, message: 'Sneha Kulkarni added expense "Workstations advance (24 seats)"', createdAt: daysFromNow(-7) },
    { user: admin._id, action: "updated", entity: "Quotation", entityId: cafe._id, message: 'Ananya Kapoor updated quotation "Brewbean Cafe - fit-out (v2, revised)"', createdAt: daysFromNow(-6) },
    { user: admin._id, action: "created", entity: "Quotation", entityId: villa._id, message: 'Ananya Kapoor created quotation "Joshi Villa - complete interiors"', createdAt: daysFromNow(-6) },
    { user: rohan._id, action: "updated", entity: "Task", entityId: mehtaHome._id, message: 'Rohan Desai updated task "Check wardrobe carcass at site"', createdAt: daysFromNow(-1) },
  ]);

  console.log(`
Sample data created: 3 users, 6 clients, 6 projects, 7 quotations.

  admin@studio.com / admin123
  rohan@studio.com / designer123
  sneha@studio.com / designer123
`);
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error("Seeding failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
