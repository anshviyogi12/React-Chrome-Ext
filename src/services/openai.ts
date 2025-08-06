import { OPENAI_API_CONFIG } from '../config/api';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: ChatMessage;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

interface GenerateCommentOptions {
  postContent: string;
  commentContext?: {
    text: string;
    author: {
      name: string;
      title: string;
    };
  };
  length: 'short' | 'medium' | 'long';
  tone: string;
  includeHashtags: boolean;
  includeEmoji: boolean;
  makeQuestionable: boolean;
}

export class OpenAIService {
  public static async generateChatResponse(message: string): Promise<string> {
    try {
      const response = await fetch(OPENAI_API_CONFIG.apiUrl, {
        method: 'POST',
        headers: OPENAI_API_CONFIG.headers,
        body: JSON.stringify({
          model: OPENAI_API_CONFIG.model,
          messages: [
            {
              role: 'system',
              content: `You are Ink, a friendly and knowledgeable AI assistant specializing in LinkedIn profiles and professional networking. Keep your responses concise but valuable, focusing on actionable insights and professional growth. Limit responses to 2-3 sentences when possible.`
            },
            {
              role: 'user',
              content: message
            }
          ],
          temperature: 0.7,
          max_tokens: 150
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate chat response');
      }

      const data: ChatCompletionResponse = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error in chat response:', error);
      throw error;
    }
  }


  private static createPrompt(options: GenerateCommentOptions): ChatMessage[] {
    type Length = 'short' | 'medium' | 'long';
    type Tone = 'professional' | 'casual' | 'enthusiastic' | 'supportive';

    // Define length guidelines
    const lengthGuide: Record<Length, string> = {
      short: '2-3 sentences',
      medium: '4-5 sentences',
      long: '6+ sentences'
    };

    // Define tone characteristics
    const toneGuide: Record<Tone, string> = {
      professional: 'formal, business-oriented, and authoritative',
      casual: 'friendly, conversational, and relatable',
      enthusiastic: 'energetic, positive, and engaging',
      supportive: 'encouraging, empathetic, and constructive'
    };

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert LinkedIn engagement specialist helping professionals create meaningful comments. 
        Your task is to generate a ${lengthGuide[options.length as Length]} ${options.commentContext ? 'reply' : 'comment'} that demonstrates expertise and adds value to the discussion.

        Key guidelines:
        1. Analyze the post content thoroughly and reference specific points
        2. Share relevant insights or experiences
        3. Use a ${toneGuide[options.tone as Tone]} tone
        4. Focus on building professional connections
        5. Encourage meaningful discussion
        6. Keep the language natural and authentic
        ${options.makeQuestionable ? '7. End with 1-2 thought-provoking questions that encourage discussion and reflection' : ''}
        ${options.includeHashtags ? '8. Add 2-3 relevant industry hashtags' : ''}
        ${options.includeEmoji ? '9. Include 1-2 contextually appropriate emojis' : ''}

        Important: Always provide specific, thoughtful responses that demonstrate understanding of the post content.`
      },
      {
        role: 'user',
        content: options.commentContext
          ? `Please generate a LinkedIn reply to this comment:

Original Post:
"${options.postContent}"

Comment by ${options.commentContext.author.name} (${options.commentContext.author.title}):
"${options.commentContext.text}"

Make it ${options.length} length with a ${options.tone} tone.`
          : `Please generate a LinkedIn comment for this post:

"${options.postContent}"

Make it ${options.length} length with a ${options.tone} tone.`
      }
    ];
    return messages;
  }

  public static async generateComment(options: GenerateCommentOptions): Promise<string> {
    try {
      const response = await fetch(OPENAI_API_CONFIG.apiUrl, {
        method: 'POST',
        headers: OPENAI_API_CONFIG.headers,
        body: JSON.stringify({
          model: OPENAI_API_CONFIG.model,
          messages: this.createPrompt(options),
          temperature: 0.8,
          max_tokens: options.length === 'short' ? 100 : options.length === 'medium' ? 200 : 350,
          top_p: 1,
          frequency_penalty: 0.5,
          presence_penalty: 0.5
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to generate comment');
      }

      const data: ChatCompletionResponse = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error generating comment:', error);
      throw error;
    }
  }
}
