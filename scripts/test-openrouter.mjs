import { OpenRouter } from "@openrouter/sdk";

if (!process.env.OPENROUTER_API_KEY) {
  console.error("OPENROUTER_API_KEY est manquante.");
  console.error("Définissez-la dans votre terminal avant de lancer le test.");
  process.exit(1);
}

const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY
});

const stream = await openrouter.chat.send({
  chatRequest: {
    model: "~google/gemini-hydrogen-latest",
    messages: [
      {
        role: "user",
        content: "How many r's are in the word 'strawberry'?"
      }
    ],
    stream: true
  }
});

let response = "";

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content;
  if (content) {
    response += content;
    process.stdout.write(content);
  }

  if (chunk.usage) {
    console.log(
      "\nTokens de raisonnement:",
      chunk.usage.completionTokensDetails?.reasoningTokens
    );
  }
}

if (!response) {
  console.log("\nAucun texte reçu.");
}
