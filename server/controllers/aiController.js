const { GoogleGenAI } = require('@google/genai');

class AiController {
  static async recommend(req, res, next) {
    try {
      const {
        playerTownHall,
        townHall,
        heroes,
        troops,
        spells,
        heroEquipment,
        attackType,
        mode,
        baseType,
        notes,
        pets
      } = req.body;
      const prompt = `Create one complete Clash of Clans attack combo using the player data and preferences below. Return only valid JSON matching this exact schema:
{"title":"string","townHall":number,"mode":"string","baseType":"string","army":["Troop Name xCount"],"spells":["Spell Name xCount"],"heroSetup":[{"hero":"Hero Name","equipment":["Equipment 1","Equipment 2"],"pet":"string"}],"steps":["Short step 1","Short step 2","Short step 3"]}

Rules:
1. Target the requested "townHall" capacity and meta while factoring in the player's available troops, spells, heroes, and equipment.
2. Match the requested "attackType" ("Darat", "Udara", or "Hybrid") for the main army, hero deployment, and strategy, and prefix "title" with "[Darat] ", "[Udara] ", or "[Hybrid] " (e.g., "[Darat] TH15 Electro Titan Smash"). Ensure any core troop mentioned in "title" is included in "army".
3. Strictly calculate and fill the full Army Camp housing space and Spell capacity for Town Hall ${townHall} (reference: TH11=260 army/11 spell, TH12=280 army/11 spell, TH13=280 army/11 spell, TH14=300 army/11 spell, TH15=320 army/11 spell, TH16=320 army/11 spell, TH17+=320+ army/11 spell, plus 1 Siege Machine if Town Hall >= 12 and Clan Castle spells). Sum every troop's housing space carefully so the army is full and realistic without large unused space.
4. Always include exact quantities for every item in "army" and "spells" (e.g., "Electro Titan x5", "Super Wall Breaker x4", "Rage Spell x3", "Freeze Spell x3").
5. In "heroSetup", include ONLY Home Village heroes ("Barbarian King", "Archer Queen", "Grand Warden", "Royal Champion", "Minion Prince", "Dragon Duke") that fit the Town Hall and player data. Dragon Duke unlocks at Town Hall 15 / Hero Hall 9; include him only when the player's "heroes" data contains him and the target Town Hall is 15 or higher. NEVER include Builder Base heroes ("Battle Machine", "Battle Copter"). If the player has no eligible heroes, return "heroSetup": [].
6. For each hero in "heroSetup", include up to 2 matching equipments if available; use [] when no equipment is available. For "pet": ONLY assign a pet if the target Town Hall is >= 14 AND the player has pets; otherwise set "pet" to "" (empty string) and do not invent a pet.
6a. Dragon Duke equipment options are "Fire Heart", "Flame Blower", "Stun Blaster", "Electro Fangs", "Rocket Backpack", and "Revenge Deck". Only recommend Dragon Duke equipment present in the player's "heroEquipment" data; do not invent or require equipment.
7. Keep "steps" concise (max 3 short points).
8. Do not add markdown or text outside the JSON.

Player data: ${JSON.stringify({ playerTownHall, heroes, troops, spells, heroEquipment, pets })}
Preferences: ${JSON.stringify({ townHall, attackType, mode, baseType, notes })}`;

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
