const express = require("express");
const router = express.Router();
const adAccountController = require("../controllers/adAccount.controller");

// Add debug route
router.get('/:userId/debug', adAccountController.checkUserData);

// Get all ad accounts
router.get('/:userId/accounts', adAccountController.getAdAccounts);

// Get specific ad account details
router.get('/:userId/accounts/:adAccountId', adAccountController.getSpecificAdAccount);

// Verify ad account access
router.post('/:userId/accounts/:adAccountId/verify', adAccountController.verifyAdAccount);

// Remove ad account
router.delete('/:userId/accounts/:adAccountId', adAccountController.removeAdAccount);

module.exports = router;