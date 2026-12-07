
const mongoose = require("mongoose");

const { Conversation, User } = require("../../models");

// Create a standard error
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Check whether a user belongs to a conversation
const isParticipant = (conversation, userId) => {
  return conversation.participants.some((participant) => {
    const participantId = participant._id || participant;
    return participantId.toString() === userId.toString();
  });
};

// Check whether all supplied users exist and are active
const validateParticipants = async (participantIds) => {
  const uniqueIds = [
    ...new Set(participantIds.map((id) => id.toString())),
  ];

  const users = await User.find({
    _id: { $in: uniqueIds },
    isActive: true,
  }).select("_id name email role profileImage");

  if (users.length !== uniqueIds.length) {
    throw createError(
      "One or more participants do not exist or are inactive.",
      400
    );
  }

  return users;
};

// CREATE CONVERSATION
const createConversation = async (userId, data) => {
  const { participants, type, title } = data;

  // Include the logged-in user automatically
  const participantIds = [
    ...new Set([
      userId.toString(),
      ...participants.map((id) => id.toString()),
    ]),
  ];

  // Validate participant count
  if (type === "direct" && participantIds.length !== 2) {
    throw createError(
      "A direct conversation must have exactly two participants."
    );
  }

  if (type === "group" && participantIds.length < 3) {
    throw createError(
      "A group conversation must have at least three participants."
    );
  }

  // Validate all participants
  await validateParticipants(participantIds);

  // Prevent duplicate direct conversations.
  // If an active conversation already exists, return it.
  if (type === "direct") {
    const existingConversation = await Conversation.findOne({
      type: "direct",
      participants: {
        $all: participantIds,
        $size: 2,
      },
      isActive: true,
    })
      .populate("participants", "name email profileImage role")
      .populate("createdBy", "name email")
      .populate("lastMessage");

    if (existingConversation) {
      return existingConversation;
    }
  }

  const conversation = await Conversation.create({
    participants: participantIds,
    type,
    title: type === "group" ? title : null,
    createdBy: userId,
  });

  return Conversation.findById(conversation._id)
    .populate("participants", "name email profileImage role")
    .populate("createdBy", "name email")
    .populate("lastMessage");
};

// GET ALL CONVERSATIONS FOR LOGGED-IN USER
const getMyConversations = async (userId, query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {
    participants: userId,
    isActive: true,
  };

  if (query.type) {
    filter.type = query.type;
  }

  const [conversations, total] = await Promise.all([
    Conversation.find(filter)
      .populate("participants", "name email profileImage role")
      .populate("createdBy", "name email")
      .populate({
        path: "lastMessage",
        populate: {
          path: "senderId",
          select: "name profileImage",
        },
      })
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Conversation.countDocuments(filter),
  ]);

  return {
    conversations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET SINGLE CONVERSATION
const getConversationById = async (conversationId, userId) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw createError("Invalid conversation ID.");
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    isActive: true,
  })
    .populate("participants", "name email profileImage role")
    .populate("createdBy", "name email")
    .populate("lastMessage");

  if (!conversation) {
    throw createError("Conversation not found.", 404);
  }

  if (!isParticipant(conversation, userId)) {
    throw createError(
      "You are not allowed to access this conversation.",
      403
    );
  }

  return conversation;
};

// UPDATE GROUP TITLE
const updateConversation = async (conversationId, userId, data) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    isActive: true,
  });

  if (!conversation) {
    throw createError("Conversation not found.", 404);
  }

  if (!isParticipant(conversation, userId)) {
    throw createError("Access denied.", 403);
  }

  if (conversation.type !== "group") {
    throw createError(
      "Only group conversations can have their title updated."
    );
  }

  if (conversation.createdBy.toString() !== userId.toString()) {
    throw createError(
      "Only the group creator can update the group title.",
      403
    );
  }

  conversation.title = data.title;
  await conversation.save();

  return conversation
    .populate("participants", "name email profileImage role")
    .then((result) => result.populate("createdBy", "name email"));
};

// ADD PARTICIPANT TO GROUP
const addParticipant = async (conversationId, userId, newUserId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    isActive: true,
  });

  if (!conversation) {
    throw createError("Conversation not found.", 404);
  }

  if (!isParticipant(conversation, userId)) {
    throw createError("Access denied.", 403);
  }

  if (conversation.type !== "group") {
    throw createError(
      "Participants can only be added to group conversations."
    );
  }

  if (conversation.createdBy.toString() !== userId.toString()) {
    throw createError(
      "Only the group creator can add participants.",
      403
    );
  }

  if (conversation.participants.some(
    (id) => id.toString() === newUserId.toString()
  )) {
    throw createError("This user is already a participant.");
  }

  await validateParticipants([newUserId]);

  conversation.participants.push(newUserId);
  await conversation.save();

  return conversation
    .populate("participants", "name email profileImage role")
    .then((result) => result.populate("createdBy", "name email"));
};

// REMOVE PARTICIPANT FROM GROUP
const removeParticipant = async (
  conversationId,
  userId,
  participantId
) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    isActive: true,
  });

  if (!conversation) {
    throw createError("Conversation not found.", 404);
  }

  if (!isParticipant(conversation, userId)) {
    throw createError("Access denied.", 403);
  }

  if (conversation.type !== "group") {
    throw createError(
      "Participants can only be removed from group conversations."
    );
  }

  if (conversation.createdBy.toString() !== userId.toString()) {
    throw createError(
      "Only the group creator can remove participants.",
      403
    );
  }

  if (participantId.toString() === userId.toString()) {
    throw createError(
      "The group creator cannot remove themselves using this operation."
    );
  }

  const isMember = conversation.participants.some(
    (id) => id.toString() === participantId.toString()
  );

  if (!isMember) {
    throw createError(
      "This user is not a participant in the conversation.",
      404
    );
  }

  // Keep the minimum of three participants for group conversations
  if (conversation.participants.length <= 3) {
    throw createError(
      "A group conversation must have at least three participants."
    );
  }

  conversation.participants = conversation.participants.filter(
    (id) => id.toString() !== participantId.toString()
  );

  await conversation.save();

  return conversation
    .populate("participants", "name email profileImage role")
    .then((result) => result.populate("createdBy", "name email"));
};

module.exports = {
  createConversation,
  getMyConversations,
  getConversationById,
  updateConversation,
  addParticipant,
  removeParticipant,
};
