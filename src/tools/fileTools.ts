import { Tool } from '../core/types.js';
import * as fs from 'fs/promises';
import * as path from 'path';

export class ReadFileTool implements Tool {
  name = 'read_file';
  description = 'Reads the content of a file from the local filesystem.';
  parameters = {
    type: 'object',
    properties: {
      filepath: { type: 'string', description: 'The path to the file.' }
    },
    required: ['filepath']
  };

  async execute({ filepath }: { filepath: string }): Promise<string> {
    try {
      const content = await fs.readFile(path.resolve(filepath), 'utf-8');
      return content;
    } catch (error: any) {
      return `Error reading file: ${error.message}`;
    }
  }
}

export class WriteFileTool implements Tool {
  name = 'write_file';
  description = 'Writes content to a file on the local filesystem.';
  requiresApproval = true;
  parameters = {
    type: 'object',
    properties: {
      filepath: { type: 'string', description: 'The path to the file.' },
      content: { type: 'string', description: 'The content to write.' }
    },
    required: ['filepath', 'content']
  };

  async execute({ filepath, content }: { filepath: string, content: string }): Promise<string> {
    try {
      await fs.writeFile(path.resolve(filepath), content, 'utf-8');
      return `Successfully wrote to ${filepath}`;
    } catch (error: any) {
      return `Error writing file: ${error.message}`;
    }
  }
}
