
const questionBank = [
  // JavaScript
  {
    roleTags: ["javascript", "node", "react", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is the difference between var, let, and const in JavaScript?",
    expectedAnswer:
      "var is function scoped and can be redeclared. let is block scoped and can be reassigned but cannot be redeclared in the same scope. const is block scoped and cannot be reassigned after initialization.",
    hints: ["Scope", "Redeclaration", "Reassignment"],
  },
  {
    roleTags: ["javascript", "node", "react", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is a closure in JavaScript?",
    expectedAnswer:
      "A closure is created when an inner function remembers and can access variables from its outer function scope even after the outer function has finished executing.",
    hints: ["Inner function", "Outer scope", "Lexical environment"],
  },
  {
    roleTags: ["javascript", "node", "react", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the difference between == and === in JavaScript?",
    expectedAnswer:
      "The == operator compares values after type coercion, whereas === compares both value and data type without type coercion.",
    hints: ["Equality", "Type coercion", "Strict equality"],
  },
  {
    roleTags: ["javascript", "node", "react", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the difference between synchronous and asynchronous JavaScript?",
    expectedAnswer:
      "Synchronous code executes one operation at a time and waits for each operation to finish. Asynchronous code allows operations such as timers or network requests to complete later without blocking the main execution flow.",
    hints: ["Execution", "Blocking", "Callbacks and promises"],
  },

  // Node.js and Express
  {
    roleTags: ["node", "node.js", "backend", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is Node.js?",
    expectedAnswer:
      "Node.js is a JavaScript runtime built on the V8 engine. It allows JavaScript to run outside the browser and is commonly used to build server-side applications and APIs.",
    hints: ["Runtime", "V8 engine", "Server-side JavaScript"],
  },
  {
    roleTags: ["node", "node.js", "backend", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the Event Loop in Node.js?",
    expectedAnswer:
      "The Event Loop is the mechanism that allows Node.js to handle asynchronous operations. It processes callbacks and coordinates execution so Node.js can handle I/O without blocking the main JavaScript thread.",
    hints: ["Asynchronous", "Callbacks", "Non-blocking I/O"],
  },
  {
    roleTags: ["node", "node.js", "backend", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is middleware in Express.js?",
    expectedAnswer:
      "Middleware is a function that has access to the request, response, and next function. It can execute code, modify request or response objects, end the response, or pass control to the next middleware.",
    hints: ["Request", "Response", "Next function"],
  },
  {
    roleTags: ["node", "node.js", "backend", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the difference between PUT and PATCH?",
    expectedAnswer:
      "PUT is generally used to replace a resource completely, while PATCH is used to update selected fields of an existing resource.",
    hints: ["HTTP methods", "Replace", "Partial update"],
  },
  {
    roleTags: ["node", "node.js", "backend", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is JWT authentication?",
    expectedAnswer:
      "JWT stands for JSON Web Token. It is a token format used to securely transmit claims between parties. After successful authentication, the server can issue a signed token that the client sends with subsequent requests.",
    hints: ["Token", "Authentication", "Signature"],
  },

  // React and frontend
  {
    roleTags: ["react", "frontend", "javascript", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is React?",
    expectedAnswer:
      "React is a JavaScript library for building user interfaces using reusable components. It uses a declarative approach to update the UI when application data changes.",
    hints: ["JavaScript library", "Components", "User interface"],
  },
  {
    roleTags: ["react", "frontend", "javascript", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is the difference between props and state in React?",
    expectedAnswer:
      "Props are read-only values passed from a parent component to a child component. State is data managed inside a component and can change over time, causing the component to re-render.",
    hints: ["Parent to child", "Read-only", "Component data"],
  },
  {
    roleTags: ["react", "frontend", "javascript", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the purpose of useEffect in React?",
    expectedAnswer:
      "useEffect is a React Hook used to synchronize a component with external systems, such as fetching data, setting up subscriptions, or managing timers. It can return a cleanup function.",
    hints: ["React Hook", "Side effects", "Cleanup"],
  },
  {
    roleTags: ["react", "frontend", "javascript", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the Virtual DOM?",
    expectedAnswer:
      "The Virtual DOM is an in-memory representation of the UI. React uses it to determine what changed between renders and update the necessary parts of the actual DOM.",
    hints: ["In-memory representation", "UI changes", "DOM updates"],
  },

  // Database and general backend
  {
    roleTags: ["database", "mongodb", "backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is MongoDB?",
    expectedAnswer:
      "MongoDB is a NoSQL document database that stores data in flexible BSON documents organized into collections.",
    hints: ["NoSQL", "Documents", "Collections"],
  },
  {
    roleTags: ["database", "mongodb", "backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the difference between SQL and NoSQL databases?",
    expectedAnswer:
      "SQL databases generally use relational tables and structured schemas, while NoSQL databases use models such as documents, key-value pairs, or graphs and often support more flexible data structures.",
    hints: ["Tables", "Documents", "Schema"],
  },
  {
    roleTags: ["database", "mongodb", "backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is an index in a database?",
    expectedAnswer:
      "A database index is a data structure that helps the database find records more efficiently. It can improve read performance, but it also requires storage and can add overhead to writes.",
    hints: ["Faster queries", "Search", "Write overhead"],
  },
  {
    roleTags: ["backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "easy",
    question: "What is a REST API?",
    expectedAnswer:
      "A REST API is an interface that follows REST architectural principles. It commonly uses HTTP methods such as GET, POST, PUT, PATCH, and DELETE to work with resources.",
    hints: ["HTTP", "Resources", "GET and POST"],
  },
  {
    roleTags: ["backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the purpose of HTTP status codes?",
    expectedAnswer:
      "HTTP status codes indicate the result of an HTTP request. For example, 200 means success, 201 means created, 400 means bad request, 401 means unauthenticated, 403 means forbidden, and 500 means an internal server error.",
    hints: ["200", "400", "500"],
  },
  {
    roleTags: ["backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "medium",
    question: "What is the difference between authentication and authorization?",
    expectedAnswer:
      "Authentication verifies who a user is. Authorization determines what an authenticated user is allowed to access or do.",
    hints: ["Identity", "Permissions", "Access control"],
  },
  {
    roleTags: ["backend", "node", "full stack", "general"],
    type: "technical",
    difficulty: "hard",
    question: "What is the difference between hashing and encryption?",
    expectedAnswer:
      "Hashing is generally a one-way process that converts input into a fixed-size digest. Encryption is reversible with the correct decryption key and is used to protect data confidentiality.",
    hints: ["One-way", "Decryption key", "Data security"],
  },

  // Behavioral
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "easy",
    question: "Tell me about yourself and your professional background.",
    expectedAnswer:
      "A good answer briefly introduces your background, relevant skills, projects or experience, and career goals. It should be organized and relevant to the role.",
    hints: ["Background", "Skills", "Career goals"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "medium",
    question: "Describe a challenging problem you solved in a project.",
    expectedAnswer:
      "A strong answer explains the situation, the specific challenge, the actions taken to solve it, and the result. It should clearly describe the candidate's own contribution.",
    hints: ["Situation", "Action", "Result"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "medium",
    question: "How do you handle tight deadlines?",
    expectedAnswer:
      "A good answer describes prioritizing tasks, breaking work into smaller steps, communicating risks, focusing on important deliverables, and asking for help when necessary.",
    hints: ["Prioritization", "Communication", "Planning"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "medium",
    question: "How do you handle feedback from teammates?",
    expectedAnswer:
      "A good answer explains listening carefully, asking questions to understand the feedback, evaluating it objectively, making improvements, and following up on the results.",
    hints: ["Listening", "Improvement", "Teamwork"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "medium",
    question: "Why should we hire you for this role?",
    expectedAnswer:
      "A strong answer connects relevant technical skills, project experience, problem-solving ability, and willingness to learn with the requirements of the role.",
    hints: ["Skills", "Experience", "Role requirements"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "easy",
    question: "How do you learn a new technology?",
    expectedAnswer:
      "A good answer describes understanding the fundamentals, reading documentation, following practical examples, building a small project, and applying the knowledge to real problems.",
    hints: ["Documentation", "Practice", "Projects"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "medium",
    question: "Describe how you work as part of a development team.",
    expectedAnswer:
      "A good answer describes communication, collaboration, task ownership, code reviews, version control, and helping teammates achieve shared project goals.",
    hints: ["Communication", "Collaboration", "Code reviews"],
  },
  {
    roleTags: ["general", "full stack", "node", "react", "backend", "frontend"],
    type: "behavioral",
    difficulty: "medium",
    question: "What do you do when you do not know the answer to a technical question?",
    expectedAnswer:
      "A good answer explains being honest about what is not known, clarifying the problem, researching reliable documentation, testing possible solutions, and asking for help when appropriate.",
    hints: ["Honesty", "Research", "Problem solving"],
  },
];

module.exports = questionBank;
