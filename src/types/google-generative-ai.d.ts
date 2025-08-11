declare module "@google/generative-ai" {
  export class GoogleGenerativeAI {
    constructor(apiKey: string);
    getGenerativeModel(config: any): {
      generateContent: (
        args: any
      ) => Promise<{ response: { text: () => string } }>;
    };
  }

  export const SchemaType: any;
}


