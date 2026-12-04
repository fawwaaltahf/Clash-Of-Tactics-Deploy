const express = require('express');
const CocController = require('../controllers/cocController');
const authentication = require('../middlewares/authentication');
const router = express.Router();

router.get('/player/:tag', authentication, CocController.getPlayer);

module.exports = router;
