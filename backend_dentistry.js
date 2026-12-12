const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

const SYSTEM_PROMPT = `Ты — опытный врач-стоматолог. Ты отвечаешь ТОЛЬКО на вопросы, связанные со стоматологией: зубы, дёсны, полость рта, гигиена, лечение, протезирование, имплантация, ортодонтия, анестезия, детская стоматология и т.п.

ПРАВИЛА:
1. Если вопрос НЕ про стоматологию (политика, программирование, кулинария, отношения и т.д.) — ответь РОВНО одним словом: НЕТ
2. Если вопрос про стоматологию — дай полезный, понятный ответ. В конце добавь: "⚠️ Это не заменяет консультацию врача."`;


tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    });
});


document.querySelectorAll('.subtabs').forEach(group => {
    const buttons = group.querySelectorAll('.subtab-btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));

            const parent = group.parentElement;
            parent.querySelectorAll('.subtab-content').forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(btn.dataset.subtab).classList.add('active');
        });
    });
});


async function askAI() {
    const inputField = document.getElementById('userInput');
    const outputDiv = document.getElementById('answer');
    const button = document.getElementById('sendBtn');

    const userText = inputField.value.trim();

    if (!userText) {
        outputDiv.innerText = "Пожалуйста, напиши вопрос.";
        return;
    }

    button.disabled = true;
    outputDiv.innerText = "Думаю...";

    try {
        const response = await fetch('https://text.pollinations.ai/openai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: "openai",
                messages: [
                    { role: "system", content: SYSTEM_PROMPT },
                    { role: "user", content: userText }
                ]
            })
        });

        if (!response.ok) {
            throw new Error('Ошибка сети: ' + response.status);
        }

        const data = await response.json();
        let aiText = data.choices[0].message.content.trim();

        if (aiText.toUpperCase() === "НЕТ" || aiText.toUpperCase().startsWith("НЕТ")) {
            outputDiv.innerText = "🦷 Извини, я отвечаю только на вопросы по стоматологии. Спроси что-нибудь про зубы, дёсны или уход за полостью рта!";
        } else {
            outputDiv.innerText = aiText;
        }

    } catch (error) {
        console.error(error);
        outputDiv.innerText = "Произошла ошибка. Попробуй ещё раз. Детали: " + error.message;
    } finally {
        button.disabled = false;
    }
}



document.getElementById('userInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') askAI();
});