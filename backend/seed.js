require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Course = require("./models/Course");
const Quiz = require("./models/Quiz");
const samples = [
  { title:"Java Programming Foundations", category:"Programming", level:"Beginner", duration:"2.5 hours", icon:"☕", description:"Learn variables, loops, methods and object-oriented programming.", lessons:[
    { title:"What is Java and how a program runs", order:0, description:"Understand Java, the JDK, compiler and JVM.", estimatedMinutes:12, content:"Java is a general-purpose, object-oriented programming language. It is commonly used for backend systems, Android applications, enterprise software and learning programming fundamentals.\\n\\nA Java source file contains human-readable code and usually ends with .java. The Java compiler (javac) translates that source into bytecode stored in a .class file. The Java Virtual Machine (JVM) executes the bytecode. This separation helps Java programs run on different operating systems when a compatible JVM is available.\\n\\nThe JDK (Java Development Kit) includes tools needed to develop Java programs, including the compiler. The JRE provides the runtime components, while the JVM is the engine that executes bytecode.\\n\\nExample workflow: write Hello.java → compile with javac Hello.java → run with java Hello. The main method is the standard entry point for a simple Java application." },
    { title:"Variables, data types and output", order:1, description:"Store values, choose suitable types and print results.", estimatedMinutes:15, content:"A variable is a named storage location whose value can be used by a program. In Java, declare a variable by writing its data type, its name and optionally an initial value.\\n\\nExample:\\nint age = 20;\\ndouble price = 49.5;\\nchar grade = 'A';\\nboolean isReady = true;\\nString name = \"Asha\";\\n\\nJava has primitive types such as int, double, char and boolean. String is a reference type used for text. Choose a type that matches the kind of value you need.\\n\\nUse System.out.println(value) to print a value followed by a new line. For example, System.out.println(\"Hello \" + name); joins the text and the variable value.\\n\\nTry it: declare variables for a student's name, roll number and average marks, then print a sentence containing all three." },
    { title:"Decisions with if and else", order:2, description:"Make a program choose different actions using conditions.", estimatedMinutes:14, content:"Programs often need to make decisions. An if statement runs a block only when its condition is true. An else block runs when the condition is false.\\n\\nExample:\\nint marks = 72;\\nif (marks >= 40) {\\n    System.out.println(\"Pass\");\\n} else {\\n    System.out.println(\"Try again\");\\n}\\n\\nComparison operators include ==, !=, >, <, >= and <=. Use == to compare primitive values; a single = assigns a value. Logical operators && (AND), || (OR) and ! (NOT) combine or reverse boolean conditions.\\n\\nPractice: write conditions that print \"Distinction\" for marks of 75 or more, \"Pass\" for marks from 40 to 74, and \"Fail\" otherwise." },
    { title:"Repeat work with loops", order:3, description:"Use for and while loops to repeat instructions.", estimatedMinutes:16, content:"A loop repeats a block of code. Use a for loop when the number of repetitions is known or controlled by a counter.\\n\\nExample:\\nfor (int i = 1; i <= 5; i++) {\\n    System.out.println(i);\\n}\\n\\nThe loop starts with i = 1, checks whether i <= 5, executes the body, then increments i. It stops when the condition becomes false.\\n\\nA while loop checks its condition before each repetition:\\nint count = 1;\\nwhile (count <= 3) {\\n    System.out.println(count);\\n    count++;\\n}\\n\\nMake sure a loop eventually changes its condition; otherwise it may run forever. Practice by printing the multiplication table of a number." }
  ] },
  { title:"Web Development Basics", category:"Programming", level:"Beginner", duration:"2 hours", icon:"⌘", description:"Understand HTML, CSS and JavaScript while building for the web.", lessons:["How the web works","HTML foundations","CSS layouts","JavaScript essentials"].map((title,order)=>({title,order})) },
  { title:"SQL & Database Essentials", category:"Data", level:"Beginner", duration:"2 hours", icon:"▤", description:"Query, organise and understand data with practical SQL skills.", lessons:["Database concepts","SELECT queries","Filtering and sorting","Joins"].map((title,order)=>({title,order})) },
  { title:"Data Analytics Starter", category:"Data", level:"Beginner", duration:"3 hours", icon:"▥", description:"Explore data cleaning, analysis and visual storytelling.", lessons:["Analytics workflow","Data cleaning","Exploratory analysis","Visualisation"].map((title,order)=>({title,order})) },
  { title:"Build Your Career Toolkit", category:"Career", level:"Beginner", duration:"90 min", icon:"✦", description:"Create a stronger resume, portfolio and interview routine.", lessons:["Professional introduction","Resume essentials","Portfolio projects","Interview preparation"].map((title,order)=>({title,order})) },
  { title:"Python for Problem Solving", category:"Programming", level:"Intermediate", duration:"3 hours", icon:"🐍", description:"Practise core Python concepts through small coding challenges.", lessons:["Python data types","Conditions and loops","Functions","Problem-solving patterns"].map((title,order)=>({title,order})) }
];

