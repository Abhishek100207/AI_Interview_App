
import fs from 'fs';

const content = fs.readFileSync('c:/Users/velma/AI_Interview_App/frontend-recruiter/src/components/candidates/CandidateDeepView.jsx', 'utf8');

let parens = 0;
let braces = 0;
let brackets = 0;

for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '(') parens++;
    else if (char === ')') parens--;
    else if (char === '{') braces++;
    else if (char === '}') braces--;
    else if (char === '[') brackets++;
    else if (char === ']') brackets--;

    if (parens < 0 || braces < 0 || brackets < 0) {
        console.log(`Negative count at index ${i}, char ${char}`);
    }
}

console.log(`Final counts - Parens: ${parens}, Braces: ${braces}, Brackets: ${brackets}`);
