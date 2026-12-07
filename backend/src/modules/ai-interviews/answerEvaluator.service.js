
const { generateAIResponse } = require("../../config/ai");

const parseAIJson = (content) => {
  const cleaned = content
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleaned);
};

const getKeywords = (text) => {
  const stopWords = new Set([
    "this", "that", "with", "from", "have", "has",
    "are", "was", "were", "the", "and", "for",
    "can", "will", "into", "when", "then", "than",
    "they", "them", "their", "which", "what", "where",
    "also", "used", "using", "such", "its", "been",
    "being", "not", "but", "you", "your", "after",
    "before", "over", "under", "each", "only",
  ]);

  return [
    ...new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length >= 3 && !stopWords.has(word))
    ),
  ];
};

const evaluateMockAnswer = ({
  expectedAnswer,
  candidateAnswer,
}) => {
  const expectedKeywords = getKeywords(expectedAnswer);
  const candidateKeywords = new Set(getKeywords(candidateAnswer));

  const matchedKeywords = expectedKeywords.filter((word) =>
    candidateKeywords.has(word)
  );

  const coverage = expectedKeywords.length
    ? matchedKeywords.length / expectedKeywords.length
    : 0;

  const answerLength = candidateAnswer.trim().length;

  // Keyword coverage contributes up to 85 points.
  // A sufficiently detailed answer can earn up to 15 additional points.
  const lengthScore = Math.min(15, Math.round(answerLength / 20));

  const score =
    answerLength === 0
      ? 0
      : Math.min(100, Math.round(coverage * 85) + lengthScore);

  const strengths = [];
  const improvements = [];

  if (coverage >= 0.7) {
    strengths.push("Your answer covers most of the important concepts.");
  } else if (coverage >= 0.4) {
    strengths.push("Your answer includes some relevant concepts.");
  } else {
    improvements.push("Include more important concepts from the expected answer.");
  }

  if (answerLength >= 100) {
    strengths.push("You provided a reasonably detailed explanation.");
  } else {
    improvements.push("Try to explain your answer in more detail.");
  }

  if (score >= 80) {
    strengths.push("Your answer demonstrates good understanding of the topic.");
  } else {
    improvements.push("Review the topic and include more technical details.");
  }

  const correctness =
    score >= 80
      ? "Your answer is mostly correct."
      : score >= 50
        ? "Your answer is partially correct."
        : "Your answer needs improvement.";

  const technicalAccuracy =
    coverage >= 0.7
      ? "Most important technical concepts are covered."
      : "Some important technical concepts are missing.";

  const clarity =
    answerLength >= 50
      ? "You provided an explanation with useful detail."
      : "Try to explain your ideas more clearly and completely.";

  const completeness =
    coverage >= 0.7
      ? "Your answer covers most of the expected points."
      : "Your answer does not cover all the expected points.";

  return {
    score,
    correctness,
    technicalAccuracy,
    clarity,
    completeness,
    strengths,
    improvements,
    suggestedAnswer: expectedAnswer,
  };
};

const evaluateAnswer = async ({
  question,
  expectedAnswer,
  candidateAnswer,
  difficulty,
}) => {
  if (!candidateAnswer || !candidateAnswer.trim()) {
    throw new Error("Candidate answer cannot be empty.");
  }

  if (process.env.AI_MODE === "mock") {
    return evaluateMockAnswer({
      expectedAnswer,
      candidateAnswer,
    });
  }

  const prompt = `
Evaluate the candidate's interview answer.

Question: ${question}
Difficulty: ${difficulty}
Expected answer: ${expectedAnswer}
Candidate answer: ${candidateAnswer}

Give a score from 0 to 100.

Return only valid JSON:
{
  "score": 75,
  "correctness": "Evaluation of correctness",
  "technicalAccuracy": "Evaluation of technical accuracy",
  "clarity": "Evaluation of clarity",
  "completeness": "Evaluation of completeness",
  "strengths": ["Strength 1"],
  "improvements": ["Improvement 1"],
  "suggestedAnswer": "A good reference answer"
}
`;

  const content = await generateAIResponse(
    [
      {
        role: "system",
        content: "You are an experienced technical interview evaluator. Return valid JSON only.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    { temperature: 0.3, maxTokens: 1500 }
  );

  const result = parseAIJson(content);

  if (
    typeof result.score !== "number" ||
    result.score < 0 ||
    result.score > 100
  ) {
    throw new Error("AI returned an invalid evaluation score.");
  }

  return {
    score: result.score,
    correctness: result.correctness || "",
    technicalAccuracy: result.technicalAccuracy || "",
    clarity: result.clarity || "",
    completeness: result.completeness || "",
    strengths: Array.isArray(result.strengths) ? result.strengths : [],
    improvements: Array.isArray(result.improvements) ? result.improvements : [],
    suggestedAnswer: result.suggestedAnswer || expectedAnswer,
  };
};

module.exports = { evaluateAnswer };
