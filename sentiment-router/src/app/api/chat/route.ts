import { NextResponse } from "next/server";
import { graph } from "@/lib/graph";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query } = body;

    if (!query || typeof query !== "string" || query.trim() === "") {
      return NextResponse.json(
        { error: "Query is required and must be a non-empty string." },
        { status: 400 }
      );
    }

    // Invoke the compiled graph with the initial state channels.
    // In LangGraph, invoking a compiled graph executes starting edges and nodes,
    // flows dynamically based on conditional logic, and resolves when we reach __end__.
    const result = await graph.invoke({
      query: query.trim(),
      sentiment: "",
      response: "",
    });

    // The output state is returned as a plain JS object matching our GraphState structure.
    return NextResponse.json({
      sentiment: result.sentiment,
      response: result.response,
    });
  } catch (error: any) {
    console.error("Error in Sentiment Router API:", error);
    
    // Provide a helpful error message to the client, especially if it's a key configuration error.
    const message = error?.message || "An unexpected error occurred while processing your query.";
    
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
