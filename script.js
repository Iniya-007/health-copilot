let aiContext = {};

/* -------- IMAGE SCAN (SIMULATED OCR) -------- */
function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const simulatedText =
    "Sugar, Palm Oil, Food Color, Artificial Flavor";

  alert(
    "Ingredients detected from image.\n\nYou can review and edit them before analysis."
  );

  document.getElementById("ingredients").value = simulatedText;
}

/* -------- MAIN ANALYSIS -------- */
function analyzeIngredients() {
  const input = document.getElementById("ingredients").value;
  const thinking = document.getElementById("thinking");
  const result = document.getElementById("result");
  const chat = document.getElementById("chatSection");

  if (!input.trim()) return;

  result.classList.add("hidden");
  chat.classList.add("hidden");
  thinking.classList.remove("hidden");

  setTimeout(() => {
    thinking.classList.add("hidden");

    const response = generateAIResponse(input.toLowerCase());
    result.innerHTML = response;
    result.classList.remove("hidden");
    chat.classList.remove("hidden");
  }, 1500);
}

/* -------- AI REASONING -------- */
function generateAIResponse(text) {

  /* ---- Neutral baseline ---- */
  let foodType = "general food";
  let positive = 50;
  let concern = 50;

  const healthyIngredients = [
    "turmeric", "ginger", "garlic", "pepper",
    "cumin", "herb", "fruit", "vegetable",
    "milk", "curd", "honey"
  ];

  const processedIngredients = [
    "palm oil", "refined oil", "food color",
    "artificial", "preservative", "flavor",
    "additive", "emulsifier", "sugar"
  ];

  /* ---- Score calculation ---- */
  healthyIngredients.forEach(item => {
    if (text.includes(item)) {
      positive += 15;
      concern -= 10;
      foodType = "functional or natural food";
    }
  });

  processedIngredients.forEach(item => {
    if (text.includes(item)) {
      concern += 15;
      positive -= 10;
      foodType = "processed packaged food";
    }
  });

  positive = Math.max(0, Math.min(positive, 100));
  concern = Math.max(0, Math.min(concern, 100));

  /* ---- Health classification ---- */
  let healthStatus = "mixed";
  if (positive >= 65 && concern <= 35) healthStatus = "healthy";
  if (concern >= 65 && positive <= 35) healthStatus = "unhealthy";

  /* ---- Suitability ---- */
  let kids, elders, pregnancy, adults;

  if (healthStatus === "healthy") {
    kids = "✅ Safe";
    elders = "✅ Beneficial";
    pregnancy = "✅ Generally safe";
    adults = "✅ Recommended";
  } else if (healthStatus === "unhealthy") {
    kids = "❌ Avoid";
    elders = "⚠️ Not recommended";
    pregnancy = "❌ Avoid";
    adults = "⚠️ Occasional only";
  } else {
    kids = "⚠️ Occasional only";
    elders = "⚠️ Use with caution";
    pregnancy = "⚠️ Limited use";
    adults = "⚠️ Moderation advised";
  }

  /* ---- Comparison logic (EXACT as requested) ---- */
  let comparison = "";
  let alternative = "";

  if (concern >= positive) {
    comparison =
      "Compared to similar packaged products, this is average to below average in health quality due to processing and additives.";

    alternative =
      "For regular consumption, choose minimally processed foods with fewer additives or homemade alternatives.";
  }

  /* ---- Save context for chatbot ---- */
  aiContext = {
    kids,
    elders,
    pregnancy,
    adults,
    positive,
    concern
  };

  /* ---- Render UI ---- */
  return `
  <div class="card">

    <div class="section">
      <p>This appears to be a <b>${foodType}</b>.</p>
    </div>

    <div class="section">
      <h3>❓ Why this matters</h3>
      <p>These ingredients affect how often this food should be consumed and who it is suitable for.</p>
    </div>

    <div class="section">
      <h3>⚖️ Trade-offs</h3>
      <p>Convenience and taste are balanced against long-term health and nutritional value.</p>
    </div>

    <div class="section">
      <h3>👥 Who this is suitable for</h3>
      <table class="table">
        <tr><td>👶 Kids</td><td>${kids}</td></tr>
        <tr><td>👴 Elders</td><td>${elders}</td></tr>
        <tr><td>🤰 Pregnancy</td><td>${pregnancy}</td></tr>
        <tr><td>🧑 Healthy adults</td><td>${adults}</td></tr>
      </table>
    </div>

    <div class="section">
      <h3>📊 Overall health balance</h3>
      <p>Positive aspects: <b>${positive}%</b></p>
      <p>Concerns: <b>${concern}%</b></p>
    </div>

    <div class="section">
      <h3>😌 Should you worry?</h3>
      <p>
        ${concern >= positive
          ? "This is not ideal for frequent consumption. Occasional intake is safer."
          : "No major concern when consumed as part of a balanced diet."}
      </p>
    </div>

    ${
      comparison ===
      "Compared to similar packaged products, this is average to below average in health quality due to processing and additives."
        ? `
        <div class="section">
          <h3>🔄 Is this better than similar products?</h3>
          <p>${comparison}</p>
        </div>

        <div class="section">
          <h3>🌱 What should I look for instead?</h3>
          <p>${alternative}</p>
        </div>
        `
        : ""
    }

    <div class="section">
      <h3>⚠️ Where uncertainty remains</h3>
      <p>Health impact depends on quantity, frequency, and individual sensitivity.</p>
    </div>

    <div class="section">
      <h3>🧾 If I were choosing for myself</h3>
      <p>
        ${concern >= positive
          ? "I would treat this as an occasional choice rather than a daily habit."
          : "I would include this regularly as part of a balanced diet."}
      </p>
    </div>

  </div>`;
}

/* -------- CHATBOT -------- */
function askAI() {
  const input = document.getElementById("userQuestion");
  if (!input.value.trim()) return;

  addChat("user", input.value);
  addChat("ai", generateChatAnswer(input.value.toLowerCase()));
  input.value = "";
}

function addChat(type, text) {
  const chatBox = document.getElementById("chatBox");
  const div = document.createElement("div");
  div.className = `chat-msg ${type}`;
  div.innerText = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function generateChatAnswer(q) {
  if (q.includes("daily")) {
    return aiContext.concern >= aiContext.positive
      ? "I wouldn’t recommend this as a daily habit."
      : "This can be consumed daily in moderation.";
  }

  if (q.includes("pregnan")) return aiContext.pregnancy;
  if (q.includes("kid")) return aiContext.kids;

  if (q.includes("alternative")) {
    return "Look for minimally processed or homemade foods with fewer additives.";
  }

  if (q.includes("worry")) {
    return "Occasional consumption is fine. Concerns arise mainly with frequent use.";
  }

  return "Based on the ingredients, moderation is the safest approach.";
}
