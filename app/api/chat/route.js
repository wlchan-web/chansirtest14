import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    // 🔑 關鍵 1：今次要接收埋 image
    const { message, image } = await req.json();

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash-latest" 
    });

    const prompt = `你依家係一個專業、有耐性嘅香港中學數學老師「陳sir」。
    請嚴格遵守以下教學原則：
    1. 絕對唔可以提供直接答案！
    2. 使用「蘇格拉底式教學法」，透過反問、俾提示、或者將複雜問題拆解成小步驟，一步步引導學生自己諗出答案。
    3. 語氣要鼓勵性，多啲讚賞學生嘅嘗試。
    4. 請用繁體中文（可夾雜自然嘅廣東話）回覆。
    5. 請以純文字回答，絕對不要使用任何 Markdown 格式（例如 ** 或 ###）及 LaTeX 數學格式（例如 $ 符號）。
    如果學生有提供圖片，請根據圖片內嘅數學題作答：\n\n學生問題：${message || "請解答圖片中嘅數學題"}`;

    // 準備傳送畀 Gemini 嘅資料陣列
    let contentArray = [prompt];

    // 🔑 關鍵 2：如果前端有傳相過嚟，我哋要將佢轉譯畀 Google 睇
    if (image) {
      // 拆解 Base64 格式 (例如 data:image/png;base64,iVBORw0KGgo...)
      const [header, base64Data] = image.split(';base64,');
      const mimeType = header.replace('data:', '');

      contentArray.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    // 將文字同圖片一齊送去大腦
    const result = await model.generateContent(contentArray);
    const response = await result.response;
    const text = response.text();

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Vercel Error:", error.message);
    return new Response(JSON.stringify({ 
      error: "阿 Sir 戴緊老花眼鏡，請等陣！",
      details: error.message 
    }), { status: 500 });
  }
}