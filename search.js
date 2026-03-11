import { GoogleGenAI } from "@google/genai";
import * as lancedb from "@lancedb/lancedb";

const API_KEY = "AIzaSyBOCBeTsrOztjsmcOCFucr5Sl9dMQgWRow";
const ai = new GoogleGenAI({ apiKey: API_KEY });
const DB_PATH = "./data/vector-db";

async function searchData(queryText) {
  // 1. Connect to the existing database
  const db = await lancedb.connect(DB_PATH);
  const table = await db.openTable("my_vectors");

  // 2. Convert the search query into a vector
  console.log(`Searching for: "${queryText}"`);
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-2-preview',
    contents: [{ parts: [{ text: queryText }] }],
    config: { 
      outputDimensionality: 768,
      taskType: 'RETRIEVAL_QUERY' // Optimized for short search queries
    }
  });

  const queryVector = response.embeddings[0].values;

  // 3. Perform the vector search in LanceDB
  const results = await table
    .search(queryVector)
    .limit(2) // Get top 2 matches
    .toArray();

  console.log("Top matches found:");
  results.forEach((res, i) => {
    console.log(`${i + 1}. [Score: ${res._distance.toFixed(4)}] ${res.text}`);
  });
}

// Example: Run a search
searchData("Programming backend runtime").catch(console.error);