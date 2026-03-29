// Combined studyData.js - entry point that imports all data files
import { subject1 } from './subject1Data.js';
import { subject2 } from './subject2Data.js';
import { subject3 } from './subject3Data.js';
import { quizQuestions } from './quizData.js';
import { essentialCommands as baseCommands } from './commandsData.js';
import { additionalCommands } from './additionalCommands.js';

export const subjects = [subject1, subject2, subject3];
export { quizQuestions };
export const essentialCommands = [...baseCommands, ...additionalCommands];
