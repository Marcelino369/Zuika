import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

export async function WaitConfirm(message: string): Promise<void> {
  const rl = readline.createInterface({ input, output });

  try {
    await rl.question(`${message}\nPresiona Enter para continuar...`);
  } finally {
    rl.close();
  }
}
