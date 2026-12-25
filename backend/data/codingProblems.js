const starterCode = {
  java: 'import java.util.Scanner;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    // Read input and print your answer\n  }\n}',
  python: 'def main():\n    # Read input and print your answer\n    pass\n\nif __name__ == "__main__":\n    main()',
  javascript: 'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n// Read input and print your answer\n'
};

const problems = [
  {
    slug: "sum-two-numbers",
    title: "Sum of Two Numbers",
    difficulty: "Beginner",
    topic: "Input & Output",
    points: 10,
    statement: "Read two integers from standard input and print their sum. The two integers are separated by whitespace.",
    constraints: ["-1,000,000,000 ≤ a, b ≤ 1,000,000,000"],
    examples: [{ input: "4 7", output: "11", explanation: "4 + 7 = 11." }],
    sampleTests: [{ input: "4 7", output: "11" }],
    hiddenTests: [{ input: "-10 3", output: "-7" }, { input: "0 0", output: "0" }, { input: "100 250", output: "350" }]
  },
  {
    slug: "even-or-odd",
    title: "Even or Odd",
    difficulty: "Beginner",
    topic: "Conditionals",
    points: 10,
    statement: "Read one integer. Print Even if it is divisible by 2; otherwise print Odd.",
    constraints: ["-1,000,000,000 ≤ n ≤ 1,000,000,000"],
    examples: [{ input: "7", output: "Odd", explanation: "7 is not divisible by 2." }],
    sampleTests: [{ input: "7", output: "Odd" }],
    hiddenTests: [{ input: "-4", output: "Even" }, { input: "0", output: "Even" }, { input: "11", output: "Odd" }]
  },
  {
    slug: "largest-of-three",
    title: "Largest of Three",
    difficulty: "Beginner",
    topic: "Conditionals",
    points: 15,
    statement: "Read three integers and print the largest value. The values are separated by whitespace.",
    constraints: ["-1,000,000,000 ≤ a, b, c ≤ 1,000,000,000"],
    examples: [{ input: "3 9 5", output: "9", explanation: "9 is greater than both 3 and 5." }],
    sampleTests: [{ input: "3 9 5", output: "9" }],
    hiddenTests: [{ input: "-8 -2 -11", output: "-2" }, { input: "5 5 2", output: "5" }, { input: "100 250 150", output: "250" }]
  },
  {
    slug: "reverse-a-string",
    title: "Reverse a String",
    difficulty: "Beginner",
    topic: "Strings",
    points: 15,
    statement: "Read a complete line of text and print the characters in reverse order. Preserve spaces inside the line.",
    constraints: ["1 ≤ line length ≤ 10,000"],
    examples: [{ input: "hello", output: "olleh", explanation: "The characters of hello in reverse order form olleh." }],
    sampleTests: [{ input: "hello", output: "olleh" }],
    hiddenTests: [{ input: "learn iq", output: "qi nrael" }, { input: "12345", output: "54321" }, { input: "a", output: "a" }]
  }
];

function publicProblems() {
  return problems.map(({ hiddenTests, sampleTests, ...problem }) => ({
    ...problem,
    starterCode,
    examples: problem.examples,
    sampleTestCount: sampleTests.length,
    hiddenTestCount: hiddenTests.length
  }));
}

function findProblem(slug) {
  return problems.find(problem => problem.slug === slug) || null;
}

module.exports = { publicProblems, findProblem, starterCode };
