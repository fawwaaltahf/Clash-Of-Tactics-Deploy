const { GoogleGenAI } = require('@google/genai');

class AiController {
  static async recommend(req, res, next) {
    try {
      const { townHall, heroes, troops, spells, heroEquipment, mode, baseType, notes } = req.body;
      const prompt = `Create one complete Clash of Clans attack combo using the player data and preferences below. Return only valid JSON matching this exact schema:
{"title":"string","townHall":number,"mode":"string","baseType":"string","army":["Troop Name xCount"],"spells":["Spell Name xCount"],"heroSetup":[{"hero":"Hero Name","equipment":["Equipment 1","Equipment 2"],"pet":"Pet Name"}],"steps":["Short step 1","Short step 2","Short step 3"]}

Rules:
1. Fill the full housing space capacity for Town Hall ${townHall} (complete main army, funnel/cleanup troops, Siege Machine if Town Hall >= 12, and full spell capacity including Clan Castle).
2. Always include exact quantities for every item in "army" and "spells" (e.g., "Electro Titan x5", "Rage Spell x3", "Freeze Spell x3").
3. Populate "heroSetup" completely for all available heroes at Town Hall ${townHall} with 2 matching hero equipments (and pets if Town Hall >= 14), prioritizing the player's available heroes and equipment.
4. Keep "steps" concise (max 3 short points).
5. Do not add markdown or text outside the JSON.

Player data: ${JSON.stringify({ townHall, heroes, troops, spells, heroEquipment })}
Preferences: ${JSON.stringify({ mode, baseType, notes })}`;

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      const text = response.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
      const combo = JSON.parse(text);
      res.status(200).json(combo);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AiController;
