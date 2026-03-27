# Policy Manager

A REST API built with JavaScript and Express.

## Stack

- **Runtime:** Node.js
- **Framework:** Express
- **Language:** JavaScript

## Project Structure

```
policy-manager/
├── .claude/
│   ├── agents/       # AI agents
│   └── skills/       # Agent skills
├── src/
│   ├── routes/       # Route definitions
│   ├── controllers/  # Request handlers
│   ├── middlewares/  # Express middlewares
│   └── app.js        # Express app setup
├── package.json
└── CLAUDE.md
```

## Permissions

- **Jira (MCP):** Access Jira via MCP to read and write issues, stories, and epics
- **Files:** Read and write files within this project directory
- **npm commands:** Run npm commands when asked
- **git commands:** Run git commands when asked

## Development

```bash
npm install       # Install dependencies
npm run dev       # Start development server
npm start         # Start production server
```
