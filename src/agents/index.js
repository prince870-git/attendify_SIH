// Mock AI agent SDK
export const agentSDK = {
  async createConversation({ agent_name }) {
    return {
      id: 'conv_' + Date.now(),
      agent_name
    };
  },

  subscribeToConversation(conversationId, callback) {
    // Mock subscription
    return () => {};
  },

  async addMessage(conversation, message) {
    // Mock message sending
    console.log('Sending message:', message);
  }
};
