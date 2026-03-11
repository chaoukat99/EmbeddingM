import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: 'AIzaSyBOCBeTsrOztjsmcOCFucr5Sl9dMQgWRow' });

async function getEmbeddings() {
  try {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2-preview',
      // Using 'contents' as an array of objects is the most reliable method
      contents: [
        { parts: [{ text: "Your text to embed goes here" }] }
      ],
      config: {
        outputDimensionality: 768,
        taskType: 'RETRIEVAL_QUERY'
      }
    });

    // Note: response.embeddings (plural) is used when using 'contents'
    const vector = response.embeddings[0].values;
    console.log("Success! Vector length:", vector);
    
  } catch (error) {
    console.error("Full Error details:", error);
  }
}

getEmbeddings();