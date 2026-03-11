import { GoogleGenAI } from "@google/genai";
import * as lancedb from "@lancedb/lancedb";

const API_KEY = "AIzaSyBOCBeTsrOztjsmcOCFucr5Sl9dMQgWRow";
const ai = new GoogleGenAI({ apiKey: API_KEY });
const DB_PATH = "./data/vector-db";

async function insertData() {
  // 1. Connect to LanceDB
  const db = await lancedb.connect(DB_PATH);
  
  // 2. Your raw data to be indexed
  const dataToInsert = [
    { id: 1, text: "Node.js is a JavaScript runtime built on Chromes V8 engine." },
    { id: 2, text: "LanceDB is an open-source vector database for AI." },
    { id: 3, text: "Gemini 2 is a multimodal model from Google." }
  ];

  console.log("Generating embeddings...");

  // 3. Generate embeddings for each piece of text
  const records = await Promise.all(dataToInsert.map(async (item) => {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2-preview',
      contents: [{ parts: [{ text: item.text }] }],
      config: { 
        outputDimensionality: 768,
        taskType: 'RETRIEVAL_DOCUMENT' // Optimized for documents being stored
      }
    });

    return {
      id: item.id,
      text: item.text,
      vector: response.embeddings[0].values // The actual embedding array
    };
  }));

  // 4. Create (or overwrite) the table
  const table = await db.createTable("my_vectors", records, { mode: "overwrite" });
  
  console.log(`Success! Inserted ${records.length} records into 'my_vectors' table.`);
}

insertData().catch(console.error);