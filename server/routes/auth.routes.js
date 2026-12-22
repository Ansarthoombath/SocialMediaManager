

const express = require('express');
const { login, callback, checkLoginStatus, deleteUser } = require('../controllers/auth.controller');
const router = express.Router();

// Route 1: Redirect to Facebook OAuth for login
// This is the initial route that redirects the user to Facebook's OAuth authorization page.


// Route 2: Facebook OAuth Callback
// This is the callback route that Facebook will redirect the user to after they authorize the app.
// It exchanges the code for an access token and sets the token in an HTTP-only cookie.
router.get('/auth/facebook/callback', callback);

router.get('/auth/facebook/:platform', login);

// Route 3: Check Login Status
// This route checks if the user has a valid access token in the HTTP-only cookie (i.e., if they are logged in).
// It can be called from the frontend to check if the user is authenticated.
router.get('/auth/check-login-status', checkLoginStatus);

// Route 4: Delete User and Revoke Access
// This route allows the user to delete their account and revoke Facebook access.
// It will also clear the access token cookie.
router.delete('/auth/delete-user/:userId', deleteUser);

module.exports = router;
