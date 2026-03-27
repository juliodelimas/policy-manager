# implement-story

Implement code based on a Jira user story.

## Usage

```
/implement-story <ISSUE-KEY>
```

## Steps

### 1. Read the Jira user story

Fetch the Jira issue using MCP with the key provided in the arguments (e.g. ATD-16).
Extract the summary, description, and acceptance criteria from the ticket.

### 2. Implement the code

Based on the stack (Node.js + Express + JavaScript):
- Identify what needs to be created or modified (routes, controllers, middlewares, models, etc.)
- Follow the existing project structure under `src/`
- Implement only what is described in the story — do not add extra features
- Make sure all acceptance criteria are addressed in the implementation

### 3. Write unit tests

- Create unit tests for the code produced
- Place tests alongside the source files or in a `tests/` directory following project conventions
- Cover happy path and edge cases described in the acceptance criteria
- Use the existing test framework if one is configured, otherwise use Jest

### 4. Run the tests

- Run the tests using `npm test`
- Analyze the output to verify the implementation is correct
- If tests fail, fix the implementation and re-run until all tests pass
- Report the final test results to the user
