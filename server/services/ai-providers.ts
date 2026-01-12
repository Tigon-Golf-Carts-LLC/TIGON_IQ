/**
 * Multi-AI Provider Service
 * Supports OpenAI, Claude, Grok, and Gemini
 */

import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Type definitions
export type AIProvider = 'openai' | 'claude' | 'grok' | 'gemini';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  provider: AIProvider;
  model: string;
  tokensUsed?: number;
}

// Initialize AI clients
let openaiClient: OpenAI | null = null;
let claudeClient: Anthropic | null = null;
let grokClient: OpenAI | null = null;
let geminiClient: GoogleGenerativeAI | null = null;

// Initialize OpenAI
function getOpenAIClient(): OpenAI {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  if (!openaiClient) {
    throw new Error('OpenAI API key not configured');
  }
  return openaiClient;
}

// Initialize Claude
function getClaudeClient(): Anthropic {
  if (!claudeClient && process.env.ANTHROPIC_API_KEY) {
    claudeClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  if (!claudeClient) {
    throw new Error('Anthropic API key not configured');
  }
  return claudeClient;
}

// Initialize Grok (uses OpenAI-compatible API)
function getGrokClient(): OpenAI {
  if (!grokClient && process.env.GROK_API_KEY) {
    grokClient = new OpenAI({
      apiKey: process.env.GROK_API_KEY,
      baseURL: process.env.GROK_API_URL || 'https://api.x.ai/v1',
    });
  }
  if (!grokClient) {
    throw new Error('Grok API key not configured');
  }
  return grokClient;
}

// Initialize Gemini
function getGeminiClient(): GoogleGenerativeAI {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  if (!geminiClient) {
    throw new Error('Gemini API key not configured');
  }
  return geminiClient;
}

/**
 * Generate AI response using OpenAI
 */
async function generateOpenAIResponse(
  messages: AIMessage[],
  model: string = 'gpt-4o-mini'
): Promise<AIResponse> {
  const client = getOpenAIClient();

  const completion = await client.chat.completions.create({
    model,
    messages: messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    })),
    temperature: 0.7,
    max_tokens: 1000,
  });

  return {
    content: completion.choices[0]?.message?.content || '',
    provider: 'openai',
    model,
    tokensUsed: completion.usage?.total_tokens,
  };
}

/**
 * Generate AI response using Claude
 */
async function generateClaudeResponse(
  messages: AIMessage[],
  model: string = 'claude-3-5-sonnet-20241022'
): Promise<AIResponse> {
  const client = getClaudeClient();

  // Separate system message from conversation messages
  const systemMessage = messages.find(m => m.role === 'system');
  const conversationMessages = messages.filter(m => m.role !== 'system');

  const response = await client.messages.create({
    model,
    max_tokens: 1000,
    system: systemMessage?.content,
    messages: conversationMessages.map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    })),
  });

  const content = response.content[0];
  return {
    content: content.type === 'text' ? content.text : '',
    provider: 'claude',
    model,
    tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
  };
}

/**
 * Generate AI response using Grok
 */
async function generateGrokResponse(
  messages: AIMessage[],
  model: string = 'grok-beta'
): Promise<AIResponse> {
  const client = getGrokClient();

  const completion = await client.chat.completions.create({
    model,
    messages: messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    })),
    temperature: 0.7,
    max_tokens: 1000,
  });

  return {
    content: completion.choices[0]?.message?.content || '',
    provider: 'grok',
    model,
    tokensUsed: completion.usage?.total_tokens,
  };
}

/**
 * Generate AI response using Gemini
 */
async function generateGeminiResponse(
  messages: AIMessage[],
  model: string = 'gemini-pro'
): Promise<AIResponse> {
  const client = getGeminiClient();
  const geminiModel = client.getGenerativeModel({ model });

  // Convert messages to Gemini format
  const systemMessage = messages.find(m => m.role === 'system');
  const conversationMessages = messages.filter(m => m.role !== 'system');

  // Build conversation history
  const history = conversationMessages.slice(0, -1).map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  // Get the last user message
  const lastMessage = conversationMessages[conversationMessages.length - 1];

  // Start chat with history
  const chat = geminiModel.startChat({
    history,
    generationConfig: {
      maxOutputTokens: 1000,
      temperature: 0.7,
    },
  });

  // Add system message as context if exists
  const prompt = systemMessage
    ? `${systemMessage.content}\n\nUser: ${lastMessage.content}`
    : lastMessage.content;

  const result = await chat.sendMessage(prompt);
  const response = await result.response;

  return {
    content: response.text(),
    provider: 'gemini',
    model,
  };
}

/**
 * Main function to generate AI response
 * Automatically routes to the appropriate provider
 */
export async function generateAIResponse(
  messages: AIMessage[],
  provider?: AIProvider,
  model?: string
): Promise<AIResponse> {
  // Use default provider if not specified
  const selectedProvider = provider || (process.env.DEFAULT_AI_PROVIDER as AIProvider) || 'claude';

  try {
    switch (selectedProvider) {
      case 'openai':
        return await generateOpenAIResponse(messages, model);
      case 'claude':
        return await generateClaudeResponse(messages, model);
      case 'grok':
        return await generateGrokResponse(messages, model);
      case 'gemini':
        return await generateGeminiResponse(messages, model);
      default:
        throw new Error(`Unsupported AI provider: ${selectedProvider}`);
    }
  } catch (error) {
    console.error(`Error generating response from ${selectedProvider}:`, error);
    throw error;
  }
}

/**
 * Get available AI providers based on configured API keys
 */
export function getAvailableProviders(): AIProvider[] {
  const providers: AIProvider[] = [];

  if (process.env.OPENAI_API_KEY) providers.push('openai');
  if (process.env.ANTHROPIC_API_KEY) providers.push('claude');
  if (process.env.GROK_API_KEY) providers.push('grok');
  if (process.env.GEMINI_API_KEY) providers.push('gemini');

  return providers;
}

/**
 * Get available models for a specific provider
 */
export function getAvailableModels(provider: AIProvider): string[] {
  switch (provider) {
    case 'openai':
      return ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'];
    case 'claude':
      return [
        'claude-3-5-sonnet-20241022',
        'claude-3-5-haiku-20241022',
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307',
      ];
    case 'grok':
      return ['grok-beta', 'grok-vision-beta'];
    case 'gemini':
      return ['gemini-pro', 'gemini-pro-vision'];
    default:
      return [];
  }
}

/**
 * Validate if a provider is configured
 */
export function isProviderConfigured(provider: AIProvider): boolean {
  return getAvailableProviders().includes(provider);
}
