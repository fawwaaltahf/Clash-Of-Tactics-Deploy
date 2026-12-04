const express = require('express');
const ComboController = require('../controllers/comboController');
const authentication = require('../middlewares/authentication');
const authorization = require('../middlewares/authorization');
const router = express.Router();

router.use(authentication);
router.get('/', ComboController.findAll);
router.get('/:id', ComboController.findOne);
router.post('/', ComboController.create);
router.patch('/:id', authorization, ComboController.update);
router.delete('/:id', authorization, ComboController.delete);

module.exports = router;
