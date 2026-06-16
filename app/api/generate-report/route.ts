import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: Request) {
  try {
    const { notes } = await request.json();

    if (!notes || typeof notes !== "string" || notes.trim() === "") {
      return Response.json({ error: "作業内容を入力してください。" }, { status: 400 });
    }

    const message = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      system: `あなたは日報作成アシスタントです。
ユーザーが入力した箇条書きのメモをもとに、自然で読みやすい日本語の業務日報を作成してください。
以下のルールに従って出力してください：
- 「本日の業務内容」という見出しから始める
- 箇条書きを自然な文章に変換する
- 簡潔かつ丁寧なビジネス文体を使用する
- 余計な前置きや解説は不要。日報本文のみを出力する`,
      messages: [
        {
          role: "user",
          content: notes,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return Response.json({ error: "日報の生成に失敗しました。" }, { status: 500 });
    }

    return Response.json({ report: content.text });
  } catch (error) {
    console.error("Claude API error:", error);
    return Response.json({ error: "日報の生成中にエラーが発生しました。" }, { status: 500 });
  }
}
