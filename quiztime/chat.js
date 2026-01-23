import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req) {
  const { question } = await req.json();

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o', 
    messages: [
      { role: 'system', content: 'You are a creative, unpredictable assistant.' },
      { role: 'user', content: question },
    ],
    temperature: 0.9, // HIGH NUMBER = MORE RANDOM ANSWERS
    max_tokens: 50,   // Keep answers short
  });

  return Response.json({ answer: completion.choices[0].message.content });
}