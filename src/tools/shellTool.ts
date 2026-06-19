import { Tool } from '../core/types.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export class ShellTool implements Tool {
  name = 'shell_execute';
  description = 'Executes a shell command on the local system.';
  requiresApproval = true;
  parameters = {
    type: 'object',
    properties: {
      command: { type: 'string', description: 'The shell command to execute.' }
    },
    required: ['command']
  };

  async execute({ command }: { command: string }): Promise<string> {
    try {
      const { stdout, stderr } = await execPromise(command);
      return stdout || stderr;
    } catch (error: any) {
      return `Error executing command: ${error.message}`;
    }
  }
}
