const axios = require('axios');

class CocController {
  static async getPlayer(req, res, next) {
    try {
      const cleanTag = req.params.tag.replace(/#/g, '');
      const response = await axios.get(`https://api.clashofclans.com/v1/players/%23${cleanTag}`, {
        headers: { Authorization: `Bearer ${process.env.COC_API_TOKEN}` }
      });
      const player = response.data;
      res.status(200).json({
        tag: player.tag,
        name: player.name,
        townHallLevel: player.townHallLevel,
        expLevel: player.expLevel,
        trophies: player.trophies,
        heroes: player.heroes || [],
        troops: player.troops || [],
        spells: player.spells || [],
        heroEquipment: player.heroEquipment || [],
        pets: player.pets || []
      });
    } catch (error) {
      if (error.response && error.response.status === 404) error.name = 'NotFound';
      next(error);
    }
  }
}

module.exports = CocController;