const lesson = (title, order, description, estimatedMinutes, content) => ({
  title, order, description, estimatedMinutes, contentType: "article", content
});
const courseLessonContent = {
  "Web Development Basics": [
    lesson("How the web works",0,"Understand browsers, servers, HTTP and how a page reaches your screen.",18,`# How the web works

The web is a collection of connected computers that exchange information. When you enter a website address, your browser (the client) asks a server for the resources needed to display that page.

## The request and response cycle
1. You enter a URL such as https://example.com.
2. DNS translates the domain name into an IP address.
3. The browser establishes a secure connection when HTTPS is used.
4. It sends an HTTP request to the web server.
5. The server responds with a status code and content such as HTML, CSS, JavaScript or images.
6. The browser parses the files, builds the page and displays it.

HTTP methods describe the action: GET reads data, POST creates data, PUT/PATCH updates data and DELETE removes data. Common status codes include 200 (success), 201 (created), 400 (bad request), 404 (not found) and 500 (server error).

## Front end and back end
The front end is what a visitor sees and interacts with. HTML provides structure, CSS controls presentation and JavaScript adds behaviour. The back end handles business logic, authentication and data. A database stores information for later use.

## Example
A course website may request a course list from GET /api/courses. The server reads published courses from its database and returns JSON. JavaScript then turns that data into course cards.

## Try it
Open your browser developer tools, choose the Network tab and reload a page. Select a request and inspect its method, status code, response headers and response body.

**Remember:** browser = client, website host = server, HTTP = communication rules, DNS = domain-to-IP lookup.`),
    lesson("HTML foundations",1,"Build meaningful page structure with elements, attributes and forms.",22,`# HTML foundations

HTML (HyperText Markup Language) describes the structure and meaning of web content. It is not a programming language; it is a markup language.

## Basic document
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My first page</title>
</head>
<body>
  <header><h1>Learn with me</h1></header>
  <main>
    <p>Welcome to my learning page.</p>
    <a href="https://example.com">Visit a resource</a>
  </main>
</body>
</html>
```

An element usually has an opening tag, content and a closing tag. Attributes provide extra information: href specifies a link destination, src specifies an image source and alt describes an image for assistive technology.

## Semantic HTML
Prefer meaningful elements such as header, nav, main, section, article, aside and footer. Use headings in a logical order. A button performs an action; an anchor navigates to another location.

## Forms
Forms collect user input. Common controls include input, label, select, textarea and button. Connect a label to its input using matching for and id values. Choose suitable input types such as email and password.

## Practice
Create a student profile page with a heading, profile image and useful alt text, a short biography, a list of skills, links and a contact form. Validate the form using required and suitable input types.

**Check your understanding:** HTML gives content structure; CSS styles it; JavaScript adds interactive behaviour.`),
    lesson("CSS layouts and responsive design",2,"Style pages with selectors, the box model, Flexbox and Grid.",24,`# CSS layouts and responsive design

CSS (Cascading Style Sheets) controls how HTML elements look and how they are arranged.

## Add CSS
```css
body {
  font-family: Arial, sans-serif;
  margin: 0;
  color: #20263a;
}
.card {
  padding: 16px;
  border: 1px solid #ddd;
  border-radius: 12px;
}
```

A selector chooses elements. A declaration contains a property and value. The cascade decides which matching rule wins, based on origin, importance, specificity and source order.

## The box model
Every element is a box made of content, padding, border and margin. Use `box-sizing: border-box;` to make declared width include padding and border.

## Flexbox
Flexbox is useful for arranging items along one axis:
```css
.navigation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
```

## CSS Grid
Grid is useful for two-dimensional layouts:
```css
.course-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
```

## Responsive design
Use flexible widths, relative units and media queries so a layout works on phones, tablets and desktops.
```css
@media (max-width: 700px) {
  .course-grid { grid-template-columns: 1fr; }
}
```

**Practice:** make a three-card course grid. At a narrow screen width, show one card per row. Check for horizontal scrolling and readable text.`),
    lesson("JavaScript essentials and DOM",3,"Use variables, functions, events and the DOM to make a page interactive.",26,`# JavaScript essentials

JavaScript is a programming language used in browsers and on servers. It can respond to user actions, validate forms, update page content and communicate with APIs.

## Variables and values
```js
const courseName = "Web Development";
let completedLessons = 2;
const isPublished = true;
```
Use const when you do not reassign a variable and let when reassignment is needed. Common values include strings, numbers, booleans, arrays, objects and null.

## Conditions, loops and functions
```js
function completionMessage(done, total) {
  if (total === 0) return "No lessons yet";
  return `Completed ${done} of ${total}`;
}
for (let i = 1; i <= 3; i++) {
  console.log(i);
}
```
Functions package reusable logic. Arrays store ordered collections; objects store named properties.

## The DOM and events
The Document Object Model (DOM) represents the page as objects JavaScript can inspect and update.
```js
const button = document.querySelector("#startButton");
button.addEventListener("click", () => {
  document.querySelector("#message").textContent = "Let's learn!";
});
```
Use textContent for plain text. Avoid inserting untrusted user input with innerHTML.

## Fetch an API
```js
async function loadCourses() {
  const response = await fetch("/api/courses");
  if (!response.ok) throw new Error("Could not load courses");
  const data = await response.json();
  console.log(data.courses);
}
```
An async function can use await to wait for a Promise. Always handle errors when working with networks.

## Mini project
Build a course checklist. Display lesson titles, let a learner mark each one complete and update a visible progress count. Store the checklist in localStorage so it survives a page refresh.

**Summary:** learn variables, conditions, loops, functions, arrays, objects, DOM events and asynchronous fetch.`)
  ],
  "SQL & Database Essentials": [
    lesson("Database concepts and relational design",0,"Understand tables, rows, columns, keys and relationships.",18,`# Database concepts

A database is an organised collection of information. A Database Management System (DBMS) provides tools to store, retrieve, update and protect that information. A relational database stores data in tables.

A table has columns (attributes) and rows (records). For example, a Students table may contain student_id, name and email. Each row represents one student.

## Keys
A primary key uniquely identifies each row and cannot be null. A foreign key refers to a key in another table and helps maintain relationships. A candidate key is any minimal column set that could uniquely identify a row.

Example:
```sql
CREATE TABLE Students (
  student_id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE
);
CREATE TABLE Enrollments (
  enrollment_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  course_name VARCHAR(100),
  FOREIGN KEY (student_id) REFERENCES Students(student_id)
);
```

One student can have many enrollments: this is a one-to-many relationship. A many-to-many relationship is usually represented by a junction table.

## Good design
Avoid repeating the same facts in many rows. Normalisation organises tables to reduce duplication and update anomalies. First Normal Form requires atomic values and no repeating groups. Higher normal forms address dependencies.

**Practice:** design Students, Courses and Enrollments tables. Identify the primary key and foreign keys for each table.`),
    lesson("SELECT queries and sorting",1,"Retrieve selected columns and rows using SQL.",20,`# Reading data with SELECT

SQL (Structured Query Language) is used to work with relational databases. SELECT reads data from one or more tables.

```sql
SELECT name, email
FROM Students;
```
Use * to select all columns while exploring, but specify columns in application queries when practical.

## Remove duplicates and limit rows
```sql
SELECT DISTINCT course_name FROM Enrollments;
SELECT name FROM Students LIMIT 5;
```
Some database systems use TOP or FETCH FIRST instead of LIMIT.

## Sort results
```sql
SELECT name, email
FROM Students
ORDER BY name ASC;
```
ASC is ascending and DESC is descending. Sorting by multiple columns is possible: ORDER BY department, name.

## Aliases
```sql
SELECT name AS student_name
FROM Students;
```
An alias gives a column or table a convenient name in the result.

## Useful habits
SQL keywords are commonly written in uppercase for readability, although many databases are case-insensitive for keywords. A query ends with a semicolon in many SQL tools.

**Practice:** write queries to show all course names, list students alphabetically, and display the five most recent enrollments if an enrollment date column exists.`),
    lesson("Filtering, grouping and aggregation",2,"Use WHERE, logical operators, GROUP BY and aggregate functions.",22,`# Filtering and summarising data

WHERE filters individual rows before they are returned.
```sql
SELECT name
FROM Students
WHERE student_id > 100;
```
Comparison operators include =, <>, >, <, >= and <=. Combine conditions with AND, OR and NOT. Use parentheses to make mixed conditions clear.

## Common filters
```sql
SELECT * FROM Courses
WHERE category = 'Programming'
  AND level = 'Beginner';

SELECT * FROM Students
WHERE name LIKE 'A%';

SELECT * FROM Enrollments
WHERE student_id IN (101, 102, 103);
```
LIKE supports patterns; % means any sequence and _ means one character. BETWEEN checks an inclusive range. IS NULL checks missing values; do not compare null with =.

## Aggregate functions
COUNT counts rows or non-null values, SUM adds values, AVG calculates an average, MIN finds the smallest and MAX finds the largest.
```sql
SELECT course_name, COUNT(*) AS learners
FROM Enrollments
GROUP BY course_name
HAVING COUNT(*) >= 10;
```
GROUP BY creates one result group per course. HAVING filters groups after aggregation; WHERE filters rows before grouping.

**Practice:** count enrollments per course, find the average score per quiz and list only courses with at least five enrollments.`),
    lesson("JOINs and practical SQL workflow",3,"Combine related tables and use safe update patterns.",24,`# Combining tables with JOIN

A JOIN combines rows from tables using a related column.

```sql
SELECT s.name, e.course_name
FROM Students AS s
INNER JOIN Enrollments AS e
  ON s.student_id = e.student_id;
```

INNER JOIN returns matching rows. LEFT JOIN returns every row from the left table plus matching right-side data; missing matches become NULL. RIGHT JOIN is the reverse. FULL OUTER JOIN returns matched and unmatched rows from both sides where supported.

## Find records without a match
```sql
SELECT s.name
FROM Students s
LEFT JOIN Enrollments e
  ON s.student_id = e.student_id
WHERE e.enrollment_id IS NULL;
```

## Subqueries
A subquery is a query inside another query. It can be used with IN, EXISTS or as a derived table. Choose a join or subquery based on clarity and the database's execution plan.

## Change data carefully
```sql
UPDATE Students
SET email = 'new@example.com'
WHERE student_id = 101;

DELETE FROM Enrollments
WHERE enrollment_id = 500;
```
Always check the WHERE condition with a SELECT first. In important workflows, use a transaction: BEGIN, perform changes, inspect results, then COMMIT or ROLLBACK.

## Mini project
Create a small learning-platform database with Students, Courses and Enrollments. Write a report query showing each student and the courses they joined. Add a query that finds students who have not enrolled in any course.

**Remember:** JOIN combines tables, GROUP BY creates summaries, HAVING filters groups, and transactions help keep changes safe.`)
  ],
  "Data Analytics Starter": [
    lesson("The data analytics workflow",0,"Learn the analytics lifecycle and turn a question into measurable work.",18,`# The data analytics workflow

Data analytics is the process of using data to answer questions and support decisions. A useful analysis begins with a clear problem, not with a chart.

## The lifecycle
1. Ask: define the decision, audience and business question.
2. Prepare: identify data sources, permissions and quality risks.
3. Process: clean, combine and transform the data.
4. Analyse: calculate summaries, compare groups and investigate patterns.
5. Share: communicate findings with appropriate charts and plain-language explanations.
6. Act: recommend a next step and measure its impact.

## Types of analytics
Descriptive analytics asks what happened. Diagnostic analytics explores why it happened. Predictive analytics estimates what may happen. Prescriptive analytics compares possible actions.

## Questions and metrics
A metric is a measurable quantity. For an online course, examples include enrollments, lesson completion rate, quiz pass rate and weekly active learners. Define each metric precisely: completion rate might mean completed enrollments divided by total enrollments during a stated period.

## Data ethics
Use only data you are allowed to access. Collect what is necessary, remove direct identifiers when possible, protect sensitive information and explain limitations. Correlation alone does not prove causation.

**Practice:** choose a familiar service. Write one business question, identify three useful metrics, name the data you would need and describe one decision the analysis could support.`),
    lesson("Data cleaning and preparation",1,"Handle missing values, duplicates, inconsistent formats and outliers.",22,`# Data cleaning

Real-world data is often incomplete or inconsistent. Data cleaning improves its reliability before analysis.

## Inspect first
Check the number of rows and columns, data types, missing values, duplicates, value ranges and category spellings. Keep a copy of the raw source so transformations can be reproduced.

## Missing values
A missing value may mean unknown, not applicable or not collected. Do not automatically replace every missing value with zero. Depending on the context, you may remove a small number of incomplete records, fill numeric values with a median, use a meaningful category such as "Unknown", or investigate the collection process.

## Duplicates and inconsistent text
```python
import pandas as pd

df = pd.read_csv("enrollments.csv")
print(df.info())
print(df.isna().sum())
print(df.duplicated().sum())

df = df.drop_duplicates()
df["category"] = df["category"].str.strip().str.title()
df["joined_at"] = pd.to_datetime(df["joined_at"], errors="coerce")
```
Pandas is a Python library for working with tabular data. The code inspects a CSV, removes exact duplicate rows, standardises category text and converts a date column.

## Outliers
An outlier is unusually far from most observations. It may be an error or a genuine rare event. Investigate it before removing it. The IQR method uses Q1, Q3 and IQR = Q3 - Q1; values beyond 1.5 × IQR from the quartiles are often flagged for review, not automatically deleted.

## Document transformations
Record what was changed and why. This makes your work repeatable and easier to audit.

**Practice:** clean a small spreadsheet with duplicate rows, blank categories, mixed date formats and inconsistent capitalisation. Compare row counts before and after each step.`),
    lesson("Exploratory data analysis",2,"Summarise distributions, compare groups and investigate relationships.",22,`# Exploratory data analysis (EDA)

EDA is the process of examining data to understand its structure, quality, patterns and unusual observations before drawing conclusions.

## Descriptive statistics
Mean is the arithmetic average and can be affected by extreme values. Median is the middle observation after sorting and is often more robust. Mode is the most frequent value. Range is maximum minus minimum. Standard deviation describes spread around the mean.

## Group comparisons
Group data by a useful category, such as course or month, then compare counts, averages or rates. Always check group sizes; a rate based on five records is less stable than one based on thousands.

## Python example
```python
import pandas as pd

df = pd.read_csv("enrollments.csv")
print(df.describe(include="all"))
print(df.groupby("course")["score"].agg(["count", "mean", "median"]))
```

## Ask better questions
Look for trends over time, differences between categories, relationships between numeric variables and unexpected values. A scatter plot can reveal association, but it does not prove that one variable causes another. Consider confounding factors and how the data was collected.

## Write an insight
A useful insight states the observation, evidence, limitation and possible action. Example: "Completion was lower in the evening cohort in this sample; check lesson access and survey learners before changing the schedule."

**Practice:** calculate mean and median quiz score by course. Identify the course with the largest learner count and check whether its average score tells the same story as its median.`),
    lesson("Data visualisation and communicating insights",3,"Choose effective charts and present evidence clearly.",24,`# Data visualisation

A chart should make a comparison or pattern easier to understand. Choose the visual based on the question.

- Bar chart: compare categories.
- Line chart: show change over time.
- Histogram: show the distribution of a numeric variable.
- Scatter plot: examine the relationship between two numeric variables.
- Stacked bar: compare composition across groups when segments remain readable.

## Design principles
Use a clear title that states the message. Label axes and units. Start bar-chart axes at zero when comparing magnitudes. Keep colours consistent and use colour palettes that remain distinguishable for viewers with colour-vision differences. Avoid 3D effects and unnecessary decoration.

## Python example
```python
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("monthly_enrollments.csv")
monthly = df.groupby("month")["enrollments"].sum()
monthly.plot(kind="line", marker="o")
plt.title("Course enrollments by month")
plt.xlabel("Month")
plt.ylabel("Enrollments")
plt.tight_layout()
plt.show()
```

## Communicate a recommendation
A short analysis report can contain: question, data source and period, method, key chart, finding, limitations and recommended next step. Do not hide uncertainty or imply that a sample represents everyone if it does not.

## Portfolio mini project
Analyse a public or synthetic course-enrollment dataset. Clean it, calculate monthly enrollment and completion rates, create two appropriate charts and write three evidence-based insights. Include your assumptions and a README so another person can reproduce the work.

**Final check:** does the chart answer the question, can the audience read it quickly, and is the conclusion supported by the data?`)
  ],
  "Build Your Career Toolkit": [
    lesson("Your professional introduction and career direction",0,"Identify strengths, role interests and a concise professional story.",16,`# Start with career clarity

A career toolkit helps you explain what you can do, show evidence of your skills and prepare for opportunities. Begin by choosing a role direction rather than trying to present yourself as an expert in everything.

## Map your skills
Create three lists: technical skills, transferable skills and evidence. Technical skills may include SQL, Excel, Java or cloud fundamentals. Transferable skills include communication, teamwork, problem solving and planning. Evidence is a project, coursework, internship or measurable result that demonstrates a skill.

## A short introduction
A professional introduction can follow this pattern:
- Present: your current education or role.
- Focus: the area you are learning or targeting.
- Evidence: one relevant project or achievement.
- Direction: the kind of opportunity you are seeking.

Example structure: "I am a computer science student building skills in data analytics. I have practised SQL and Python through a student performance analysis project. I am looking for an internship where I can turn data into useful insights."

Keep it truthful and adapt it to the opportunity. Do not claim experience or results you cannot explain.

## Choose a target
Read several job descriptions for one role. Note repeated skills, tools and responsibilities. Separate must-have requirements from nice-to-have items and build a learning plan around the gaps.

**Practice:** write a 30-second introduction and prepare one example that proves a skill you mention.`),
    lesson("Resume essentials and ATS-friendly writing",1,"Create a clear, truthful resume focused on relevant evidence.",22,`# Build a strong resume

A resume is a concise summary of relevant skills, education, projects and experience. Its purpose is to help a recruiter understand your fit quickly.

## Useful sections
1. Name and professional contact details.
2. Short summary aligned with the target role.
3. Education and relevant coursework.
4. Skills grouped by category.
5. Projects with tools, actions and outcomes.
6. Internship, work or leadership experience.
7. Certifications and achievements when relevant.

## Write achievement bullets
Use action + task + tool or method + result. If you do not have a measured result, describe the concrete deliverable instead of inventing a number.

Weak: "Worked on a website."
Stronger: "Built a responsive course catalogue using HTML, CSS and JavaScript, including search and category filters."

## ATS readability
Use standard section headings, readable fonts, consistent dates and simple formatting. Avoid putting essential information only in graphics, icons or complex tables. Use keywords naturally when they accurately describe your experience.

## Tailor responsibly
Prioritise projects and skills relevant to the job. Proofread spelling, links and contact details. Keep the resume concise and make sure every statement is something you can discuss in an interview.

**Practice:** choose one job description and revise your summary and top three project bullets to match its real requirements.`),
    lesson("Portfolio projects that demonstrate skills",2,"Present projects with a clear problem, solution, technology and evidence.",20,`# Build a portfolio with evidence

A portfolio gives employers a way to inspect what you can build and how you think. A small finished project is usually more convincing than a long list of unfinished ideas.

## Choose a useful project
Start with a problem you understand. Define who experiences it, what they need and how you will know the solution works. Keep the first version small enough to finish.

## Structure a project README
- Project name and one-sentence purpose.
- Problem being solved.
- Key features.
- Technology stack and architecture.
- Setup and run instructions.
- Screenshots or a short demo.
- Testing and known limitations.
- Future improvements.

## Show your contribution
Explain which parts you personally built. Include meaningful commit history and remove passwords, API keys and private data from the repository. Add a licence only when you understand the terms.

## Quality checklist
A project should install, run and demonstrate its main feature. Test empty input, invalid input and common edge cases. Make the interface usable on mobile and provide helpful error messages.

## Example project brief
A student course tracker might let a learner add courses, record lesson completion and see progress. A good demonstration includes sample data, a clear README and tests for progress calculations.

**Practice:** select one project and write its problem statement, three user stories, acceptance criteria and a one-week delivery plan.`),
    lesson("Interview preparation and communication",3,"Prepare examples, practise technical explanations and ask thoughtful questions.",24,`# Prepare for interviews

An interview is a conversation to understand your skills, judgement and communication. Preparation should help you explain your real experience, not memorise scripted answers.

## Behavioural questions
Use STAR: Situation, Task, Action and Result. Explain the context briefly, your responsibility, the steps you personally took and the outcome. Be specific about teamwork and your own contribution.

## Technical explanations
When solving a problem:
1. Clarify the requirement and input constraints.
2. Describe a simple approach.
3. Walk through an example.
4. Explain edge cases.
5. Improve the approach if needed.
6. State time and space complexity when relevant.

If you do not know an answer, say what you do know and explain how you would investigate it. Never pretend to have used a tool or technology you have not used.

## Questions to ask
Ask about the role's first-month expectations, team collaboration, mentoring, technology stack and how success is measured. Avoid asking questions whose answers are clearly available on the company website.

## Practice routine
Prepare stories about a challenge, a mistake, teamwork, learning something quickly and completing a project. Practise aloud and keep each answer focused.

**Mini assignment:** record a two-minute explanation of one project. Include the problem, your contribution, one technical challenge, how you tested it and what you would improve next.`)
  ],
  "Python for Problem Solving": [
    lesson("Python syntax, values and data types",0,"Write basic Python programs and work with common built-in types.",20,`# Python foundations

Python is a high-level programming language known for readable syntax. A Python program is commonly stored in a .py file and executed by the Python interpreter.

## First program
```python
print("Hello, LearnIQ!")
```
Python uses indentation to define code blocks. Use consistent four-space indentation.

## Variables and types
```python
name = "Mira"       # str
age = 20            # int
average = 86.5      # float
is_enrolled = True  # bool
```
Python is dynamically typed: a variable name can refer to values of different types at different times. Use meaningful names and follow snake_case for variables and functions.

## Collections
A list is ordered and mutable: `scores = [70, 85, 92]`. A tuple is ordered and immutable: `point = (3, 4)`. A set stores unique values. A dictionary stores key-value pairs: `student = {"name": "Mira", "age": 20}`.

## Input and conversion
```python
age = int(input("Enter age: "))
print(age + 1)
```
input returns text, so convert it when numeric operations are required. Handle invalid input when building robust programs.

## Operators
Arithmetic: +, -, *, /, //, %, **. Comparison: ==, !=, <, >, <=, >=. Logical: and, or, not.

**Practice:** read two numbers, print their sum, difference, product and remainder. Try zero and negative values and think about division by zero.`),
    lesson("Conditions, loops and iteration",1,"Control program flow and repeat work safely.",22,`# Conditions and loops

Conditions let a program choose which instructions to execute.

```python
marks = 72
if marks >= 75:
    print("Distinction")
elif marks >= 40:
    print("Pass")
else:
    print("Fail")
```
Python uses indentation instead of braces. Conditions evaluate to True or False.

## For loops
A for loop iterates over items in a sequence:
```python
for number in range(1, 6):
    print(number)
```
range(1, 6) produces 1, 2, 3, 4, 5; the stop value is excluded.

## While loops
```python
count = 1
while count <= 3:
    print(count)
    count += 1
```
A while loop repeats while its condition remains true. Make sure the loop can make progress toward stopping.

## break and continue
break exits the nearest loop. continue skips to the next iteration. Use them when they make the logic clearer, not as a replacement for understandable conditions.

## Trace a loop
For each iteration, write the variable values, condition result and output. This is called a dry run and helps locate off-by-one errors.

**Practice:** print the multiplication table of a number, calculate the sum from 1 to n, and count how many digits are in a positive integer. Test n = 1 and boundary cases.`),
    lesson("Functions, strings and collections",2,"Break programs into reusable functions and process common data structures.",24,`# Functions and reusable logic

A function is a named block of code that performs a task. Functions help reduce repetition and make programs easier to test.

```python
def calculate_average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

scores = [70, 80, 90]
print(calculate_average(scores))
```
Parameters are inputs to a function. return sends a result back to the caller. A function that reaches the end without return produces None.

## Strings
Strings are immutable sequences of characters. Useful operations include lower(), upper(), strip(), split(), join() and replace(). Indexing starts at zero; negative indices count from the end. Slicing uses `text[start:stop]`, with stop excluded.

## Lists
Lists support append(), extend(), pop() and sort(). List comprehensions create lists concisely:
```python
squares = [n * n for n in range(1, 6)]
```

## Dictionaries and sets
Dictionaries provide fast average-case key lookup:
```python
frequency = {}
for char in "banana":
    frequency[char] = frequency.get(char, 0) + 1
```
Sets are useful for membership checks and removing duplicates.

## Problem-solving habit
Break a task into input, processing and output. Choose a data structure that matches the operation you need. Test empty collections, repeated values and unusual characters.

**Practice:** write functions to reverse a string, count word frequencies and find the largest value in a list without using max().`),
    lesson("Problem-solving patterns and complexity",3,"Use searching, counting, two pointers and complexity analysis.",26,`# Problem-solving patterns

A reliable approach to coding problems is: understand the statement, identify inputs and outputs, work through examples, design an algorithm, implement it, test edge cases and analyse complexity.

## Linear search
Check each item until the target is found. If there are n items, the worst-case time is O(n), and extra space can be O(1).

## Counting with a dictionary
When you need frequencies or fast membership checks, use a dictionary or set.
```python
def has_duplicate(values):
    seen = set()
    for value in values:
        if value in seen:
            return True
        seen.add(value)
    return False
```
This uses O(n) additional space and has O(n) expected time for n values.

## Two pointers
For a sorted list, two pointers can move inward to solve pair or interval problems efficiently. For example, to find whether two values sum to a target, compare the sum at the left and right ends. Move the left pointer right if the sum is too small; otherwise move the right pointer left.

## Complexity
O(1) is constant work, O(log n) often halves a search space, O(n) visits each item, O(n log n) is common for efficient sorting, and O(n²) often involves nested loops over the same input. Big-O describes how resource use grows, not exact seconds.

## Test edge cases
Try empty input, one element, duplicates, negative numbers, already sorted data and very large input. A solution that passes only the sample example is not necessarily correct.

## Mini challenge
Given a list of integers, return the second-largest distinct value. Explain what should happen if fewer than two distinct values exist. Write tests before finalising your implementation.

**Next step:** solve the LearnIQ coding practice problems and ask AskIQ for hints, dry runs and complexity explanations.`)
  ]
};
for (const item of samples) {
  if (courseLessonContent[item.title]) item.lessons = courseLessonContent[item.title];
}

(async()=>{try{
  await connectDB();
  if(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD){
    const email=process.env.ADMIN_EMAIL.toLowerCase();
    const existing=await User.findOne({email});
    if(!existing) await User.create({name:process.env.ADMIN_NAME||"LearnIQ Admin",email,password:process.env.ADMIN_PASSWORD,role:"admin"});
    else if(existing.role!=="admin"){existing.role="admin";await existing.save();}
    console.log("Admin account ensured:",email);
  } else console.log("Admin seed skipped: ADMIN_EMAIL / ADMIN_PASSWORD not configured.");
  for (const item of samples) { await Course.updateOne({ title: item.title }, { $setOnInsert: item }, { upsert: true }); await Course.updateOne({ title: item.title }, { $set: { lessons: item.lessons } }, { runValidators: true }); }
  const java = await Course.findOne({ title: "Java Programming Foundations" });
  if (java) {
    await Quiz.updateOne(
      { course: java._id, title: "Java Foundations Checkpoint" },
      { $set: {
        course: java._id, title: "Java Foundations Checkpoint",
        description: "Check your understanding of Java execution, variables, decisions and loops.",
        type: "module", passMark: 60, published: true,
        questions: [
          { prompt: "Which component executes Java bytecode?", options: ["JDK", "JVM", "Text editor", "HTML"], correctAnswer: 1, explanation: "The Java Virtual Machine executes compiled Java bytecode." },
          { prompt: "Which command compiles Hello.java?", options: ["java Hello.java", "javac Hello.java", "compile Hello", "run javac"], correctAnswer: 1, explanation: "javac is the Java compiler and creates bytecode class files." },
          { prompt: "Which type is suitable for a whole number such as 42?", options: ["boolean", "char", "int", "double"], correctAnswer: 2, explanation: "int stores whole-number values within its range." },
          { prompt: "Which operator checks whether two primitive values are equal?", options: ["=", "==", "!=", "&&"], correctAnswer: 1, explanation: "A double equals sign compares values; a single equals sign assigns." },
          { prompt: "How many times does for (int i = 1; i <= 3; i++) run its body?", options: ["2", "3", "4", "Forever"], correctAnswer: 1, explanation: "The body runs for i values 1, 2 and 3, then the condition becomes false." }
        ]
      } },
      { upsert: true, runValidators: true }
    );
  }
  console.log("Sample courses and Java checkpoint quiz ensured."); process.exit(0);
}catch(err){console.error(err);process.exit(1);}})();
