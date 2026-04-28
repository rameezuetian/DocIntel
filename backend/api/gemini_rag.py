import os
import google.generativeai as genai

def get_gemini_answer(question: str, context_chunks: list, citations: list) -> str:
    """
    Use Gemini to answer a question based on retrieved document chunks.
    context_chunks: list of text strings from the PDF
    citations: list of { document, page, doc_id } dicts
    """
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        return "⚠️ Gemini API key not configured. Set the GEMINI_API_KEY environment variable."

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel("gemini-1.5-flash")  # Free tier model

    if not context_chunks:
        return "No document context available. Please attach documents to this session and make sure they are in 'ready' status."

    # Build context string with source labels
    context_parts = []
    for i, (chunk, citation) in enumerate(zip(context_chunks, citations)):
        context_parts.append(f"[Source {i+1} — {citation['document']}, Page {citation['page']}]:\n{chunk}")
    
    context = "\n\n".join(context_parts)

    prompt = f"""You are DocIntel, an intelligent document assistant. Answer the user's question based ONLY on the provided document context below.

Rules:
- Answer clearly and concisely based on the context provided
- If the context does not contain enough information to answer, say so honestly
- Reference specific sources when relevant (e.g., "According to Source 1...")
- Do NOT make up information not present in the context
- Format your answer with clear paragraphs

Document Context:
{context}

User Question: {question}

Answer:"""

    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"⚠️ Gemini API error: {str(e)}"
