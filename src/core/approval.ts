import * as readline from 'readline';

export class ApprovalSystem {
  private rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  async askPermission(action: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.rl.question(`CCOS wants to perform: ${action}. Allow? (y/n): `, (answer: string) => {
        resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
      });
    });
  }

  close() {
    this.rl.close();
  }
}
