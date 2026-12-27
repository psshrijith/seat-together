import { TextEncoder } from "node:util";
// Adds checks such as toBeInTheDocument() and toBeDisabled()
import "@testing-library/jest-dom";

// React Router needs TextEncoder, which jsdom doesn't have
Object.assign(globalThis, { TextEncoder });
