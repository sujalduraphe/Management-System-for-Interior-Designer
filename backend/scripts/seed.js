require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");

const User = require("../src/models/user.model");
const Client = require("../src/models/client.model");
const Project = require("../src/models/project.model");
const Task = require("../src/models/task.model");
const Quotation = require("../src/models/quotation.model");
const ActivityLog = require("../src/models/activityLog.model");
const Expense = require("../src/models/expense.model");
const Counter = require("../src/models/counter.model");
const generateNumber = require("../src/utils/generateNumber");

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(11, 0, 0, 0);
  return date;
};

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to ${mongoose.connection.name}. Clearing old data...`);
  await Promise.all([User, Client, Project, Task, Quotation, ActivityLog, Counter, Expense].map((Model) => Model.deleteMany({})));

  const admin = await User.create({ name: "Ananya Kapoor", email: "admin@studio.com", password: "admin123", role: "admin", designation: "Principal Designer", phone: "9820012345" });
  const rohan = await User.create({ name: "Rohan Desai", email: "rohan@studio.com", password: "designer123", role: "designer", designation: "Interior Designer", phone: "9820067890" });
  const by = { createdBy: admin._id };

  const [mehta, shah, iyer] = await Client.create([
    {
      name: "Rajesh Mehta",
      email: "mehta@client.com",
      phone: "9867012345",
      address: { street: "Flat 1202, Lodha Splendora, Ghodbunder Road", city: "Thane", state: "Maharashtra", pincode: "400615" },
      notes: "Family of four, wants warm wood tones and plenty of storage.",
      ...by,
    },
    {
      name: "Karan Shah",
      email: "karan.shah@gmail.com",
      phone: "9820456712",
      address: { street: "12, Gulmohar Road, JVPD Scheme, Juhu", city: "Mumbai", state: "Maharashtra", pincode: "400049" },
      notes: "Only the living and dining area for now.",
      ...by,
    },
    {
      name: "Dr. Lakshmi Iyer",
      email: "lakshmi.iyer@gmail.com",
      phone: "9833218840",
      address: { street: "Shop 4, Glen Heights, Hiranandani Gardens, Powai", city: "Mumbai", state: "Maharashtra", pincode: "400076" },
      notes: "Dental clinic. Needs to be ready before the clinic opening date.",
      ...by,
    },
  ]);

  await User.create({ name: "Rajesh Mehta", email: "mehta@client.com", password: "client123", role: "client", client: mehta._id, phone: mehta.phone });

  const mehtaHome = await Project.create({
    title: "Mehta 3BHK, Thane",
    description: "Full interiors for a 3BHK: living, dining, kitchen and three bedrooms.",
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
    startDate: daysFromNow(-40),
    endDate: daysFromNow(50),
    milestones: [
      { title: "Site measurement and layout", dueDate: daysFromNow(-35), completed: true },
      { title: "Design approval", dueDate: daysFromNow(-20), completed: true },
      { title: "Carpentry and false ceiling", dueDate: daysFromNow(20), completed: false },
      { title: "Painting and handover", dueDate: daysFromNow(50), completed: false },
    ],
    ...by,
  });
  const shahHome = await Project.create({
    title: "Shah residence living room, Juhu",
    description: "Renovation of the living and dining area with a new TV wall and marble flooring.",
    client: shah._id,
    designer: admin._id,
    propertyType: "bungalow",
    style: "modern",
    rooms: ["Living room", "Dining"],
    location: "JVPD Scheme, Juhu",
    areaSqft: 650,
    budget: 1200000,
    status: "design",
    priority: "medium",
    startDate: daysFromNow(-10),
    endDate: daysFromNow(75),
    milestones: [
      { title: "Concept presentation", dueDate: daysFromNow(5), completed: false },
      { title: "Final drawings", dueDate: daysFromNow(20), completed: false },
    ],
    ...by,
  });
  const clinic = await Project.create({
    title: "Iyer Dental Clinic, Powai",
    description: "Reception, one treatment room and a consultation cabin.",
    client: iyer._id,
    designer: rohan._id,
    propertyType: "office",
    style: "minimalist",
    rooms: ["Reception", "Treatment room", "Consultation"],
    location: "Hiranandani Gardens, Powai",
    areaSqft: 600,
    budget: 800000,
    status: "completed",
    priority: "medium",
    startDate: daysFromNow(-120),
    endDate: daysFromNow(-25),
    milestones: [
      { title: "Civil and plumbing", dueDate: daysFromNow(-90), completed: true },
      { title: "Furniture and fittings", dueDate: daysFromNow(-45), completed: true },
      { title: "Handover", dueDate: daysFromNow(-25), completed: true },
    ],
    feedback: { rating: 5, comment: "Work was finished on time and the reception looks great.", submittedAt: daysFromNow(-20) },
    ...by,
  });

  await Task.create([
    { project: mehtaHome._id, title: "Finalise kitchen laminate colour with client", assignedTo: rohan._id, status: "in_progress", priority: "high", dueDate: daysFromNow(2), ...by },
    { project: shahHome._id, title: "Prepare 3D views of the TV wall", assignedTo: admin._id, status: "todo", priority: "medium", dueDate: daysFromNow(4), ...by },
    { project: clinic._id, title: "Final site inspection", assignedTo: rohan._id, status: "done", priority: "medium", dueDate: daysFromNow(-26), ...by },
  ]);

  await Expense.create([
    { project: mehtaHome._id, title: "BWP plywood 18mm", category: "material", vendor: "Greenply Traders", amount: 96000, date: daysFromNow(-18), paid: true, ...by },
    { project: mehtaHome._id, title: "Kitchen hardware and hinges", category: "material", vendor: "Hettich Dealer, Andheri", amount: 42000, date: daysFromNow(-14), paid: true, ...by },
    { project: mehtaHome._id, title: "Carpenter team, week 1-2", category: "labour", vendor: "Ramesh Carpentry", amount: 65000, date: daysFromNow(-7), paid: false, ...by },
    { project: mehtaHome._id, title: "Material transport", category: "transport", vendor: "City Tempo Services", amount: 6500, date: daysFromNow(-16), paid: true, ...by },
    { project: shahHome._id, title: "Italian marble advance", category: "material", vendor: "Marble Gallery, Kishangarh", amount: 120000, date: daysFromNow(-2), paid: true, ...by },
    { project: clinic._id, title: "Reception counter top", category: "furniture", vendor: "Corian Studio", amount: 61000, date: daysFromNow(-80), paid: true, ...by },
    { project: clinic._id, title: "Vinyl flooring installation", category: "labour", vendor: "FloorPro", amount: 38000, date: daysFromNow(-70), paid: true, ...by },
  ]);

  const createQuote = async (data) => {
    const quotation = new Quotation({ ...data, ...by });
    quotation.quoteNumber = await generateNumber("QT");
    return quotation.save();
  };
  const item = (description, room, quantity, unit, rate) => ({ description, room, quantity, unit, rate });

  const mehtaQuote = await createQuote({
    title: "Complete interiors - 3BHK",
    project: mehtaHome._id,
    client: mehta._id,
    status: "accepted",
    issueDate: daysFromNow(-25),
    items: [
      item("Modular kitchen (BWP ply, laminate shutters, hardware)", "Kitchen", 1, "lumpsum", 285000),
      item("Wardrobes with loft", "Bedrooms", 160, "sqft", 1450),
      item("Gypsum false ceiling", "All rooms", 850, "sqft", 130),
      item("Wall painting (putty, primer, 2 coats)", "All rooms", 3000, "sqft", 25),
      item("Design and site supervision", "", 1, "lumpsum", 100000),
    ],
  });
  await createQuote({
    title: "Living and dining renovation",
    project: shahHome._id,
    client: shah._id,
    status: "sent",
    issueDate: daysFromNow(-3),
    items: [
      item("Italian marble flooring (supply and laying)", "Living room", 450, "sqft", 480),
      item("TV wall with storage unit", "Living room", 1, "piece", 85000),
      item("Cove lighting with LED strip", "Living room", 120, "rft", 250),
      item("Design fee", "", 1, "lumpsum", 75000),
    ],
  });
  await createQuote({
    title: "Clinic fit-out",
    project: clinic._id,
    client: iyer._id,
    status: "accepted",
    issueDate: daysFromNow(-115),
    items: [
      item("Reception counter with solid surface top", "Reception", 1, "piece", 78000),
      item("Vinyl flooring", "All areas", 600, "sqft", 110),
      item("Storage cabinets", "Treatment room", 60, "sqft", 1350),
      item("Design fee", "", 1, "lumpsum", 60000),
    ],
  });

  await ActivityLog.create([
    { user: rohan._id, action: "created", entity: "Quotation", entityId: mehtaQuote._id, message: `Rohan Desai created quotation "${mehtaQuote.quoteNumber}"`, createdAt: daysFromNow(-25) },
    { user: admin._id, action: "added", entity: "Client", entityId: shah._id, message: 'Ananya Kapoor added client "Karan Shah"', createdAt: daysFromNow(-12) },
    { user: admin._id, action: "created", entity: "Project", entityId: shahHome._id, message: 'Ananya Kapoor created project "Shah residence living room, Juhu"', createdAt: daysFromNow(-10) },
  ]);

  console.log(`
Sample data created.

  Admin     admin@studio.com  / admin123
  Designer  rohan@studio.com  / designer123
  Client    mehta@client.com  / client123
`);
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error("Seeding failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
