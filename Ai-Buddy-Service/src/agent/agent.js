const { StateGraph, MessagesAnnotation, END } = require("@langchain/langgraph");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { ToolMessage } = require("@langchain/core/messages");
const tools = require("../tools/ai.tool.js");

const model = new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite", // या जो मॉडल वर्ज़न आपकी API सपोर्ट करती हो
    temperature: 0.5,
});

// टूल्स को मॉडल के साथ सही तरीके से बाइंड करें
const modelWithTools = model.bindTools([tools.searchProduct, tools.addProductToCart]);

const graph = new StateGraph(MessagesAnnotation)
    .addNode("tools", async (state, config) => {
        console.log("tools node called");

        const lastMessage = state.messages[state.messages.length - 1];
        const toolCalls = lastMessage.tool_calls || [];

        const toolCallResults = await Promise.all(
            toolCalls.map(async (call) => {
                const selectedTool = tools[call.name];

                if (!selectedTool) {
                    throw new Error(`Tool ${call.name} not found`);
                }

                // token को config के ज़रिए टूल में पास करें
                const toolResult = await selectedTool.invoke(call.args, {
                    configurable: {
                        token: config?.configurable?.token || config?.metadata?.token,
                    },
                });

                return new ToolMessage({
                    content: typeof toolResult === "string" ? toolResult : JSON.stringify(toolResult),
                    name: call.name,
                    tool_call_id: call.id, // यह बहुत ज़रूरी है
                });
            })
        );

        // MessagesAnnotation अपने आप इन्हें जोड़ देगा
        return { messages: toolCallResults };
    })
    .addNode("chat", async (state) => {
        const response = await modelWithTools.invoke(state.messages);
        return { messages: [response] };
    })
    .addEdge("__start__", "chat")
    .addConditionalEdges("chat", (state) => {
        const lastMessage = state.messages[state.messages.length - 1];

        if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
            return "tools";
        } else {
            return END; // इसका मतलब "__end__" होता है
        }
    })
    .addEdge("tools", "chat");

const agent = graph.compile();

module.exports = agent;