
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../src/app");

const {
  User,
  Notification,
} = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

describe("Notifications API", () => {
  let recipient;
  let sender;
  let thirdUser;

  let recipientToken;
  let senderToken;
  let thirdUserToken;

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

  const createNotification = async (
    recipientId = recipient._id,
    overrides = {}
  ) => {
    return Notification.create({
      recipientId,
      senderId: sender._id,
      type: "message",
      title: "New message",
      message: "You have received a new message.",
      relatedId: new mongoose.Types.ObjectId(),
      relatedModel: "Conversation",
      isRead: false,
      readAt: null,
      ...overrides,
    });
  };

  const getNotifications = (token = recipientToken) => {
    return request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${token}`);
  };

  const getUnreadCount = (token = recipientToken) => {
    return request(app)
      .get("/api/notifications/unread-count")
      .set("Authorization", `Bearer ${token}`);
  };

  beforeEach(async () => {
    recipient = await createUser("candidate");
    sender = await createUser("recruiter");
    thirdUser = await createUser("interviewer");

    recipientToken = generateAccessToken(recipient);
    senderToken = generateAccessToken(sender);
    thirdUserToken = generateAccessToken(thirdUser);
  });

  // --------------------------------------------------
  // GET /api/notifications
  // GET MY NOTIFICATIONS
  // --------------------------------------------------

  describe("GET /api/notifications", () => {
    beforeEach(async () => {
      await Notification.create([
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "message",
          title: "Message one",
          message: "You received your first message.",
          isRead: false,
          readAt: null,
          createdAt: new Date(Date.now() - 3000),
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "interview",
          title: "Interview scheduled",
          message: "Your interview has been scheduled.",
          isRead: true,
          readAt: new Date(),
          createdAt: new Date(Date.now() - 2000),
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "application",
          title: "Application update",
          message: "Your application status has changed.",
          isRead: false,
          readAt: null,
          createdAt: new Date(Date.now() - 1000),
        },
        {
          recipientId: thirdUser._id,
          senderId: sender._id,
          type: "message",
          title: "Private notification",
          message: "This belongs to another user.",
          isRead: false,
        },
      ]);
    });

    it("should retrieve all notifications of the logged-in user", async () => {
      const response = await getNotifications();

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "Notifications retrieved successfully."
      );

      expect(response.body.data).toHaveLength(3);

      expect(response.body.data[0].title).toBe(
        "Application update"
      );

      expect(response.body.data[2].title).toBe(
        "Message one"
      );
    });

    it("should not return notifications belonging to another user", async () => {
      const response = await getNotifications();

      expect(response.statusCode).toBe(200);

      response.body.data.forEach((notification) => {
        expect(notification.recipientId.toString()).toBe(
          recipient._id.toString()
        );
      });

      expect(
        response.body.data.some(
          (notification) =>
            notification.title === "Private notification"
        )
      ).toBe(false);
    });

    it("should return pagination details", async () => {
      const response = await getNotifications();

      expect(response.statusCode).toBe(200);

      expect(response.body.pagination).toMatchObject({
        total: 3,
        page: 1,
        limit: 20,
        totalPages: 1,
        hasMore: false,
      });
    });

    it("should support pagination using page and limit", async () => {
      const response = await request(app)
        .get("/api/notifications?page=1&limit=2")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(2);

      expect(response.body.pagination).toMatchObject({
        total: 3,
        page: 1,
        limit: 2,
        totalPages: 2,
        hasMore: true,
      });
    });

    it("should retrieve the next page of notifications", async () => {
      const response = await request(app)
        .get("/api/notifications?page=2&limit=2")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].title).toBe("Message one");

      expect(response.body.pagination.hasMore).toBe(false);
    });

    it("should filter unread notifications", async () => {
      const response = await request(app)
        .get("/api/notifications?isRead=false")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(2);

      response.body.data.forEach((notification) => {
        expect(notification.isRead).toBe(false);
      });
    });

    it("should filter read notifications", async () => {
      const response = await request(app)
        .get("/api/notifications?isRead=true")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].title).toBe(
        "Interview scheduled"
      );
    });

    it("should filter notifications by type", async () => {
      const response = await request(app)
        .get("/api/notifications?type=message")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].type).toBe("message");
    });

    it("should return an empty array if no notifications exist", async () => {
      await Notification.deleteMany({
        recipientId: recipient._id,
      });

      const response = await getNotifications();

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveLength(0);

      expect(response.body.pagination.total).toBe(0);
      expect(response.body.pagination.totalPages).toBe(0);
    });

    it("should return 400 if page is less than 1", async () => {
      const response = await request(app)
        .get("/api/notifications?page=0")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 if limit exceeds 100", async () => {
      const response = await request(app)
        .get("/api/notifications?limit=101")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 for an invalid notification type", async () => {
      const response = await request(app)
        .get("/api/notifications?type=invalid")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 400 for an invalid isRead value", async () => {
      const response = await request(app)
        .get("/api/notifications?isRead=invalid")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).get(
        "/api/notifications"
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // GET /api/notifications/unread-count
  // GET UNREAD NOTIFICATION COUNT
  // --------------------------------------------------

  describe("GET /api/notifications/unread-count", () => {
    beforeEach(async () => {
      await Notification.create([
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "message",
          title: "Unread one",
          message: "First unread notification.",
          isRead: false,
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "interview",
          title: "Unread two",
          message: "Second unread notification.",
          isRead: false,
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "job",
          title: "Read notification",
          message: "This notification is already read.",
          isRead: true,
          readAt: new Date(),
        },
        {
          recipientId: thirdUser._id,
          senderId: sender._id,
          type: "message",
          title: "Other user's notification",
          message: "This belongs to another user.",
          isRead: false,
        },
      ]);
    });

    it("should return the unread notification count", async () => {
      const response = await getUnreadCount();

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.unreadCount).toBe(2);
    });

    it("should return zero if there are no unread notifications", async () => {
      await Notification.updateMany(
        { recipientId: recipient._id },
        {
          $set: {
            isRead: true,
            readAt: new Date(),
          },
        }
      );

      const response = await getUnreadCount();

      expect(response.statusCode).toBe(200);
      expect(response.body.data.unreadCount).toBe(0);
    });

    it("should not count another user's unread notifications", async () => {
      const response = await getUnreadCount();

      expect(response.statusCode).toBe(200);
      expect(response.body.data.unreadCount).toBe(2);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).get(
        "/api/notifications/unread-count"
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // GET /api/notifications/:notificationId
  // GET NOTIFICATION BY ID
  // --------------------------------------------------

  describe("GET /api/notifications/:notificationId", () => {
    let notification;

    beforeEach(async () => {
      notification = await createNotification();
    });

    it("should retrieve a notification by ID", async () => {
      const response = await request(app)
        .get(`/api/notifications/${notification._id}`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "Notification retrieved successfully."
      );

      expect(response.body.data._id).toBe(
        notification._id.toString()
      );

      expect(response.body.data.title).toBe("New message");
    });

    it("should return 404 if the notification does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/notifications/${fakeId}`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should not allow a user to retrieve another user's notification", async () => {
      const response = await request(app)
        .get(`/api/notifications/${notification._id}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid notification ID", async () => {
      const response = await request(app)
        .get("/api/notifications/invalid-id")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).get(
        `/api/notifications/${notification._id}`
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // PATCH /api/notifications/:notificationId/read
  // MARK ONE NOTIFICATION AS READ
  // --------------------------------------------------

  describe("PATCH /api/notifications/:notificationId/read", () => {
    let notification;

    beforeEach(async () => {
      notification = await createNotification();
    });

    it("should mark a notification as read", async () => {
      const response = await request(app)
        .patch(`/api/notifications/${notification._id}/read`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "Notification marked as read."
      );

      expect(response.body.data.isRead).toBe(true);
      expect(response.body.data.readAt).not.toBeNull();

      const updatedNotification = await Notification.findById(
        notification._id
      );

      expect(updatedNotification.isRead).toBe(true);
      expect(updatedNotification.readAt).toBeInstanceOf(Date);
    });

    it("should not change readAt when an already-read notification is marked as read again", async () => {
      const originalReadAt = new Date("2026-01-01T10:00:00.000Z");

      notification.isRead = true;
      notification.readAt = originalReadAt;

      await notification.save();

      const response = await request(app)
        .patch(`/api/notifications/${notification._id}/read`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.isRead).toBe(true);

      expect(new Date(response.body.data.readAt).getTime()).toBe(
        originalReadAt.getTime()
      );
    });

    it("should return 404 if the notification does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(`/api/notifications/${fakeId}/read`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should not allow a user to mark another user's notification as read", async () => {
      const response = await request(app)
        .patch(`/api/notifications/${notification._id}/read`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);

      const unchangedNotification = await Notification.findById(
        notification._id
      );

      expect(unchangedNotification.isRead).toBe(false);
      expect(unchangedNotification.readAt).toBeNull();
    });

    it("should return 400 for an invalid notification ID", async () => {
      const response = await request(app)
        .patch("/api/notifications/invalid-id/read")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).patch(
        `/api/notifications/${notification._id}/read`
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // PATCH /api/notifications/read-all
  // MARK ALL NOTIFICATIONS AS READ
  // --------------------------------------------------

  describe("PATCH /api/notifications/read-all", () => {
    beforeEach(async () => {
      await Notification.create([
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "message",
          title: "Unread one",
          message: "First unread notification.",
          isRead: false,
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "interview",
          title: "Unread two",
          message: "Second unread notification.",
          isRead: false,
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "job",
          title: "Already read",
          message: "This notification is already read.",
          isRead: true,
          readAt: new Date(),
        },
        {
          recipientId: thirdUser._id,
          senderId: sender._id,
          type: "message",
          title: "Other user's notification",
          message: "This belongs to another user.",
          isRead: false,
        },
      ]);
    });

    it("should mark all unread notifications as read", async () => {
      const response = await request(app)
        .patch("/api/notifications/read-all")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "All notifications marked as read."
      );

      expect(response.body.data.modifiedCount).toBe(2);

      const unreadCount = await Notification.countDocuments({
        recipientId: recipient._id,
        isRead: false,
      });

      expect(unreadCount).toBe(0);
    });

    it("should populate readAt for all updated notifications", async () => {
      const response = await request(app)
        .patch("/api/notifications/read-all")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);

      const notifications = await Notification.find({
        recipientId: recipient._id,
        isRead: true,
      });

      notifications.forEach((item) => {
        expect(item.readAt).toBeInstanceOf(Date);
      });
    });

    it("should not modify notifications belonging to another user", async () => {
      const response = await request(app)
        .patch("/api/notifications/read-all")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);

      const otherUserNotification = await Notification.findOne({
        recipientId: thirdUser._id,
      });

      expect(otherUserNotification.isRead).toBe(false);
      expect(otherUserNotification.readAt).toBeNull();
    });

    it("should return zero modifiedCount if all notifications are already read", async () => {
      await Notification.updateMany(
        { recipientId: recipient._id },
        {
          $set: {
            isRead: true,
            readAt: new Date(),
          },
        }
      );

      const response = await request(app)
        .patch("/api/notifications/read-all")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.modifiedCount).toBe(0);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).patch(
        "/api/notifications/read-all"
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // DELETE /api/notifications/:notificationId
  // DELETE ONE NOTIFICATION
  // --------------------------------------------------

  describe("DELETE /api/notifications/:notificationId", () => {
    let notification;

    beforeEach(async () => {
      notification = await createNotification();
    });

    it("should delete a notification", async () => {
      const response = await request(app)
        .delete(`/api/notifications/${notification._id}`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "Notification deleted successfully."
      );

      const deletedNotification = await Notification.findById(
        notification._id
      );

      expect(deletedNotification).toBeNull();
    });

    it("should not allow a user to delete another user's notification", async () => {
      const response = await request(app)
        .delete(`/api/notifications/${notification._id}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

      expect(response.statusCode).toBe(404);

      const unchangedNotification = await Notification.findById(
        notification._id
      );

      expect(unchangedNotification).not.toBeNull();
    });

    it("should return 404 if the notification does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/notifications/${fakeId}`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should return 400 for an invalid notification ID", async () => {
      const response = await request(app)
        .delete("/api/notifications/invalid-id")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).delete(
        `/api/notifications/${notification._id}`
      );

      expect(response.statusCode).toBe(401);
    });
  });

  // --------------------------------------------------
  // DELETE /api/notifications/read
  // DELETE ALL READ NOTIFICATIONS
  // --------------------------------------------------

  describe("DELETE /api/notifications/read", () => {
    beforeEach(async () => {
      await Notification.create([
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "message",
          title: "Read one",
          message: "First read notification.",
          isRead: true,
          readAt: new Date(),
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "interview",
          title: "Read two",
          message: "Second read notification.",
          isRead: true,
          readAt: new Date(),
        },
        {
          recipientId: recipient._id,
          senderId: sender._id,
          type: "job",
          title: "Unread notification",
          message: "This notification is unread.",
          isRead: false,
          readAt: null,
        },
        {
          recipientId: thirdUser._id,
          senderId: sender._id,
          type: "message",
          title: "Other user's read notification",
          message: "This belongs to another user.",
          isRead: true,
          readAt: new Date(),
        },
      ]);
    });

    it("should delete all read notifications of the logged-in user", async () => {
      const response = await request(app)
        .delete("/api/notifications/read")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "Read notifications deleted successfully."
      );

      expect(response.body.data.deletedCount).toBe(2);

      const remainingReadNotifications =
        await Notification.countDocuments({
          recipientId: recipient._id,
          isRead: true,
        });

      expect(remainingReadNotifications).toBe(0);
    });

    it("should not delete unread notifications", async () => {
      const response = await request(app)
        .delete("/api/notifications/read")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);

      const unreadNotification = await Notification.findOne({
        recipientId: recipient._id,
        isRead: false,
      });

      expect(unreadNotification).not.toBeNull();
      expect(unreadNotification.title).toBe("Unread notification");
    });

    it("should not delete another user's read notifications", async () => {
      const response = await request(app)
        .delete("/api/notifications/read")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);

      const otherUserNotification = await Notification.findOne({
        recipientId: thirdUser._id,
      });

      expect(otherUserNotification).not.toBeNull();
      expect(otherUserNotification.isRead).toBe(true);
    });

    it("should return zero deletedCount if there are no read notifications", async () => {
      await Notification.deleteMany({
        recipientId: recipient._id,
        isRead: true,
      });

      const response = await request(app)
        .delete("/api/notifications/read")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.deletedCount).toBe(0);
    });

    it("should return 401 if the user is not authenticated", async () => {
      const response = await request(app).delete(
        "/api/notifications/read"
      );

      expect(response.statusCode).toBe(401);
    });
  });
});
