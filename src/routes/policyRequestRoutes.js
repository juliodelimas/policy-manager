const express = require('express');
const router = express.Router();
const validatePersonalData = require('../middlewares/validatePersonalData');
const validateEligibility = require('../middlewares/validateEligibility');
const { createPolicyRequest, getPolicyRequestById, listPolicyRequests } = require('../controllers/policyRequestController');

router.post('/', validatePersonalData, validateEligibility, createPolicyRequest);
router.get('/:id', getPolicyRequestById);
router.get('/', listPolicyRequests);

module.exports = router;
