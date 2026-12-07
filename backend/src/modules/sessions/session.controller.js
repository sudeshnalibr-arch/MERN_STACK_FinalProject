
const sessionService = require("./session.service");

// GET /api/sessions
const getMySessions = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Your authentication middleware must attach the current session ID.
    const currentSessionId = req.sessionId;

    const sessions = await sessionService.getUserSessions(
      userId,
      currentSessionId
    );

    return res.status(200).json({
      success: true,
      message: "Sessions fetched successfully",
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/sessions/:sessionId
const revokeSession = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { sessionId } = req.params;

    // Do not revoke the current session through this endpoint.
    if (
      req.sessionId &&
      sessionId.toString() === req.sessionId.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "Use logout to end your current session",
      });
    }

    await sessionService.revokeSession(userId, sessionId);

    return res.status(200).json({
      success: true,
      message: "Session revoked successfully",
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/sessions
const revokeOtherSessions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const currentSessionId = req.sessionId;

    const result = await sessionService.revokeOtherSessions(
      userId,
      currentSessionId
    );

    return res.status(200).json({
      success: true,
      message: "Other sessions revoked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMySessions,
  revokeSession,
  revokeOtherSessions,
};
