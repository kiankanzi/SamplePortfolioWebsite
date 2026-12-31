/* The message a page sends to the chat launcher (components/chat/dock.tsx) to open the chat. */
export const ASK_ASSISTANT = "ravand:ask";
export const askAssistant = () => window.dispatchEvent(new Event(ASK_ASSISTANT));
