import * as readline from 'readline';
import { Orchestrator } from './core/orchestrator.js';
import { Agent, Message, ToolCall } from './core/types.js';
import { ReadFileTool, WriteFileTool } from './tools/fileTools.js';
import { ShellTool } from './tools/shellTool.js';
import { SearchTool } from './tools/searchTool.js';
import { EvolutionEngine } from './core/evolution.js';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BasicAgent implements Agent {
  name = 'CCOS-Agent';
  description = 'A basic agent with access to local tools and memory.';
  tools = [new ReadFileTool(), new WriteFileTool(), new ShellTool(), new SearchTool()];

  constructor(private evolution: EvolutionEngine) {}

  async process(messages: Message[]): Promise<Message> {
    const lastMessage = messages[messages.length - 1];

    if (lastMessage.role === 'tool') {
      return { role: 'assistant', content: `I've processed the tool result: ${lastMessage.content}. What else can I do for you?` };
    }

    const content = lastMessage.content.toLowerCase();

    // Evolution/Memory integration
    if (content.includes('my name is')) {
      const name = content.split('is')[1].trim();
      this.evolution.setPreference('userName', name);
      await this.evolution.save();
      return { role: 'assistant', content: `Nice to meet you, ${name}! I've remembered that.` };
    }

    if (content.includes('who am i')) {
      const name = this.evolution.getPreference('userName');
      return { role: 'assistant', content: name ? `You are ${name}.` : "I don't know who you are yet. You can tell me your name!" };
    }

    // Tool calling simulation
    if (content.includes('search for')) {
      const query = content.split('search for')[1].trim();
      const toolCall: ToolCall = {
        id: 'call_' + Math.random().toString(36).substring(2, 9),
        type: 'function',
        function: {
          name: 'internet_search',
          arguments: JSON.stringify({ query })
        }
      };
      return { role: 'assistant', content: `Searching for ${query}...`, tool_calls: [toolCall] };
    }

    if (content.includes('list files')) {
      const toolCall: ToolCall = {
        id: 'call_' + Math.random().toString(36).substring(2, 9),
        type: 'function',
        function: {
          name: 'shell_execute',
          arguments: JSON.stringify({ command: 'ls -F' })
        }
      };
      return { role: 'assistant', content: 'Listing files...', tool_calls: [toolCall] };
    }

    if (content.includes('hello')) {
      const userName = this.evolution.getPreference('userName');
      const greeting = userName ? `Hello ${userName}!` : 'Hello!';
      return { role: 'assistant', content: `${greeting} I am CCOS. I can search the web, run commands (with your permission), and remember things about you.` };
    }

    return { role: 'assistant', content: `I'm here to help. You can ask me to search for something, list files, or tell me your name.` };
  }
}

async function main() {
  const evolution = new EvolutionEngine(path.join(process.cwd(), 'user_data'));
  await evolution.load();

  const agent = new BasicAgent(evolution);
  const orchestrator = new Orchestrator(agent);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'CCOS> '
  });

  console.log('Welcome to Claude Code Open Source (CCOS)!');
  console.log('Available commands: "hello", "my name is [name]", "who am i", "search for [topic]", "list files", "exit"');
  rl.prompt();

  rl.on('line', async (line) => {
    const input = line.trim();
    if (input.toLowerCase() === 'exit') {
      rl.close();
      return;
    }

    const response = await orchestrator.chat(input);
    console.log(`\nAssistant: ${response}`);
    rl.prompt();
  }).on('close', () => {
    console.log('Goodbye!');
    orchestrator.shutdown();
    process.exit(0);
  });
}

main();
