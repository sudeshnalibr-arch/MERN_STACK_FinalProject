
const validUser = {
  name: "John Smith",
  email: "john.test@example.com",
  password: "Test@1234",
  role: "candidate",
};

const recruiterUser = {
  name: "Recruiter Test",
  email: "recruiter.test@example.com",
  password: "Recruiter@1234",
  role: "recruiter",
};

const adminUser = {
  name: "Admin Test",
  email: "admin.test@example.com",
  password: "Admin@1234",
  role: "admin",
};

const invalidUser = {
  name: "",
  email: "invalid-email",
  password: "123",
  role: "unknown",
};

module.exports = {
  validUser,
  recruiterUser,
  adminUser,
  invalidUser,
};
