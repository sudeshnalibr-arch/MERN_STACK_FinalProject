const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../src/app");

const {
  User,
  Conversation,
  Message,
  Notification,
} = require("../../src/models");

const { generateAccessToken } = require("../../src/services/token.service");

const { getIO } = require("../../src/config/socket");

// Mock Socket.IO so tests do not require a running socket server.
jest.mock("../../src/config/socket", () => ({
  getIO: jest.fn(),
}));

describe("Messages API", () => {
  let sender;
  let receiver;
  let thirdUser;

  let senderToken;
  let receiverToken;
  let thirdUserToken;

  let conversation;

  const mockEmit = jest.fn();
  const mockTo = jest.fn(() => ({
    emit: mockEmit,
  }));

  const createUser = async (role = "candidate") => {
    return User.create({
      name: `Test ${role} ${Date.now()} ${Math.random()}`,
      firstName: "Test",
      lastName: role,
      email: `${role}-${Date.now()}-${Math.random()}@example.com`,
      password: "Password@123",
      role,
      isActive: true,
    });
  };

  const createMessage = async (overrides = {}) => {
    return Message.create({
      conversationId: conversation._id,
      senderId: sender._id,
      messageType: "text",
      content: "Test message",
      readBy: [sender._id],
      ...overrides,
    });
  };

  const sendMessage = (token = senderToken) => {
    return request(app)
      .post("/api/messages")
      .set("Authorization", `Bearer ${token}`);
  };

  const getMessages = (token = senderToken) => {
    return request(app)
      .get(`/api/messages/conversation/${conversation._id}`)
      .set("Authorization", `Bearer ${token}`);
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    getIO.mockReturnValue({
      to: mockTo,
    });

    sender = await createUser("candidate");
    receiver = await createUser("recruiter");
    thirdUser = await createUser("interviewer");

    senderToken = generateAccessToken(sender);
    receiverToken = generateAccessToken(receiver);
    thirdUserToken = generateAccessToken(thirdUser);

    conversation = await Conversation.create({
      participants: [sender._id, receiver._id],
      type: "direct",
      createdBy: sender._id,
      isActive: true,
    });
  });

  // --------------------------------------------------
  // POST /api/messages
  // CREATE MESSAGE
  // --------------------------------------------------

  describe("POST /api/messages", () => {
    it("should create a text message successfully", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "Hello, how are you?",
        messageType: "text",
      });

      if (response.statusCode !== 201) {
        throw new Error(
          "MESSAGE API ERROR: " + JSON.stringify(response.body, null, 2),
        );
      }

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Message sent successfully.");

      expect(response.body.data.content).toBe("Hello, how are you?");

      expect(response.body.data.messageType).toBe("text");

      expect(response.body.data.senderId._id.toString()).toBe(
        sender._id.toString(),
      );

      const savedMessage = await Message.findOne({
        conversationId: conversation._id,
      });

      expect(savedMessage).not.toBeNull();
      expect(savedMessage.content).toBe("Hello, how are you?");

      expect(savedMessage.readBy).toContainEqual(sender._id);
    });

    it("should create an image message with an attachment", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "image",
        attachments: [
          {
            url: "https://example.com/image.png",
            fileName: "image.png",
            mimeType: "image/png",
            size: 1024,
          },
        ],
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.data.messageType).toBe("image");

      expect(response.body.data.attachments).toHaveLength(1);
      expect(response.body.data.attachments[0].url).toBe(
        "https://example.com/image.png",
      );
    });

    it("should create a file message with an attachment", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "file",
        attachments: [
          {
            url: "https://example.com/resume.pdf",
            fileName: "resume.pdf",
            mimeType: "application/pdf",
            size: 2048,
          },
        ],
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.data.messageType).toBe("file");

      expect(response.body.data.attachments[0].fileName).toBe("resume.pdf");
    });

    it("should update the conversation's lastMessage field", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "Latest message",
        messageType: "text",
      });

      console.log("CREATE MESSAGE RESPONSE:", response.body);
      expect(response.statusCode).toBe(201);

      const updatedConversation = await Conversation.findById(conversation._id);

      expect(updatedConversation.lastMessage.toString()).toBe(
        response.body.data._id,
      );

      expect(updatedConversation.lastMessageAt).toBeInstanceOf(Date);
    });

    it("should create notifications for other conversation participants", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "Hello receiver",
        messageType: "text",
      });

      expect(response.statusCode).toBe(201);

      const notification = await Notification.findOne({
        recipientId: receiver._id,
        type: "message",
      });

      expect(notification).not.toBeNull();
      expect(notification.title).toBe("New message");

      expect(notification.senderId.toString()).toBe(sender._id.toString());

      expect(notification.relatedId.toString()).toBe(
        conversation._id.toString(),
      );

      expect(notification.relatedModel).toBe("Conversation");
    });

    it("should broadcast the message through Socket.IO", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "Socket message",
        messageType: "text",
      });

      expect(response.statusCode).toBe(201);

      expect(mockTo).toHaveBeenCalledWith(`conversation:${conversation._id}`);

      expect(mockEmit).toHaveBeenCalledWith(
        "chat:new-message",
        expect.objectContaining({
          content: "Socket message",
        }),
      );
    });

    it("should not create a message if the user is not a conversation participant", async () => {
      const response = await sendMessage(thirdUserToken).send({
        conversationId: conversation._id.toString(),
        content: "Unauthorized message",
        messageType: "text",
      });

      expect(response.statusCode).toBe(404);

      expect(
        await Message.countDocuments({
          conversationId: conversation._id,
        }),
      ).toBe(0);
    });

    it("should return 404 if the conversation does not exist", async () => {
      const fakeConversationId = new mongoose.Types.ObjectId();

      const response = await sendMessage().send({
        conversationId: fakeConversationId.toString(),
        content: "Hello",
        messageType: "text",
      });

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid conversation ID", async () => {
      const response = await sendMessage().send({
        conversationId: "invalid-id",
        content: "Hello",
        messageType: "text",
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if text content is missing", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "text",
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if text content is empty", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "   ",
        messageType: "text",
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if message content exceeds 5000 characters", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "a".repeat(5001),
        messageType: "text",
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if image message has no attachment", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "image",
        attachments: [],
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if file message has no attachment", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "file",
        attachments: [],
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 for an invalid attachment URL", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "image",
        attachments: [
          {
            url: "not-a-valid-url",
          },
        ],
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if more than five attachments are provided", async () => {
      const attachments = Array.from({ length: 6 }, (_, index) => ({
        url: `https://example.com/image-${index}.png`,
      }));

      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        messageType: "image",
        attachments,
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 for an unsupported message type", async () => {
      const response = await sendMessage().send({
        conversationId: conversation._id.toString(),
        content: "Unsupported message",
        messageType: "video",
      });

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).post("/api/messages").send({
        conversationId: conversation._id.toString(),
        content: "Hello",
        messageType: "text",
      });

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // GET /api/messages/conversation/:conversationId
  // GET CONVERSATION MESSAGES
  // --------------------------------------------------

  describe("GET /api/messages/conversation/:conversationId", () => {
    beforeEach(async () => {
  const baseTime = Date.now();

  await Message.create([
    {
      conversationId: conversation._id,
      senderId: sender._id,
      content: "Message one",
      readBy: [sender._id],
      createdAt: new Date(baseTime),
    },
    {
      conversationId: conversation._id,
      senderId: receiver._id,
      content: "Message two",
      readBy: [receiver._id],
      createdAt: new Date(baseTime + 1000),
    },
    {
      conversationId: conversation._id,
      senderId: sender._id,
      content: "Message three",
      readBy: [sender._id],
      createdAt: new Date(baseTime + 2000),
    },
  ]);
});

    it("should retrieve all messages of a conversation", async () => {
      const response = await getMessages();

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);

      expect(response.body.data[0].content).toBe("Message one");
      expect(response.body.data[2].content).toBe("Message three");
    });

    it("should return pagination details", async () => {
      const response = await getMessages();

      expect(response.statusCode).toBe(200);

      expect(response.body.pagination).toMatchObject({
        total: 3,
        page: 1,
        limit: 30,
        totalPages: 1,
        hasMore: false,
      });
    });

    it("should support pagination using page and limit", async () => {
      const response = await request(app)
        .get(`/api/messages/conversation/${conversation._id}?page=1&limit=2`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.total).toBe(3);
      expect(response.body.pagination.totalPages).toBe(2);
      expect(response.body.pagination.hasMore).toBe(true);
    });

    it("should retrieve the next page of messages", async () => {
      const response = await request(app)
        .get(`/api/messages/conversation/${conversation._id}?page=2&limit=2`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].content).toBe("Message three");
      expect(response.body.pagination.hasMore).toBe(false);
    });

    it("should exclude soft-deleted messages", async () => {
      await Message.create({
        conversationId: conversation._id,
        senderId: sender._id,
        content: "Deleted message",
        isDeleted: true,
      });

      const response = await getMessages();

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(3);

      expect(
        response.body.data.some(
          (message) => message.content === "Deleted message",
        ),
      ).toBe(false);
    });

    it("should retrieve messages before the specified date", async () => {
      const messages = await Message.find({
        conversationId: conversation._id,
      }).sort({ createdAt: 1 });

      const before = messages[2].createdAt.toISOString();

      const response = await request(app)
        .get(
          `/api/messages/conversation/${conversation._id}?before=${encodeURIComponent(before)}`,
        )
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(2);
    });

    it("should return an empty array if the conversation has no messages", async () => {
      const emptyConversation = await Conversation.create({
        participants: [sender._id, receiver._id],
        type: "direct",
        createdBy: sender._id,
      });

      const response = await request(app)
        .get(`/api/messages/conversation/${emptyConversation._id}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(0);
      expect(response.body.pagination.total).toBe(0);
    });

    it("should return 404 if the user is not a conversation participant", async () => {
      const response = await getMessages(thirdUserToken);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the conversation does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/messages/conversation/${fakeId}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid conversation ID", async () => {
      const response = await request(app)
        .get("/api/messages/conversation/invalid-id")
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if page is less than 1", async () => {
      const response = await request(app)
        .get(`/api/messages/conversation/${conversation._id}?page=0`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if limit exceeds 100", async () => {
      const response = await request(app)
        .get(`/api/messages/conversation/${conversation._id}?limit=101`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 for an invalid before date", async () => {
      const response = await request(app)
        .get(
          `/api/messages/conversation/${conversation._id}?before=invalid-date`,
        )
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).get(
        `/api/messages/conversation/${conversation._id}`,
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // GET /api/messages/:messageId
  // GET MESSAGE BY ID
  // --------------------------------------------------

  describe("GET /api/messages/:messageId", () => {
    let message;

    beforeEach(async () => {
      message = await createMessage();
    });

    it("should retrieve a message by ID", async () => {
      const response = await request(app)
        .get(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.content).toBe("Test message");
    });

    it("should allow another conversation participant to retrieve the message", async () => {
      const response = await request(app)
        .get(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data._id).toBe(message._id.toString());
    });

    it("should return 404 if the message does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/messages/${fakeId}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 for a soft-deleted message", async () => {
      message.isDeleted = true;
      await message.save();

      const response = await request(app)
        .get(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the user is not a conversation participant", async () => {
      const response = await request(app)
        .get(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid message ID", async () => {
      const response = await request(app)
        .get("/api/messages/invalid-id")
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).get(`/api/messages/${message._id}`);

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // PATCH /api/messages/:messageId/read
  // MARK SINGLE MESSAGE AS READ
  // --------------------------------------------------

  describe("PATCH /api/messages/:messageId/read", () => {
    let message;

    beforeEach(async () => {
      message = await createMessage({
        senderId: sender._id,
        readBy: [sender._id],
      });
    });

    it("should mark a message as read", async () => {
      const response = await request(app)
        .patch(`/api/messages/${message._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const updatedMessage = await Message.findById(message._id);

      expect(updatedMessage.readBy).toContainEqual(receiver._id);
    });

    it("should not add duplicate user IDs to readBy", async () => {
      await Message.updateOne(
        { _id: message._id },
        { $addToSet: { readBy: receiver._id } },
      );

      const response = await request(app)
        .patch(`/api/messages/${message._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);

      const updatedMessage = await Message.findById(message._id);

      const receiverCount = updatedMessage.readBy.filter(
        (id) => id.toString() === receiver._id.toString(),
      ).length;

      expect(receiverCount).toBe(1);
    });

    it("should return 404 if the message does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(`/api/messages/${fakeId}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the message is deleted", async () => {
      message.isDeleted = true;
      await message.save();

      const response = await request(app)
        .patch(`/api/messages/${message._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the user is not a conversation participant", async () => {
      const response = await request(app)
        .patch(`/api/messages/${message._id}/read`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid message ID", async () => {
      const response = await request(app)
        .patch("/api/messages/invalid-id/read")
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).patch(
        `/api/messages/${message._id}/read`,
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // PATCH /api/messages/conversation/:conversationId/read
  // MARK ALL CONVERSATION MESSAGES AS READ
  // --------------------------------------------------

  describe("PATCH /api/messages/conversation/:conversationId/read", () => {
    beforeEach(async () => {
      await Message.create([
        {
          conversationId: conversation._id,
          senderId: sender._id,
          content: "Sender message one",
          readBy: [sender._id],
        },
        {
          conversationId: conversation._id,
          senderId: sender._id,
          content: "Sender message two",
          readBy: [sender._id],
        },
        {
          conversationId: conversation._id,
          senderId: receiver._id,
          content: "Receiver message",
          readBy: [receiver._id],
        },
      ]);
    });

    it("should mark all messages from other participants as read", async () => {
      const response = await request(app)
        .patch(`/api/messages/conversation/${conversation._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.modifiedCount).toBe(2);

      const messages = await Message.find({
        conversationId: conversation._id,
        senderId: sender._id,
      });

      messages.forEach((message) => {
        expect(message.readBy).toContainEqual(receiver._id);
      });
    });

    it("should not mark the current user's own messages as read", async () => {
      await request(app)
        .patch(`/api/messages/conversation/${conversation._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      const ownMessage = await Message.findOne({
        conversationId: conversation._id,
        senderId: receiver._id,
      });

      expect(
        ownMessage.readBy.some((id) => id.toString() === sender._id.toString()),
      ).toBe(false);
    });

    it("should not modify messages that are already read", async () => {
      await Message.updateMany(
        {
          conversationId: conversation._id,
          senderId: sender._id,
        },
        {
          $addToSet: {
            readBy: receiver._id,
          },
        },
      );

      const response = await request(app)
        .patch(`/api/messages/conversation/${conversation._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.modifiedCount).toBe(0);
    });

    it("should not mark deleted messages as read", async () => {
      await Message.create({
        conversationId: conversation._id,
        senderId: sender._id,
        content: "Deleted message",
        isDeleted: true,
        readBy: [sender._id],
      });

      const response = await request(app)
        .patch(`/api/messages/conversation/${conversation._id}/read`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);

      const deletedMessage = await Message.findOne({
        content: "Deleted message",
      });

      expect(deletedMessage.readBy).not.toContainEqual(receiver._id);
    });

    it("should return 404 if the user is not a conversation participant", async () => {
      const response = await request(app)
        .patch(`/api/messages/conversation/${conversation._id}/read`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the conversation does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(`/api/messages/conversation/${fakeId}/read`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid conversation ID", async () => {
      const response = await request(app)
        .patch("/api/messages/conversation/invalid-id/read")
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).patch(
        `/api/messages/conversation/${conversation._id}/read`,
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // DELETE /api/messages/:messageId
  // DELETE MESSAGE
  // --------------------------------------------------

  describe("DELETE /api/messages/:messageId", () => {
    let message;

    beforeEach(async () => {
      message = await createMessage({
        content: "Message to delete",
        attachments: [
          {
            url: "https://example.com/file.pdf",
            fileName: "file.pdf",
          },
        ],
      });
    });

    it("should allow the sender to delete their own message", async () => {
      const response = await request(app)
        .delete(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Message deleted successfully.");

      const deletedMessage = await Message.findById(message._id);

      expect(deletedMessage.isDeleted).toBe(true);
      expect(deletedMessage.content).toBe("");
      expect(deletedMessage.attachments).toHaveLength(0);
    });

    it("should not allow another participant to delete someone else's message", async () => {
      const response = await request(app)
        .delete(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(403);

      const unchangedMessage = await Message.findById(message._id);

      expect(unchangedMessage.isDeleted).toBe(false);
      expect(unchangedMessage.content).toBe("Message to delete");
    });

    it("should return 404 if the message does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/messages/${fakeId}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the message is already deleted", async () => {
      message.isDeleted = true;
      await message.save();

      const response = await request(app)
        .delete(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 404 if the user is not a conversation participant", async () => {
      const response = await request(app)
        .delete(`/api/messages/${message._id}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid message ID", async () => {
      const response = await request(app)
        .delete("/api/messages/invalid-id")
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).delete(
        `/api/messages/${message._id}`,
      );

      expect(response.statusCode).toBe(401);
    });
  });
});
