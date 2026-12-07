
const { generateAIResponse } = require("../../config/ai");
const questionBank = require("./questionBank");

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const generateMockQuestions = ({
  role,
  difficulty,
  questionType,
  totalQuestions,
}) => {
  const normalizedRole = role.toLowerCase();

  // First find questions relevant to the selected role.
  const roleSpecificQuestions = questionBank.filter((item) =>
  item.roleTags.some(
    (tag) =>
      tag !== "general" &&
      (normalizedRole.includes(tag) || tag.includes(normalizedRole))
  )
);

const generalQuestions = questionBank.filter((item) =>
  item.roleTags.includes("general")
);

const availableQuestions = roleSpecificQuestions.length
  ? [...roleSpecificQuestions, ...generalQuestions]
  : questionBank;

  // Filter by the selected question type.
  const typeQuestions = availableQuestions.filter((item) => {
    return questionType === "mixed" || item.type === questionType;
  });

  // Prioritize the requested difficulty, but allow other
  // difficulties if there are not enough matching questions.
  const preferred = typeQuestions.filter(
    (item) => item.difficulty === difficulty
  );

  const remaining = shuffle(
    typeQuestions.filter((item) => item.difficulty !== difficulty)
  );

  const selected = [
    ...shuffle(preferred),
    ...remaining,
  ].slice(0, totalQuestions);

  // If role-specific selection did not provide enough questions,
  // fill the remaining slots from the complete question bank.
  if (selected.length < totalQuestions) {
    const selectedQuestions = new Set(
      selected.map((item) => item.question)
    );

    const extraQuestions = shuffle(
      questionBank.filter(
        (item) =>
          (questionType === "mixed" || item.type === questionType) &&
          !selectedQuestions.has(item.question)
      )
    );

    selected.push(
      ...extraQuestions.slice(0, totalQuestions - selected.length)
    );
  }

  if (selected.length < totalQuestions) {
    throw new Error(
      `Only ${selected.length} questions are available for this selection.`
    );
  }

  return selected.map((item, index) => ({
    question: item.question,
    type: item.type,
    difficulty: item.difficulty,
    expectedAnswer: item.expectedAnswer,
    hints: item.hints,
    order: index + 1,
  }));
};

const parseAIJson = (content) => {
  const cleaned = content
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleaned);
};

const generateInterviewQuestions = async ({
  role,
  experienceLevel,
  difficulty,
  questionType,
  totalQuestions,
  skills = [],
}) => {
  if (process.env.AI_MODE === "mock") {
    return generateMockQuestions({
      role,
      difficulty,
      questionType,
      totalQuestions,
    });
  }

  const prompt = `
Generate exactly ${totalQuestions} interview questions.

Role: ${role}
Experience level: ${experienceLevel}
Difficulty: ${difficulty}
Question type: ${questionType}
Skills: ${skills.join(", ")}

Return only valid JSON in this format:
{
  "questions": [
    {
      "question": "Question text",
      "type": "technical",
      "difficulty": "${difficulty}",
      "expectedAnswer": "Reference answer",
      "hints": ["Hint 1", "Hint 2"]
    }
  ]
}

For mixed questions, use technical and behavioral question types.
`;

  const content = await generateAIResponse(
    [
      {
        role: "system",
        content: "You are an expert technical interviewer. Return valid JSON only.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    { temperature: 0.7, maxTokens: 3000 }
  );

  const result = parseAIJson(content);

  if (
    !Array.isArray(result.questions) ||
    result.questions.length !== totalQuestions
  ) {
    throw new Error("AI did not generate the requested number of questions.");
  }

  return result.questions.map((item, index) => {
    if (
      !item.question ||
      !item.expectedAnswer ||
      !["technical", "behavioral"].includes(item.type)
    ) {
      throw new Error("AI generated an invalid question.");
    }

    return {
      question: item.question,
      type: item.type,
      difficulty: item.difficulty || difficulty,
      expectedAnswer: item.expectedAnswer,
      hints: Array.isArray(item.hints) ? item.hints : [],
      order: index + 1,
    };
  });
};

module.exports = { generateInterviewQuestions };
