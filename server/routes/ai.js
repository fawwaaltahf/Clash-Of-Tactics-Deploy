const express = require('express');
const AiController = require('../controllers/aiController');
const authentication = require('../middlewares/authentication');
const router = express.Router();

router.post('/recommend', authentication, AiController.recommend);

module.exports = router;
