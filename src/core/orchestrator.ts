import { Agent, Message, Tool, ToolCall } from './types.js';
import { ApprovalSystem } from './approval.js';

export class Orchestrator {
  private messages: Message[] = [];
  private tools: Map<string, Tool> = new Map();
  private approvalSystem = new ApprovalSystem();

  constructor(private agent: Agent) {
    this.agent.tools.forEach((tool: Tool) => {
      this.tools.set(tool.name, tool);
    });
  }

  async chat(userInput: string): Promise<string> {
    this.messages.push({ role: 'user', content: userInput });

    while (true) {
      let response = await this.agent.process(this.messages);
      this.messages.push(response);

      if (!response.tool_calls || response.tool_calls.length === 0) {
        return response.content;
      }

      for (const toolCall of response.tool_calls) {
        const tool = this.tools.get(toolCall.function.name);
        if (!tool) {
          this.messages.push({
            role: 'tool',
            content: `Error: Tool ${toolCall.function.name} not found`,
            tool_call_id: toolCall.id
          });
          continue;
        }

        const args = JSON.parse(toolCall.function.arguments);

        if (tool.requiresApproval) {
          const approved = await this.approvalSystem.askPermission(`${tool.name}(${JSON.stringify(args)})`);
          if (!approved) {
            this.messages.push({
              role: 'tool',
              content: `Error: User denied permission to execute ${tool.name}`,
              tool_call_id: toolCall.id
            });
            continue;
          }
        }

        const result = await tool.execute(args);
        this.messages.push({
          role: 'tool',
          content: String(result),
          tool_call_id: toolCall.id
        });
      }
    }
  }

  getMessages() {
    return this.messages;
  }

  shutdown() {
    this.approvalSystem.close();
  }
}
