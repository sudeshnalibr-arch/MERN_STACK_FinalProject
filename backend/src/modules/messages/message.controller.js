const asyncHandler = require("../../utils/asyncHandler");
const { getIO } = require("../../config/socket");

const messageService = require("./message.service");

// CREATE MESSAGE
// CREATE MESSAGE
const createMessage = asyncHandler(async (req, res) => {
  const message = await messageService.createMessage(
    req.user._id,
    req.body
  );

  // Broadcast the saved message to conversation participants
  const io = getIO();

  io.to(`conversation:${req.body.conversationId}`).emit(
    "chat:new-message",
    message
  );

  res.status(201).json({
    success: true,
    message: "Message sent successfully.",
    data: message,
  });
});

// GET CONVERSATION MESSAGES
const getMessages = asyncHandler(async (req, res) => {
  const result = await messageService.getMessages(
    req.params.conversationId,
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Messages retrieved successfully.",
    data: result.messages,
    pagination: result.pagination,
  });
});

// GET MESSAGE BY ID
const getMessageById = asyncHandler(async (req, res) => {
  const message = await messageService.getMessageById(
    req.params.messageId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Message retrieved successfully.",
    data: message,
  });
});

// MARK MESSAGE AS READ
const markMessageAsRead = asyncHandler(async (req, res) => {
  const message = await messageService.markMessageAsRead(
    req.params.messageId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Message marked as read.",
    data: message,
  });
});

// MARK CONVERSATION MESSAGES AS READ
const markConversationAsRead = asyncHandler(async (req, res) => {
  const result = await messageService.markConversationAsRead(
    req.params.conversationId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Conversation messages marked as read.",
    data: result,
  });
});

// DELETE MESSAGE
const deleteMessage = asyncHandler(async (req, res) => {
  const message = await messageService.deleteMessage(
    req.params.messageId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Message deleted successfully.",
    data: message,
  });
});

module.exports = {
  createMessage,
  getMessages,
  getMessageById,
  markMessageAsRead,
  markConversationAsRead,
  deleteMessage,
};