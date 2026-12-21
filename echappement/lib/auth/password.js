import "server-only";

// Server entry point for password hashing; the implementation is shared with the seed script.
export { hashPassword, verifyPassword, burnPasswordCheck } from "./scrypt";
