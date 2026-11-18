const ActivityLog = require("../models/activityLog.model");

// activity log shown on the dashboard
const logActivity = async (req, action, entity, doc, label) => {
  try {
    await ActivityLog.create({
      user: req.user?._id,
      action,
      entity,
      entityId: doc?._id,
      message: `${req.user?.name || "Someone"} ${action} ${entity.toLowerCase()} "${label}"`,
    });
  } catch (error) {
    console.error(`Activity log failed: ${error.message}`);
  }
};

module.exports = { logActivity };
