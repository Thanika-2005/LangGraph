# Sentiment Router

Sentiment Router is a complete, production-ready full-stack web application that demonstrates **conditional branching/routing in LangGraph.js**. The application automatically classifies the sentiment of incoming user queries (positive, negative, or neutral) using Anthropic's Claude API, routes the request through different state nodes depending on the detected sentiment, and outputs responses tailored to that sentiment's tone. It features live pipeline visualization and observability via LangSmith tracing.

---

## Technical Stack
- **Frontend**: Next.js 16+ (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend API**: Next.js API Routes calling LangGraph.js
- **Orchestration**: LangGraph.js (`@langchain/langgraph` & `@langchain/core`)
- **LLM**: Anthropic Claude API (`@langchain/anthropic`)
- **Observability**: LangSmith tracing (enabled via environment configuration)

---

## Setup & API Credentials

To run this application locally or in production, you must set up credentials for **Anthropic** and **LangSmith**.

### 1. How to get an Anthropic API Key
1. Go to the [Anthropic Console](https://console.anthropic.com/).
2. Create an account or sign in.
3. Navigate to the **API Keys** section from the dashboard.
4. Click **Create Key**, name it (e.g., `Sentiment-Router`), and copy the key (it starts with `sk-ant-`).
5. Paste this value into your `.env.local` file as `ANTHROPIC_API_KEY`.

### 2. How to get a LangSmith API Key
1. Go to [LangSmith](https://smith.langchain.com/).
2. Sign up or log in.
3. Click the gear icon in the bottom left or navigate to **Settings**.
4. Under the **API Keys** tab, click **Create API Key**.
5. Copy the generated key (starts with `lsv2_pt_`).
6. Paste it into your `.env.local` file as `LANGCHAIN_API_KEY`.

---

## Local Development Setup

Follow these steps to run the application locally:

1. Navigate to the project directory:
   ```bash
   cd sentiment-router
   ```

2. Make sure dependencies are installed:
   ```bash
   npm install
   ```

3. Create your `.env.local` file from the example:
   ```bash
   cp .env.local.example .env.local
   ```

4. Open `.env.local` and enter your API keys:
   ```env
   ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
   LANGCHAIN_TRACING_V2=true
   LANGCHAIN_API_KEY=lsv2_pt-your-langsmith-key
   LANGCHAIN_PROJECT=Sentiment-Router
   ```

5. Run the local development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Dynamic Routing Architecture

The core routing pipeline is defined in [src/lib/graph.ts](file:///c:/Users/LENOVO/Desktop/LangGraph/sentiment-router/src/lib/graph.ts). Here is how the conditional flow handles branching:

```mermaid
graph TD
    Start([User Input]) --> A[analyze_sentiment Node]
    A --> Router{routeSentiment Edge}
    Router -- positive --> B[positive_handler Node]
    Router -- neutral --> C[neutral_handler Node]
    Router -- negative --> D[negative_handler Node]
    B --> End([Tailored Response])
    C --> End
    D --> End
```

- **analyze_sentiment**: Calls Claude to return strictly `"positive"`, `"negative"`, or `"neutral"`.
- **routeSentiment**: An edge router function that reads `state.sentiment` and maps it directly to the designated branch.
- **Tone Handlers**: Three dedicated nodes that format responses to match the user's emotional state (empathetic for negative, reinforcing for positive, professional/direct for neutral).

---

## Deploying to Vercel

To deploy this application to **Vercel**, follow these exact steps:

1. **Commit and Push to GitHub**:
   Ensure all changes are saved and push your code to a public or private GitHub repository.

2. **Log into Vercel**:
   Go to [Vercel](https://vercel.com/) and sign in with your GitHub account.

3. **Import the Repository**:
   - Click the **Add New...** button and select **Project**.
   - Find your `Sentiment Router` repository under the import list and click **Import**.
   - If your project is inside a subfolder, select `sentiment-router` as the **Root Directory**.

4. **Configure Environment Variables**:
   In the **Environment Variables** section of the Vercel deployment wizard, add the following variables:
   - `ANTHROPIC_API_KEY` (Your Anthropic API key, e.g., `sk-ant-xxx...`)
   - `LANGCHAIN_TRACING_V2` (Set to `true`)
   - `LANGCHAIN_API_KEY` (Your LangSmith API key, e.g., `lsv2_pt_xxx...`)
   - `LANGCHAIN_PROJECT` (Set to `Sentiment-Router`)

5. **Deploy**:
   Click the **Deploy** button. Vercel will build the TypeScript project, execute static optimization, and deploy your site to a secure `.vercel.app` URL.
