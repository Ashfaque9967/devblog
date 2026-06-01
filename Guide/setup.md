Got it — here's the corrected guide in the right order, and I'm mentally bookmarking this sequencing principle for future blocks: **dependencies before dependents, config before code that reads it.**

---

# DevBlog Setup Guide — Corrected Sequence

---

## 1. Create the Folder Structure

```bash
mkdir devblog && cd devblog
mkdir server client
cd server && npm init -y
cd ../client && npm create vite@latest . -- --template react-ts
cd .. && ls
```

**Why:** One parent folder, two worlds. Backend handles data, frontend handles users. Monorepo keeps everything in one GitHub repo. Vite = fast React dev server with TypeScript, zero webpack pain.

---

## 2. Install Backend Dependencies

```bash
cd server
npm install express mongoose cors dotenv bcryptjs jsonwebtoken
npm install -D nodemon ts-node @types/express @types/cors @types/node @types/bcryptjs @types/jsonwebtoken
```

**Why:** We need the tools before we write code that uses them. The `@types/*` packages are especially important — without them, TypeScript throws red squiggles at `import express from 'express'` because it doesn't know what Express looks like.

---

## 3. Configure TypeScript

Create `server/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

**Why:** TypeScript needs its rulebook before it compiles anything. `outDir` and `rootDir` keep source and compiled code in separate lanes. `strict: true` is the seatbelt — annoying until it saves you from a crash.

---

## 4. Add Dev & Build Scripts

Update `server/package.json` scripts:

```json
"scripts": {
  "dev": "nodemon src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js"
}
```

**Why:** Nodemon needs to know how to run TypeScript files before we ask it to. `ts-node` (installed in step 2) makes this possible — without it, nodemon would choke on `.ts` files.

---

## 5. Create Environment & Ignore Files

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_uri_here
JWT_SECRET=your_super_secret_random_string_here
```

Create `server/.gitignore`:

```
node_modules
dist
.env
```

**Why:** `dotenv.config()` (coming next) reads `.env` on startup. If `.env` doesn't exist first, the server runs with undefined secrets. `.gitignore` must exist before our first `git init` or `git add` — otherwise secrets leak to GitHub permanently, even if you add the ignore file later.

---

## 6. Create the Server Entry Point

Create `server/src/index.ts`:

```typescript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'DevBlog server running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

**Why:** Now safe to create — `.env` exists (step 5), packages are installed (step 2), TypeScript knows the rules (step 3), nodemon knows how to run it (step 4). `dotenv.config()` sucks in secrets, `cors()` opens the cross-origin door, `express.json()` parses request bodies. Health check confirms the server breathes before we build real features.

---

## 7. Run the Server

```bash
cd server
npm run dev
```

**Expected output:**
```
[nodemon] starting `ts-node src/index.ts`
Server running on http://localhost:5000
```

**Test:** Visit `http://localhost:5000/api/health` → should see:
```json
{"status":"ok","message":"DevBlog server running"}
```

---

## The Sequencing Rule (Bookmarked)

> **Config before code. Dependencies before dependents. Environment before `dotenv`. Ignore before `git add`.**

Every file should only reference things that already exist. Break this rule and you get "cannot find module," "undefined variable," or leaked secrets.

---

Your server is running. Next block: MongoDB connection + first data model. **Type done when ready.**