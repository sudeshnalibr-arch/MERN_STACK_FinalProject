
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../src/app");

const {
  User,
  Conversation,
} = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

const BASE_URL = "/api/conversations";

// --------------------------------------------------
// TEST HELPERS
// --------------------------------------------------

const createUser = async (overrides = {}) => {
  const user = await User.create({
    name: "Test User",
    firstName: "Test",
    lastName: "User",
    email: `user_${new mongoose.Types.ObjectId()}@test.com`,
    password: "Password@123",
    role: "candidate",
    isActive: true,
    ...overrides,
  });

  return user;
};

const getToken = (user) => {
  return generateAccessToken(user);
};

const createDirectConversation = async (
  creator,
  participant
) => {
  return Conversation.create({
    participants: [creator._id, participant._id],
    type: "direct",
    createdBy: creator._id,
  });
};

const createGroupConversation = async (
  creator,
  participants,
  overrides = {}
) => {
  return Conversation.create({
    participants: [
      creator._id,
      ...participants.map((user) => user._id),
    ],
    type: "group",
    title: "Test Group",
    createdBy: creator._id,
    ...overrides,
  });
};

// --------------------------------------------------
// TEST SUITE
// --------------------------------------------------

describe("Conversation API", () => {
  let user;
  let secondUser;
  let thirdUser;
  let fourthUser;
  let inactiveUser;

  let token;
  let secondUserToken;

  beforeEach(async () => {
    user = await createUser({
      name: "Conversation Creator",
      email: "creator@test.com",
    });

    secondUser = await createUser({
      name: "Second User",
      email: "second@test.com",
    });

    thirdUser = await createUser({
      name: "Third User",
      email: "third@test.com",
    });

    fourthUser = await createUser({
      name: "Fourth User",
      email: "fourth@test.com",
    });

    inactiveUser = await createUser({
      name: "Inactive User",
      email: "inactive@test.com",
      isActive: false,
    });

    token = getToken(user);
    secondUserToken = getToken(secondUser);
  });

  // ==================================================
  // POST /api/conversations
  // CREATE CONVERSATION
  // ==================================================

  describe("POST /", () => {
    test("creates a direct conversation successfully", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [secondUser._id.toString()],
          type: "direct",
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);

      expect(response.body.data.type).toBe("direct");

      expect(response.body.data.participants).toHaveLength(2);

      expect(
        response.body.data.participants.map((p) => p._id)
      ).toContain(user._id.toString());

      expect(
        response.body.data.participants.map((p) => p._id)
      ).toContain(secondUser._id.toString());
    });

    test("creates a group conversation successfully", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [
            secondUser._id.toString(),
            thirdUser._id.toString(),
          ],
          type: "group",
          title: "TalentAI Development Team",
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);

      expect(response.body.data.type).toBe("group");

      expect(response.body.data.title).toBe(
        "TalentAI Development Team"
      );

      expect(response.body.data.participants).toHaveLength(3);
    });

    test("automatically includes the logged-in user", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [secondUser._id.toString()],
          type: "direct",
        });

      expect(response.statusCode).toBe(201);

      const participantIds =
        response.body.data.participants.map((p) => p._id);

      expect(participantIds).toContain(user._id.toString());
    });

    test("returns existing conversation for duplicate direct conversation", async () => {
      const firstResponse = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [secondUser._id.toString()],
          type: "direct",
        });

      const secondResponse = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [secondUser._id.toString()],
          type: "direct",
        });

      expect(firstResponse.statusCode).toBe(201);
      expect(secondResponse.statusCode).toBe(201);

      expect(secondResponse.body.data._id).toBe(
        firstResponse.body.data._id
      );

      expect(await Conversation.countDocuments()).toBe(1);
    });

    test("rejects a direct conversation with no other participant", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [],
          type: "direct",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects a direct conversation with multiple other participants", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [
            secondUser._id.toString(),
            thirdUser._id.toString(),
          ],
          type: "direct",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects a group with fewer than three total participants", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [secondUser._id.toString()],
          type: "group",
          title: "Small Group",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects a group without a title", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [
            secondUser._id.toString(),
            thirdUser._id.toString(),
          ],
          type: "group",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects an invalid participant ID", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: ["invalid-id"],
          type: "direct",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects a participant who does not exist", async () => {
      const fakeUserId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [fakeUserId.toString()],
          type: "direct",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects an inactive participant", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Authorization", `Bearer ${token}`)
        .send({
          participants: [inactiveUser._id.toString()],
          type: "direct",
        });

      expect(response.statusCode).toBe(400);
    });

    test("requires authentication", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .send({
          participants: [secondUser._id.toString()],
          type: "direct",
        });

      expect(response.statusCode).toBe(401);
    });
  });

  // ==================================================
  // GET /api/conversations
  // GET MY CONVERSATIONS
  // ==================================================

  describe("GET /", () => {
    beforeEach(async () => {
      await createDirectConversation(user, secondUser);

      await createGroupConversation(
        user,
        [secondUser, thirdUser]
      );

      await createDirectConversation(thirdUser, fourthUser);
    });

    test("returns conversations of logged-in user", async () => {
      const response = await request(app)
        .get(BASE_URL)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data).toHaveLength(2);

      expect(response.body.pagination.total).toBe(2);
    });

    test("does not return conversations of unrelated users", async () => {
      const response = await request(app)
        .get(BASE_URL)
        .set("Authorization", `Bearer ${token}`);

      const conversationIds = response.body.data.map(
        (conversation) => conversation._id
      );

      expect(conversationIds).toHaveLength(2);
    });

    test("filters conversations by direct type", async () => {
      const response = await request(app)
        .get(`${BASE_URL}?type=direct`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].type).toBe("direct");
    });

    test("filters conversations by group type", async () => {
      const response = await request(app)
        .get(`${BASE_URL}?type=group`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].type).toBe("group");
    });

    test("supports pagination", async () => {
      const response = await request(app)
        .get(`${BASE_URL}?page=1&limit=1`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.pagination).toEqual(
        expect.objectContaining({
          total: 2,
          page: 1,
          limit: 1,
          totalPages: 2,
        })
      );
    });

    test("rejects an invalid page number", async () => {
      const response = await request(app)
        .get(`${BASE_URL}?page=0`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("rejects an invalid conversation type", async () => {
      const response = await request(app)
        .get(`${BASE_URL}?type=invalid`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("requires authentication", async () => {
      const response = await request(app)
        .get(BASE_URL);

      expect(response.statusCode).toBe(401);
    });
  });

  // ==================================================
  // GET /api/conversations/:conversationId
  // GET CONVERSATION BY ID
  // ==================================================

  describe("GET /:conversationId", () => {
    let conversation;

    beforeEach(async () => {
      conversation = await createDirectConversation(
        user,
        secondUser
      );
    });

    test("returns conversation to a participant", async () => {
      const response = await request(app)
        .get(`${BASE_URL}/${conversation._id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data._id).toBe(
        conversation._id.toString()
      );
    });

    test("allows another participant to view conversation", async () => {
      const response = await request(app)
        .get(`${BASE_URL}/${conversation._id}`)
        .set("Authorization", `Bearer ${secondUserToken}`);

      expect(response.statusCode).toBe(200);
    });

    test("denies access to a non-participant", async () => {
      const thirdUserToken = getToken(thirdUser);

      const response = await request(app)
        .get(`${BASE_URL}/${conversation._id}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(403);
    });

    test("returns 404 for a missing conversation", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`${BASE_URL}/${fakeId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(404);
    });

    test("returns 400 for an invalid conversation ID", async () => {
      const response = await request(app)
        .get(`${BASE_URL}/invalid-id`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("requires authentication", async () => {
      const response = await request(app)
        .get(`${BASE_URL}/${conversation._id}`);

      expect(response.statusCode).toBe(401);
    });
  });

  // ==================================================
  // PATCH /api/conversations/:conversationId
  // UPDATE GROUP CONVERSATION
  // ==================================================

  describe("PATCH /:conversationId", () => {
    let groupConversation;

    beforeEach(async () => {
      groupConversation = await createGroupConversation(
        user,
        [secondUser, thirdUser]
      );
    });

    test("allows group creator to update group title", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${groupConversation._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "Updated TalentAI Group",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.title).toBe(
        "Updated TalentAI Group"
      );
    });

    test("does not allow another participant to update group title", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${groupConversation._id}`)
        .set("Authorization", `Bearer ${secondUserToken}`)
        .send({
          title: "Unauthorized Update",
        });

      expect(response.statusCode).toBe(403);
    });

    test("does not allow updating a direct conversation title", async () => {
      const directConversation =
        await createDirectConversation(user, fourthUser);

      const response = await request(app)
        .patch(`${BASE_URL}/${directConversation._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "New Title",
        });

      expect(response.statusCode).toBe(400);
    });

    test("returns 404 for a missing conversation", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(`${BASE_URL}/${fakeId}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "Updated Group",
        });

      expect(response.statusCode).toBe(404);
    });

    test("rejects an empty title", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${groupConversation._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects a title shorter than two characters", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${groupConversation._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "A",
        });

      expect(response.statusCode).toBe(400);
    });

    test("requires authentication", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${groupConversation._id}`)
        .send({
          title: "Updated Group",
        });

      expect(response.statusCode).toBe(401);
    });
  });

  // ==================================================
  // POST /api/conversations/:conversationId/participants
  // ADD PARTICIPANT
  // ==================================================

  describe("POST /:conversationId/participants", () => {
    let groupConversation;

    beforeEach(async () => {
      groupConversation = await createGroupConversation(
        user,
        [secondUser, thirdUser]
      );
    });

    test("allows group creator to add a participant", async () => {
      const response = await request(app)
        .post(
          `${BASE_URL}/${groupConversation._id}/participants`
        )
        .set("Authorization", `Bearer ${token}`)
        .send({
          userId: fourthUser._id.toString(),
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.participants).toHaveLength(4);

      const participantIds =
        response.body.data.participants.map((p) => p._id);

      expect(participantIds).toContain(
        fourthUser._id.toString()
      );
    });

    test("does not allow a regular participant to add another user", async () => {
      const response = await request(app)
        .post(
          `${BASE_URL}/${groupConversation._id}/participants`
        )
        .set("Authorization", `Bearer ${secondUserToken}`)
        .send({
          userId: fourthUser._id.toString(),
        });

      expect(response.statusCode).toBe(403);
    });

    test("does not allow adding an existing participant", async () => {
      const response = await request(app)
        .post(
          `${BASE_URL}/${groupConversation._id}/participants`
        )
        .set("Authorization", `Bearer ${token}`)
        .send({
          userId: secondUser._id.toString(),
        });

      expect(response.statusCode).toBe(400);
    });

    test("does not allow adding a participant to a direct conversation", async () => {
      const directConversation =
        await createDirectConversation(user, fourthUser);

      const response = await request(app)
        .post(
          `${BASE_URL}/${directConversation._id}/participants`
        )
        .set("Authorization", `Bearer ${token}`)
        .send({
          userId: thirdUser._id.toString(),
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects an invalid user ID", async () => {
      const response = await request(app)
        .post(
          `${BASE_URL}/${groupConversation._id}/participants`
        )
        .set("Authorization", `Bearer ${token}`)
        .send({
          userId: "invalid-id",
        });

      expect(response.statusCode).toBe(400);
    });

    test("rejects an inactive user", async () => {
      const response = await request(app)
        .post(
          `${BASE_URL}/${groupConversation._id}/participants`
        )
        .set("Authorization", `Bearer ${token}`)
        .send({
          userId: inactiveUser._id.toString(),
        });

      expect(response.statusCode).toBe(400);
    });

    test("returns 404 for a missing conversation", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(`${BASE_URL}/${fakeId}/participants`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          userId: fourthUser._id.toString(),
        });

      expect(response.statusCode).toBe(404);
    });

    test("requires authentication", async () => {
      const response = await request(app)
        .post(
          `${BASE_URL}/${groupConversation._id}/participants`
        )
        .send({
          userId: fourthUser._id.toString(),
        });

      expect(response.statusCode).toBe(401);
    });
  });

  // ==================================================
  // DELETE /api/conversations/:conversationId/participants/:userId
  // REMOVE PARTICIPANT
  // ==================================================

  describe("DELETE /:conversationId/participants/:userId", () => {
    let groupConversation;

    beforeEach(async () => {
      groupConversation = await createGroupConversation(
        user,
        [secondUser, thirdUser, fourthUser]
      );
    });

    test("allows group creator to remove a participant", async () => {
      const response = await request(app)
        .delete(
          `${BASE_URL}/${groupConversation._id}/participants/${fourthUser._id}`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.participants).toHaveLength(3);

      const participantIds =
        response.body.data.participants.map((p) => p._id);

      expect(participantIds).not.toContain(
        fourthUser._id.toString()
      );
    });

    test("does not allow a regular participant to remove another participant", async () => {
      const response = await request(app)
        .delete(
          `${BASE_URL}/${groupConversation._id}/participants/${fourthUser._id}`
        )
        .set("Authorization", `Bearer ${secondUserToken}`);

      expect(response.statusCode).toBe(403);
    });

    test("does not allow the creator to remove themselves", async () => {
      const response = await request(app)
        .delete(
          `${BASE_URL}/${groupConversation._id}/participants/${user._id}`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("does not allow removing a participant from a direct conversation", async () => {
      const directConversation =
        await createDirectConversation(user, secondUser);

      const response = await request(app)
        .delete(
          `${BASE_URL}/${directConversation._id}/participants/${secondUser._id}`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("returns 404 when the user is not a group participant", async () => {
      const response = await request(app)
        .delete(
          `${BASE_URL}/${groupConversation._id}/participants/${inactiveUser._id}`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(404);
    });

    test("does not allow removing a member if group would have fewer than three participants", async () => {
      const smallGroup = await createGroupConversation(
        user,
        [secondUser, thirdUser]
      );

      const response = await request(app)
        .delete(
          `${BASE_URL}/${smallGroup._id}/participants/${thirdUser._id}`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("returns 404 for a missing conversation", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(
          `${BASE_URL}/${fakeId}/participants/${fourthUser._id}`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(404);
    });

    test("returns 400 for an invalid user ID", async () => {
      const response = await request(app)
        .delete(
          `${BASE_URL}/${groupConversation._id}/participants/invalid-id`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test("requires authentication", async () => {
      const response = await request(app)
        .delete(
          `${BASE_URL}/${groupConversation._id}/participants/${fourthUser._id}`
        );

      expect(response.statusCode).toBe(401);
    });
  });
});
