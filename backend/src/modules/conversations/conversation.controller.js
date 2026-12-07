const asyncHandler = require("../../utils/asyncHandler");

const conversationService = require("./conversation.service");

// CREATE CONVERSATION
const createConversation = asyncHandler(async (req, res) => {
  const conversation = await conversationService.createConversation(
    req.user._id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Conversation created successfully.",
    data: conversation,
  });
});

// GET MY CONVERSATIONS
const getMyConversations = asyncHandler(async (req, res) => {
  const result = await conversationService.getMyConversations(
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Conversations retrieved successfully.",
    data: result.conversations,
    pagination: result.pagination,
  });
});

// GET CONVERSATION BY ID
const getConversationById = asyncHandler(async (req, res) => {
  const conversation = await conversationService.getConversationById(
    req.params.conversationId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Conversation retrieved successfully.",
    data: conversation,
  });
});

// UPDATE GROUP CONVERSATION
const updateConversation = asyncHandler(async (req, res) => {
  const conversation = await conversationService.updateConversation(
    req.params.conversationId,
    req.user._id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Conversation updated successfully.",
    data: conversation,
  });
});

// ADD PARTICIPANT
const addParticipant = asyncHandler(async (req, res) => {
  const conversation = await conversationService.addParticipant(
    req.params.conversationId,
    req.user._id,
    req.body.userId
  );

  res.status(200).json({
    success: true,
    message: "Participant added successfully.",
    data: conversation,
  });
});

// REMOVE PARTICIPANT
const removeParticipant = asyncHandler(async (req, res) => {
  const conversation = await conversationService.removeParticipant(
    req.params.conversationId,
    req.user._id,
    req.params.userId
  );

  console.log("DELETE PARAMS:", req.params);
  console.log("DELETE USER:", req.user._id);

  res.status(200).json({
    success: true,
    message: "Participant removed successfully.",
    data: conversation,
  });
});

module.exports = {
  createConversation,
  getMyConversations,
  getConversationById,
  updateConversation,
  addParticipant,
  removeParticipant,
};