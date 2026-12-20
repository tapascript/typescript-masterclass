
import { resolve } from "node:path";

import { ScriptTarget } from "typescript/ast";

import {
    createFileSystemLayer,
    createFileSystemWithLib,
} from "typescript/fs";

import {
    API,
    formatDiagnosticsWithColorAndContext,
} from "typescript/sync";

// --------------------------------------------------
// 1. Define our virtual project files
// --------------------------------------------------

const userFile = resolve("src/user.ts");
const agentFile = resolve("src/agent.ts");

const userCode = `
export interface User {
  id: number;
  name: string;
  email?: string;
}
`;

const originalAgentCode = `
import { User } from "./user";

export function welcome(user: User): string {
  return "Hello " + user.name;
}
`;

// --------------------------------------------------
// 2. Initialize the TypeScript API
// --------------------------------------------------

using api = new API();

// --------------------------------------------------
// 3. Create the original project snapshot
// --------------------------------------------------

using originalSnapshot = api.createSnapshot({
    fileSystem: createFileSystemWithLib([
        [userFile, userCode],
        [agentFile, originalAgentCode],
    ]),

    createPrograms: [
        {
            rootFiles: [agentFile],

            compilerOptions: {
                strict: true,
                noEmit: true,
                target: ScriptTarget.ES2022,
            },
        },
    ],
});

using originalProgram =
    originalSnapshot.operation.createdPrograms[0];

console.log(
    "Original errors:",
    originalProgram.getSemanticDiagnostics().length
);

// --------------------------------------------------
// 4. Simulate an AI-generated code change
// --------------------------------------------------

const badAgentCode = `
import { User } from "./user";

export function welcome(user: User): string {
  return "Hello " + user.email.toLowerCase();
}
`;

// --------------------------------------------------
// 5. Create a new speculative snapshot
// --------------------------------------------------

using badSnapshot = originalSnapshot.update({
    fileSystem: createFileSystemLayer([
        [agentFile, badAgentCode],
    ]),

    ensurePrograms: [originalProgram.id],
});

using badProgram = badSnapshot.getProgram(
    originalProgram.id
);

if (!badProgram) {
    throw new Error("Could not retrieve speculative program");
}

// --------------------------------------------------
// 6. Validate the AI-generated code
// --------------------------------------------------

const badDiagnostics = badProgram.getSemanticDiagnostics();

console.log("\n--- AI GENERATED CODE ---");

if (badDiagnostics.length > 0) {
    console.log(
        formatDiagnosticsWithColorAndContext(
            badDiagnostics,
            api
        )
    );

    console.log("AI proposal rejected!");
} else {
    console.log("AI proposal passed!");
}

// --------------------------------------------------
// 7. Simulate the LLM correcting its proposal
// --------------------------------------------------

const correctedAgentCode = `
import { User } from "./user";

export function welcome(user: User): string {
  return "Hello " + (user.email?.toLowerCase() ?? user.name);
}
`;

// --------------------------------------------------
// 8. Create another snapshot with the correction
// --------------------------------------------------

using correctedSnapshot = originalSnapshot.update({
    fileSystem: createFileSystemLayer([
        [agentFile, correctedAgentCode],
    ]),

    ensurePrograms: [originalProgram.id],
});

using correctedProgram = correctedSnapshot.getProgram(
    originalProgram.id
);

if (!correctedProgram) {
    throw new Error("Could not retrieve corrected program");
}

// --------------------------------------------------
// 9. Validate the corrected proposal
// --------------------------------------------------

const correctedDiagnostics =
    correctedProgram.getSemanticDiagnostics();

console.log("\n--- CORRECTED AI CODE ---");

if (correctedDiagnostics.length === 0) {
    console.log("SUCCESS: No semantic errors found!");
} else {
    console.log(
        formatDiagnosticsWithColorAndContext(
            correctedDiagnostics,
            api
        )
    );
}

// --------------------------------------------------
// 10. Verify the original snapshot is unchanged
// --------------------------------------------------

console.log(
    "\nOriginal snapshot errors:",
    originalProgram.getSemanticDiagnostics().length
);

console.log(
    "\nOriginal project remains unchanged."
);
