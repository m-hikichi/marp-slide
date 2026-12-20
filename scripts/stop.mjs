import { gateRun } from './lib/core.mjs';

const sessionId = process.env.CLAUDE_CODE_SESSION_ID;
if (sessionId) {
  try {
    await gateRun({ stopSessionId: sessionId });
  } catch (error) {
    if (error.exitCode === 2) {
      console.error(error.message);
      process.exitCode = 2;
    } else {
      console.error('marp-slide: unable to verify run state:', error.message);
    }
  }
}
