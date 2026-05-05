# ⚙️ Compiler Phase Visualizer

An interactive full-stack web app that simulates all **6 phases of a compiler** for simple arithmetic expressions. Built with React + Vite, Node.js + Express, and MongoDB.

---

## 🗂️ Project Structure

```
compiler/
├── backend/
│   ├── compiler/
│   │   ├── lexer.js          # Phase 1 – Tokenizer
│   │   ├── parser.js         # Phase 2 – Recursive descent parser
│   │   ├── semantic.js       # Phase 3 – Symbol table + type checking
│   │   ├── intermediate.js   # Phase 4 – Three-address code (3AC)
│   │   ├── optimizer.js      # Phase 5 – Constant folding, copy propagation, DCE
│   │   └── targetCode.js     # Phase 6 – Pseudo x86 assembly
│   ├── models/
│   │   └── Analysis.js       # Mongoose schema
│   ├── routes/
│   │   ├── analyze.js        # POST /api/analyze
│   │   └── history.js        # GET  /api/history, GET /api/history/:id
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── api/client.js              # Axios helpers
    │   ├── components/
    │   │   ├── HistoryPanel.jsx       # Sidebar history
    │   │   ├── InstructionTable.jsx   # 3AC / assembly table
    │   │   ├── ParseTreeViewer.jsx    # React Flow tree
    │   │   ├── ResultPanel.jsx        # Tabbed output panel
    │   │   ├── SymbolTable.jsx        # Symbol table
    │   │   └── TokenTable.jsx         # Lexical token table
    │   ├── constants/phases.js        # Phase metadata + samples
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally on port 27017

### 1 — Backend

```bash
cd backend
npm install
# Edit .env if needed (default: mongodb://localhost:27017/compiler_visualizer)
npm run dev       # starts on http://localhost:5000
```

### 2 — Frontend

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

---

## 🧪 Sample Test Cases

| Expression | Phase | Expected Output |
|---|---|---|
| `a = b + c * d` | Lexical | 9 tokens |
| `a = b + c * d` | Syntax | Assignment → BinaryExpr tree |
| `a = b + c * d` | Semantic | Symbol table with b, c, d as rvalue |
| `result = 3 + 4 * 2` | Intermediate | t1=4*2, t2=3+t1, result=t2 |
| `result = 3 + 4 * 2` | Optimization | Constant folded to result=11 |
| `a = b + c * d` | Target | LOAD/MUL/ADD/STORE assembly |

---

## 🔌 API Reference

### POST /api/analyze
```json
{ "expression": "a = b + c * d", "phase": "lexical" }
```
Returns:
```json
{ "phase": "lexical", "table": [...], "graph": null, "code": "" }
```

### GET /api/history
Returns last 50 analyses (expression, phase, timestamp).

### GET /api/history/:id
Returns the full stored result for a specific analysis.

---

## ✨ Features

- 🔤 **Lexical**: Color-coded token table (KEYWORD, IDENTIFIER, NUMBER, OPERATOR…)
- 🌳 **Syntax**: Interactive React Flow parse tree with zoom/pan/minimap
- 🔍 **Semantic**: Symbol table with type inference + warning banners
- ⚙️ **3AC**: Instruction-by-instruction three-address code
- ⚡ **Optimization**: Constant folding · Copy propagation · Dead code elimination
- 🖥️ **Target**: Pseudo x86 assembly with register allocation
- 📜 **History**: Sidebar with clickable past analyses
- 📋 **Copy**: One-click code copy button
