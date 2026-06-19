import { Recipe } from '../cookbook/index.js';
import { Agent, Message } from '../core/types.js';

export class CookbookAgent implements Agent {
  name = 'Cookbook-Agent';
  description = 'An agent that executes recipes from the AI Cookbook.';
  tools = []; // Could have specialized tools

  constructor(private recipe: Recipe) {}

  async process(messages: Message[]): Promise<Message> {
    const lastMessage = messages[messages.length - 1];

    if (messages.length === 1) {
      // First message, prepend recipe instructions
      return {
        role: 'assistant',
        content: `Applying recipe: ${this.recipe.name}. ${this.recipe.instructions}\n\nProcessed input: ${lastMessage.content}`
      };
    }

    return { role: 'assistant', content: `Continuing recipe execution for: ${this.recipe.name}` };
  }
}
