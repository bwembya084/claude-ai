export interface Tool {
  name: string;
  description: string;
  parameters: any;
  requiresApproval?: boolean;
  execute(args: any): Promise<any>;
}

export interface Message {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface Agent {
  name: string;
  description: string;
  tools: Tool[];
  process(messages: Message[]): Promise<Message>;
}
